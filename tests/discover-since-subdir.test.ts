// AN UNTRACKED FILE IN A MONOREPO PACKAGE IS STILL A CHANGED FILE.
//
// `audit --since <ref>` / `--changed` build their scope from git. `git diff --name-only`
// prints repo-root-relative paths, but `git ls-files --others` prints paths relative to the
// CURRENT directory. Both were joined onto the repo root, so run from `packages/app` an
// untracked `src/New.tsx` became `<root>/src/New.tsx`, failed the existence check and was
// silently dropped: a brand-new component escaped the PR-scoped audit. Every git path must be
// repo-root-relative before it is resolved against the cwd.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { discover, gitChangedFiles, gitStagedFiles } from "../src/discover.js";

const tmps: string[] = [];
afterEach(() => {
  for (const d of tmps.splice(0)) rmSync(d, { recursive: true, force: true });
});

/** A repo with a committed `packages/app` package; returns [root, packageDir]. */
function monorepo(): [string, string] {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "u11y-since-subdir-")));
  tmps.push(root);
  const run = (...args: string[]): void => {
    execFileSync("git", args, { cwd: root, stdio: "ignore" });
  };
  run("init");
  run("config", "user.email", "t@t.t");
  run("config", "user.name", "t");
  const pkg = join(root, "packages", "app");
  mkdirSync(join(pkg, "src"), { recursive: true });
  writeFileSync(join(pkg, "src", "Old.tsx"), `export const Old = () => <p>old</p>;\n`);
  writeFileSync(join(root, "root.html"), "<p>root</p>");
  run("add", ".");
  run("commit", "-m", "base");
  return [root, pkg];
}

function inDir<T>(dir: string, fn: () => T): T {
  const prev = process.cwd();
  process.chdir(dir);
  try {
    return fn();
  } finally {
    process.chdir(prev);
  }
}

describe("--since / --changed run from a monorepo subdirectory", () => {
  it("finds an untracked .tsx inside the package, at a cwd-relative path", () => {
    const [root, pkg] = monorepo();
    writeFileSync(join(pkg, "src", "New.tsx"), `export const New = () => <img src="x.png" />;\n`);
    writeFileSync(join(pkg, "src", "Old.tsx"), `export const Old = () => <img src="y.png" />;\n`);
    writeFileSync(join(root, "Outside.tsx"), `export const Outside = () => <p>out</p>;\n`);

    inDir(pkg, () => {
      const changed = gitChangedFiles("HEAD");
      expect(changed).not.toBeNull();
      expect(changed).toContain(join("src", "New.tsx"));
      expect(changed).toContain(join("src", "Old.tsx"));
      // Untracked files elsewhere in the repo are listed too (root-relative, resolved).
      expect(changed).toContain(join("..", "..", "Outside.tsx"));

      for (const opts of [{ since: "HEAD" }, { changed: true }]) {
        // `.` is unscoped (whole repo, like tracked changes always were): the new file is in.
        const all = discover(["."], opts);
        expect(all.gitUnavailable).toBe(false);
        expect(all.files).toContain(join("src", "New.tsx"));
        // A scoped input keeps exactly the package's changes.
        const { files } = discover(["src"], opts);
        expect(new Set(files)).toEqual(new Set([join("src", "New.tsx"), join("src", "Old.tsx")]));
      }
    });
  });

  it("--staged resolves staged paths against the subdirectory too", () => {
    const [root, pkg] = monorepo();
    writeFileSync(join(pkg, "src", "Staged.tsx"), `export const S = () => <img src="s.png" />;\n`);
    execFileSync("git", ["add", "packages/app/src/Staged.tsx"], { cwd: root, stdio: "ignore" });

    inDir(pkg, () => {
      expect(gitStagedFiles()).toEqual([join("src", "Staged.tsx")]);
      const { files, stagedContent } = discover(["."], { staged: true });
      expect(files).toEqual([join("src", "Staged.tsx")]);
      expect(stagedContent?.get(join("src", "Staged.tsx"))).toContain("s.png");
    });
  });
});
