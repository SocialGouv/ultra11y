// A PULL REQUEST PAYS FOR WHAT IT CHANGED, NOT FOR THE WHOLE APPLICATION.
//
// A full RGAA worklist is ~173k input tokens a pass (tests/adjudicate-context-budget.test.ts),
// and a bot reviewing a one-file pull request used to spend all of it: `verify --manual`
// harvested every file of the audit and offered every open criterion, so the model was paid to
// re-rule 11.2 on a form nobody touched and to guess « NA » on criteria the change cannot reach.
//
// A diff scope narrows ONE thing — which files the harvest reads (the changed ones, the captures
// they rendered, the snapshots of the pages they reach) — and everything else follows from it:
// a criterion with nothing harvested is not offered. The scope is persisted in the worklist and
// the fold re-derives under it, because the citation gate matches each cited anchor against a
// RE-DERIVED harvest: a scoped worklist hydrated over the whole repository would pick other
// representatives and a verdict made on the worklist would stop grounding at the fold.
//
// The unscoped path is the contract every existing caller relies on, and it must not move.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  applyAdjudication,
  buildAdjudicationWorklist,
  evidenceForCriteria,
  hydrateAdjudication,
  resolveAdjudicationScope,
  scopedAdjudicationWorklist,
  writeAdjudication,
  type AdjudicationFile,
  type AdjudicationItem,
} from "../src/adjudicate.js";
import { runAudit } from "../src/audit.js";
import { buildReview } from "../src/review.js";
import { PAGES_DIR } from "../src/snapshot.js";
import type { AuditResult } from "../src/types.js";

const A_BASE =
  '<!doctype html>\n<html lang="fr"><head><title>A</title></head><body><main>\n<h1>A</h1>\n<img src="/logo.png" alt="Logo">\n<a href="/x">Plan du site</a>\n</main></body></html>\n';
// The change under review: the logo loses its alternative (an engine NC), the link stays.
const A_HEAD = A_BASE.replace(' alt="Logo"', "");
const B =
  '<!doctype html>\n<html lang="fr"><head><title>B</title></head><body><main>\n<form><label for="m">Courriel</label><input id="m" type="email"></form>\n<table><caption>T</caption><tr><th>a</th></tr></table>\n</main></body></html>\n';

let repo = "";
const prev = process.cwd();
const write = (rel: string, content: string): void => {
  mkdirSync(join(repo, rel, ".."), { recursive: true });
  writeFileSync(join(repo, rel), content);
};

beforeAll(() => {
  repo = mkdtempSync(join(tmpdir(), "u11y-diffscope-"));
  // A throwaway repository: no identity or signing key is assumed on the machine running the suite.
  const git = (...args: string[]) => execFileSync("git", args, { cwd: repo, stdio: "ignore" });
  write("src/a.html", A_BASE);
  write("src/b.html", B);
  write("README.md", "# x\n");
  // One snapshot per page, each rendering one source.
  write(`${PAGES_DIR}/home/dom.html`, A_BASE);
  write(`${PAGES_DIR}/contact/dom.html`, B);
  git("init", "-q", "-b", "main");
  git("config", "user.email", "t@example.invalid");
  git("config", "user.name", "t");
  git("config", "commit.gpgsign", "false");
  git("add", ".");
  git("commit", "-q", "-m", "base");
  git("checkout", "-q", "-b", "feature");
  write("src/a.html", A_HEAD);
  // The git helpers and the harvest both read relative to the current directory.
  process.chdir(repo);
});
afterAll(() => {
  process.chdir(prev);
  rmSync(repo, { recursive: true, force: true });
});

const files = (items: AdjudicationItem[]): Set<string> => new Set(items.flatMap((it) => it.evidence.map((e) => e.file)));

/** A full audit with two audited pages, the way `audit` records snapshots it read. */
const pagedAudit = (): AuditResult => {
  const audit = runAudit({ inputs: ["src", PAGES_DIR] });
  audit.scope.pages = [
    { id: "home", name: "Accueil", url: "https://x.test/", sources: ["src/a.html"], basis: "snapshot" },
    { id: "contact", name: "Contact", url: "https://x.test/contact", sources: ["src/b.html"], basis: "snapshot" },
  ];
  audit.scope.pagesAudited = ["contact", "home"];
  return audit;
};

describe("the audit records the diff it was scoped to", () => {
  it("writes scope.diff under --since: the ref and the changed files in scope", () => {
    const audit = runAudit({ inputs: ["src"], since: "main" });
    expect(audit.scope.diff).toEqual({ since: "main", changed: ["src/a.html"] });
  });

  it("writes no diff on a full audit", () => {
    expect(runAudit({ inputs: ["src"] }).scope.diff).toBeUndefined();
  });
});

describe("a diff-scoped worklist", () => {
  const diff = { since: "main", changed: ["src/a.html"] };

  it("harvests only the changed files", () => {
    const audit = runAudit({ inputs: ["src"] });
    expect(files(buildAdjudicationWorklist(audit, { standard: "rgaa" }))).toEqual(new Set(["src/a.html", "src/b.html"]));
    expect(files(buildAdjudicationWorklist(audit, { standard: "rgaa", diff }))).toEqual(new Set(["src/a.html"]));
  });

  it("offers only the criteria the change carries evidence for, and says which it dropped", () => {
    const audit = runAudit({ inputs: ["src"] });
    const full = buildAdjudicationWorklist(audit, { standard: "rgaa" });
    const scoped = scopedAdjudicationWorklist(audit, { standard: "rgaa", diff });
    expect(scoped.items.length).toBeGreaterThan(0);
    expect(scoped.items.length).toBeLessThan(full.length);
    expect(scoped.items.every((it) => it.evidence.length > 0)).toBe(true);
    // The form and the table live in b.html, which the change did not touch.
    expect(scoped.kept).toContain("6.1");
    expect(scoped.kept).not.toContain("11.1");
    expect(scoped.dropped).toContain("11.1");
    expect(scoped.kept.length + scoped.dropped.length).toBe(full.length);
  });

  it("is empty when the diff touches no audited interface", () => {
    const audit = runAudit({ inputs: ["src"] });
    const scoped = scopedAdjudicationWorklist(audit, { standard: "rgaa", diff: { since: "main", changed: ["README.md"] } });
    expect(scoped.items).toEqual([]);
    expect(scoped.kept).toEqual([]);
    expect(scoped.dropped.length).toBe(buildAdjudicationWorklist(audit, { standard: "rgaa" }).length);
  });

  it("also harvests the snapshots of the pages the change reaches, and only those", () => {
    const audit = pagedAudit();
    const scope = resolveAdjudicationScope(audit, { diff }, undefined);
    expect(scope.affectedPages).toEqual(["home"]);
    // A regenerated snapshot is ultra11y's own artefact, not the change: it would put every page back.
    expect(resolveAdjudicationScope(audit, { diff: { since: "main", changed: ["src/a.html", `${PAGES_DIR}/contact/dom.html`] } }, undefined)).toEqual(scope);
    const harvested = files(buildAdjudicationWorklist(audit, { standard: "rgaa", ...scope }));
    expect(harvested).toContain(`${PAGES_DIR}/home/dom.html`);
    expect(harvested).toContain("src/a.html");
    expect(harvested).not.toContain(`${PAGES_DIR}/contact/dom.html`);
    expect(harvested).not.toContain("src/b.html");
  });

  it("re-derives the same evidence for the trial (evidenceForCriteria)", () => {
    const audit = runAudit({ inputs: ["src"] });
    const items = buildAdjudicationWorklist(audit, { standard: "rgaa", diff });
    const ev = evidenceForCriteria(audit, ["6.1"], { standard: "rgaa", scope: { diff } });
    expect(ev.get("6.1")).toEqual(items.find((it) => it.criteriaId === "6.1")!.evidence);
  });
});

describe("the --criteria and --pages filters", () => {
  it("keeps only the named criteria, with or without a diff", () => {
    const audit = runAudit({ inputs: ["src"] });
    expect(buildAdjudicationWorklist(audit, { standard: "rgaa", criteria: ["6.1", "11.1"] }).map((it) => it.criteriaId)).toEqual(["6.1", "11.1"]);
    const scoped = scopedAdjudicationWorklist(audit, { standard: "rgaa", criteria: ["6.1", "11.1"], diff: { changed: ["src/a.html"] } });
    expect(scoped.kept).toEqual(["6.1"]);
    expect(scoped.dropped).toContain("11.1");
  });

  it("harvests only the named pages' snapshots, and the fold refuses a page outside them", () => {
    const audit = pagedAudit();
    const items = buildAdjudicationWorklist(audit, { standard: "rgaa", pages: ["contact"] });
    const harvested = files(items);
    expect(harvested).toContain(`${PAGES_DIR}/contact/dom.html`);
    expect(harvested).not.toContain(`${PAGES_DIR}/home/dom.html`);
    // Sources are page-neutral: they stay.
    expect(harvested).toContain("src/a.html");

    const links = items.find((it) => it.criteriaId === "6.1")!;
    const adj: AdjudicationFile = {
      tool: "ultra11y",
      kind: "adjudication",
      schemaVersion: 2,
      standard: "rgaa",
      auditDate: audit.date,
      scope: { pages: ["contact"] },
      items: [
        {
          ...links,
          verdict: "C",
          justification: "Chaque intitulé de lien est explicite.",
          citations: links.evidence.slice(0, 1),
          pages: { home: { verdict: "C", justification: "Lien explicite.", citations: links.evidence.slice(0, 1) } },
        },
      ],
    };
    const r = applyAdjudication(audit, adj, {});
    expect(r.issues.some((i) => i.includes("page home is outside this adjudication's scope"))).toBe(true);
  });
});

describe("a scoped worklist folds back", () => {
  const diff = { since: "main", changed: ["src/a.html"] };

  it("grounds the citations of a verdicts-only file, judged complete against its own scope", () => {
    const audit = runAudit({ inputs: ["src"] });
    const scope = resolveAdjudicationScope(audit, { diff }, undefined);
    const items = buildAdjudicationWorklist(audit, { standard: "rgaa", ...scope });
    const out = join(repo, "out-fold");
    writeAdjudication(items, out, { standard: "rgaa", auditDate: audit.date, scope });
    const slim = JSON.parse(readFileSync(join(out, "ADJUDICATE.verdicts.json"), "utf8")) as AdjudicationFile;
    expect(slim.scope).toEqual(scope);
    for (const it of slim.items) {
      if (it.criteriaId === "6.1") {
        it.verdict = "C";
        it.justification = "L'intitulé « Plan du site » est explicite hors contexte.";
      } else {
        it.verdict = "manual";
        it.reason = "undecidable";
      }
    }
    hydrateAdjudication(slim, audit, {});
    expect(slim.items.find((it) => it.criteriaId === "6.1")!.evidence.length).toBeGreaterThan(0);
    const r = applyAdjudication(audit, slim, {});
    expect(r.issues).toEqual([]);
    expect(r.notInWorklist).toEqual([]);
    expect(r.ok).toBe(true);
    expect(r.applied).toBe(1);
    expect(r.audit.packAdjudication?.criteria.find((c) => c.id === "6.1")?.status).toBe("C");
    // Without its scope, the same file is a partial fold of the whole worklist.
    const unscoped = JSON.parse(readFileSync(join(out, "ADJUDICATE.verdicts.json"), "utf8")) as AdjudicationFile;
    delete unscoped.scope;
    unscoped.items = slim.items.map((it) => ({ ...it, evidence: [] }));
    hydrateAdjudication(unscoped, audit, {});
    expect(applyAdjudication(audit, unscoped, {}).notInWorklist).toContain("11.1");
  });

  it("leaves the WCAG core's out-of-scope residual criteria to assess, untouched", () => {
    const audit = runAudit({ inputs: ["src"] });
    const items = buildAdjudicationWorklist(audit, { standard: "wcag", diff });
    expect(items.length).toBeGreaterThan(0);
    expect(items.length).toBeLessThan(audit.residualRisks.length);
    const adj: AdjudicationFile = {
      tool: "ultra11y",
      kind: "adjudication",
      schemaVersion: 2,
      standard: "wcag",
      auditDate: audit.date,
      scope: { diff, affectedPages: [] },
      items: items.map((it) => ({ ...it, verdict: "manual", reason: "undecidable" })),
    };
    const r = applyAdjudication(audit, adj, {});
    expect(r.issues).toEqual([]);
    expect(r.ok).toBe(true);
    expect(r.audit.residualRisks.map((x) => x.criteriaId)).toEqual(audit.residualRisks.map((x) => x.criteriaId));
  });
});

describe("review.json", () => {
  it("anchors the engine's findings on the changed files, and only those", () => {
    const audit = runAudit({ inputs: ["src"] });
    expect(audit.findings.some((f) => f.file === "src/b.html")).toBe(true);
    const review = buildReview(audit, { since: "main", changed: ["src/a.html"] }, { standard: "rgaa" });
    expect(review).toMatchObject({ tool: "ultra11y", kind: "review", schemaVersion: 1, standard: "rgaa", since: "main", changed: ["src/a.html"] });
    expect(review.findings.length).toBeGreaterThan(0);
    expect(review.findings.every((f) => f.file === "src/a.html")).toBe(true);
    const alt = review.findings.find((f) => f.ruleId === "img-alt-missing")!;
    expect(alt).toMatchObject({ criterion: "1.1", file: "src/a.html", line: 4 });
    expect(Object.keys(alt).sort()).toEqual(["criteria", "criterion", "file", "line", "message", "remediation", "ruleId", "severity"]);
    expect(alt.message).toBeTruthy();
    expect(alt.remediation).toBeTruthy();
  });
});

describe("the unscoped path", () => {
  it("is the same worklist whether no scope or an empty one is passed", () => {
    const audit = runAudit({ inputs: ["src"] });
    const plain = buildAdjudicationWorklist(audit, { standard: "rgaa" });
    const viaScoped = scopedAdjudicationWorklist(audit, { standard: "rgaa" });
    expect(JSON.stringify(viaScoped.items)).toBe(JSON.stringify(plain));
    expect(viaScoped.dropped).toEqual([]);
    expect(JSON.stringify(buildAdjudicationWorklist(audit, { standard: "rgaa", criteria: [] }))).toBe(JSON.stringify(plain));
  });

  it("writes no scope into the worklist file", () => {
    const audit = runAudit({ inputs: ["src"] });
    const out = join(repo, "out-plain");
    writeAdjudication(buildAdjudicationWorklist(audit, { standard: "rgaa" }), out, { standard: "rgaa", auditDate: audit.date });
    expect(JSON.parse(readFileSync(join(out, "ADJUDICATE.todo.json"), "utf8")).scope).toBeUndefined();
  });
});
