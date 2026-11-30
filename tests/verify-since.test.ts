// `verify --manual --since <ref>`: THE PULL REQUEST'S REVIEW, END TO END THROUGH THE CLI.
//
// The bot that reviews a pull request runs three commands — audit, `verify --manual --since`,
// `verify --apply` — and posts what comes back. Each seam is pinned here because each one failed
// silently before it existed: a worklist scoped at generation but hydrated over the whole
// repository refuses the very citations it pre-filled; a scope nobody reports reads as « the
// change is clean »; and a review comment needs a file and a line, not a criterion number.
//
// So: the flags, their refusals (a misspelt criterion or page must not quietly widen the run), the
// counts the JSON output carries, the scope persisted in the worklist, the `review.json` shape a
// bot posts inline, the recorded diff of `audit --since` taken up without repeating the ref, and a
// scoped verdicts file that folds with its citations grounded.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { AdjudicationFile } from "../src/adjudicate.js";
import { main } from "../src/cli.js";
import type { ReviewFile } from "../src/review.js";

const A_BASE =
  '<!doctype html>\n<html lang="fr"><head><title>A</title></head><body><main>\n<h1>A</h1>\n<img src="/logo.png" alt="Logo">\n<a href="/x">Plan du site</a>\n</main></body></html>\n';
const B =
  '<!doctype html>\n<html lang="fr"><head><title>B</title></head><body><main>\n<form><label for="m">Courriel</label><input id="m" type="email"></form>\n<table><caption>T</caption><tr><th>a</th></tr></table>\n</main></body></html>\n';

let repo = "";
const prev = process.cwd();
const write = (rel: string, content: string): void => {
  mkdirSync(join(repo, rel, ".."), { recursive: true });
  writeFileSync(join(repo, rel), content);
};

async function run(argv: string[]): Promise<{ code: number; out: string; err: string }> {
  const out: string[] = [];
  const err: string[] = [];
  vi.spyOn(console, "log").mockImplementation((...a: unknown[]) => void out.push(a.join(" ")));
  vi.spyOn(console, "error").mockImplementation((...a: unknown[]) => void err.push(a.join(" ")));
  try {
    const code = await main(argv);
    return { code, out: out.join("\n"), err: err.join("\n") };
  } finally {
    vi.restoreAllMocks();
  }
}

beforeAll(async () => {
  repo = mkdtempSync(join(tmpdir(), "u11y-verify-since-"));
  // A throwaway repository: no identity or signing key is assumed on the machine running the suite.
  const git = (...args: string[]) => execFileSync("git", args, { cwd: repo, stdio: "ignore" });
  write("src/a.html", A_BASE);
  write("src/b.html", B);
  write("README.md", "# x\n");
  // Every artefact of the run goes under out/, ignored — as a CI job keeps its outputs out of
  // the diff it reviews (an untracked file IS part of the change for `changedSince`).
  write(".gitignore", "out/\n");
  git("init", "-q", "-b", "main");
  git("config", "user.email", "t@example.invalid");
  git("config", "user.name", "t");
  git("config", "commit.gpgsign", "false");
  git("add", ".");
  git("commit", "-q", "-m", "base");
  git("checkout", "-q", "-b", "feature");
  // The change under review: the logo loses its alternative.
  write("src/a.html", A_BASE.replace(' alt="Logo"', ""));
  process.chdir(repo);
  expect((await run(["audit", "src", "--out", "out/full", "--standard", "rgaa", "--json", "--lang", "en"])).code).toBe(0);
});
afterAll(() => {
  process.chdir(prev);
  rmSync(repo, { recursive: true, force: true });
});

const manual = (out: string, ...extra: string[]) =>
  run(["verify", "--manual", "--in", "out/full/audit-latest.json", "--standard", "rgaa", "--out", out, "--json", "--lang", "en", ...extra]);

describe("verify --manual --since", () => {
  it("scopes the worklist to the diff, reports kept vs dropped, persists the scope", async () => {
    const r = await manual("out/pr", "--since", "main");
    expect(r.code).toBe(0);
    const doc = JSON.parse(r.out) as {
      count: number;
      reviewPath: string;
      scope: { diff: { since: string; changed: string[] }; kept: number; dropped: number; droppedCriteria: string[] };
    };
    expect(doc.scope.diff).toEqual({ since: "main", changed: ["src/a.html"] });
    expect(doc.scope.kept).toBe(doc.count);
    expect(doc.scope.kept).toBeGreaterThan(0);
    expect(doc.scope.dropped).toBeGreaterThan(0);
    expect(doc.scope.droppedCriteria).toContain("11.1");
    expect(r.err).toContain("scoped worklist");
    const todo = JSON.parse(readFileSync("out/pr/ADJUDICATE.todo.json", "utf8")) as AdjudicationFile;
    expect(todo.scope?.diff).toEqual({ since: "main", changed: ["src/a.html"] });
    expect(new Set(todo.items.flatMap((it) => it.evidence.map((e) => e.file)))).toEqual(new Set(["src/a.html"]));
  });

  it("writes review.json: engine findings on the changed files, anchored for inline comments", async () => {
    await manual("out/pr-review", "--since", "main");
    const review = JSON.parse(readFileSync("out/pr-review/review.json", "utf8")) as ReviewFile;
    expect(review).toMatchObject({ tool: "ultra11y", kind: "review", schemaVersion: 1, standard: "rgaa", since: "main", changed: ["src/a.html"] });
    expect(review.findings.length).toBeGreaterThan(0);
    for (const f of review.findings) {
      expect(f.file).toBe("src/a.html");
      expect(typeof f.line).toBe("number");
      expect(["bloquant", "majeur", "mineur"]).toContain(f.severity);
      expect(f.message && f.remediation && f.criterion).toBeTruthy();
    }
    expect(review.findings.some((f) => f.criterion === "1.1" && f.line === 4)).toBe(true);
  });

  it("folds a scoped verdicts file with its pre-filled citations grounded", async () => {
    await manual("out/pr-fold", "--since", "main");
    const slim = JSON.parse(readFileSync("out/pr-fold/ADJUDICATE.verdicts.json", "utf8")) as AdjudicationFile;
    expect(slim.scope?.diff?.since).toBe("main");
    for (const it of slim.items) {
      if (it.criteriaId === "6.1") {
        it.verdict = "C";
        it.justification = "L'intitulé « Plan du site » est explicite hors contexte.";
      } else {
        it.verdict = "manual";
        it.reason = "undecidable";
      }
    }
    writeFileSync("out/pr-fold/ADJUDICATE.verdicts.json", JSON.stringify(slim));
    const r = await run([
      "verify",
      "--apply",
      "out/pr-fold/ADJUDICATE.verdicts.json",
      "--in",
      "out/full/audit-latest.json",
      "--out",
      "out/pr-fold/out",
      "--lang",
      "en",
    ]);
    expect(r.err).not.toContain("refused");
    expect(r.err).not.toContain("not in this worklist");
    expect(r.code).toBe(0);
    const folded = JSON.parse(readFileSync("out/pr-fold/out/audit-latest.json", "utf8")) as {
      core?: { packAdjudication?: { criteria: { id: string; status: string }[] } };
    };
    expect(folded.core?.packAdjudication?.criteria.find((c) => c.id === "6.1")?.status).toBe("C");
  });

  it("offers nothing when the diff touches no audited interface", async () => {
    // The branch's only change is now to the README.
    write("README.md", "# changed\n");
    write("src/a.html", A_BASE);
    try {
      const r = await manual("out/pr-empty", "--since", "main");
      expect(r.code).toBe(0);
      const doc = JSON.parse(r.out) as { count: number; scope: { kept: number } };
      expect(doc.count).toBe(0);
      expect(doc.scope.kept).toBe(0);
      expect(r.err).toContain("touches no audited interface");
      expect((JSON.parse(readFileSync("out/pr-empty/review.json", "utf8")) as ReviewFile).findings).toEqual([]);
    } finally {
      write("src/a.html", A_BASE.replace(' alt="Logo"', ""));
      write("README.md", "# x\n");
    }
  });

  it("takes up the diff `audit --since` recorded, without repeating the ref", async () => {
    expect((await run(["audit", "src", "--since", "main", "--out", "out/diffaudit", "--standard", "rgaa", "--json", "--lang", "en"])).code).toBe(0);
    const r = await run([
      "verify",
      "--manual",
      "--in",
      "out/diffaudit/audit-latest.json",
      "--standard",
      "rgaa",
      "--out",
      "out/pr-recorded",
      "--json",
      "--lang",
      "en",
    ]);
    expect(r.code).toBe(0);
    const doc = JSON.parse(r.out) as { scope: { diff: { since: string; changed: string[] } } };
    expect(doc.scope.diff).toEqual({ since: "main", changed: ["src/a.html"] });
    expect(existsSync("out/pr-recorded/review.json")).toBe(true);
  });

  it("filters by --criteria, with or without a diff", async () => {
    const r = await manual("out/pr-criteria", "--criteria", "6.1,11.1");
    expect(r.code).toBe(0);
    const doc = JSON.parse(r.out) as { items: { criteriaId: string }[]; reviewPath?: string };
    expect(doc.items.map((it) => it.criteriaId)).toEqual(["6.1", "11.1"]);
    // No diff, no review.
    expect(doc.reviewPath).toBeUndefined();
    const both = JSON.parse((await manual("out/pr-criteria-diff", "--criteria", "6.1,11.1", "--since", "main")).out) as { items: { criteriaId: string }[] };
    expect(both.items.map((it) => it.criteriaId)).toEqual(["6.1"]);
  });

  it.each([
    [["--criteria", "99.99"], "unknown criterion"],
    [["--pages", "nope"], "not in the audit"],
    [["--since", "origin/nope"], "no merge-base"],
  ])("refuses %j rather than widen the run", async (flags, msg) => {
    const r = await manual("out/pr-bad", ...flags);
    expect(r.code).toBe(2);
    expect(r.err).toContain(msg);
  });

  it("says it in French under --lang fr", async () => {
    const r = await run([
      "verify",
      "--manual",
      "--in",
      "out/full/audit-latest.json",
      "--standard",
      "rgaa",
      "--out",
      "out/pr-fr",
      "--since",
      "main",
      "--lang",
      "fr",
    ]);
    expect(r.code).toBe(0);
    expect(r.err).toContain("liste restreinte");
    expect(r.err).toContain("retenu(s)");
  });

  it("leaves the unscoped worklist as it was: no scope, no review.json", async () => {
    const r = await manual("out/full-wl");
    expect(r.code).toBe(0);
    const doc = JSON.parse(r.out) as { scope?: unknown; reviewPath?: string };
    expect(doc.scope).toBeUndefined();
    expect(doc.reviewPath).toBeUndefined();
    expect(existsSync("out/full-wl/review.json")).toBe(false);
    expect((JSON.parse(readFileSync("out/full-wl/ADJUDICATE.todo.json", "utf8")) as AdjudicationFile).scope).toBeUndefined();
  });
});
