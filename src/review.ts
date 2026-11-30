// `review.json` — the engine's findings on a pull request's changed files, anchored where a bot
// can post them as inline review comments.
//
// Written by `verify --manual` beside the worklist whenever the adjudication is scoped to a diff.
// The shape is a published contract (skills/ultra11y/references/ci.md, « Revue de pull request »):
// a bot reads `findings[]` and posts one comment per entry at `file:line`. Additive changes only.
//
// What it holds, and what it does not:
//   - ENGINE findings only — the deterministic verdicts. The adjudicator's own findings land in
//     the audit after `verify --apply`; an `agent:` finding in a re-used audit is left out.
//   - NORMATIVE findings only. An advisory one changes no status and is not worth a comment.
//   - On a CHANGED file only. A finding raised on a capture is anchored back at its source
//     component when that source changed (`origin.sourceFile`/`sourceLine`); a page snapshot's
//     finding names no changed line and is left to the report.
//   - One entry per anchor: a defect several criteria share (RGAA 9.2 and 12.6 on one missing
//     landmark) is one comment, `criterion` the first of `criteria`.
import { resolve } from "node:path";
import type { AuditResult, DiffScope, Finding, Lang, Severity } from "./types.js";
import { isCore, loadPack, type StandardId } from "./standards/index.js";
import { packCriteriaOf } from "./standards/document.js";
import { resolveMessage, resolveRemediation } from "./messages.js";
import { toPosix } from "./glob.js";

export const REVIEW_FILE = "review.json";

export interface ReviewFinding {
  /** The criterion of the active standard (RGAA id under `--standard rgaa`, WCAG SC otherwise). */
  criterion: string;
  /** Every criterion of the standard this anchor fails, `criterion` first. */
  criteria: string[];
  /** A changed file, as the diff spells it. */
  file: string;
  /** 1-based line in `file`. */
  line: number;
  severity: Severity;
  message: string;
  remediation: string;
  ruleId: string;
}

export interface ReviewFile {
  tool: "ultra11y";
  kind: "review";
  schemaVersion: 1;
  standard: StandardId;
  since?: string;
  changed: string[];
  findings: ReviewFinding[];
}

const SEVERITY_ORDER: Record<Severity, number> = { bloquant: 0, majeur: 1, mineur: 2 };

export function buildReview(audit: AuditResult, diff: DiffScope, opts: { standard: StandardId; lang?: Lang; cwd?: string }): ReviewFile {
  const lang = opts.lang ?? "en";
  const at = (f: string): string => toPosix(resolve(opts.cwd ?? ".", f));
  const changedAt = new Map(diff.changed.map((c) => [at(c), c]));
  const pack = isCore(opts.standard) ? undefined : loadPack(opts.standard);
  const anchor = (f: Finding): { file: string; line: number } | undefined => {
    const own = changedAt.get(at(f.file));
    if (own) return { file: own, line: f.line };
    const src = f.origin?.sourceFile;
    if (!src) return undefined;
    const hit = diff.changed.find((c) => at(c) === at(src) || toPosix(src).endsWith(`/${toPosix(c)}`) || toPosix(c).endsWith(`/${toPosix(src)}`));
    return hit ? { file: hit, line: f.origin?.sourceLine ?? 1 } : undefined;
  };
  const byAnchor = new Map<string, ReviewFinding>();
  for (const f of [...audit.findings, ...(audit.packFindings ?? [])]) {
    if (f.advisory || f.ruleId.startsWith("agent:")) continue;
    const a = anchor(f);
    if (!a) continue;
    const criteria = pack ? packCriteriaOf(pack, f) : [f.criteriaId];
    if (!criteria.length) continue;
    const message = resolveMessage(f, lang);
    const key = `${a.file}|${a.line}|${f.ruleId}|${message}`;
    const seen = byAnchor.get(key);
    if (seen) {
      for (const c of criteria) if (!seen.criteria.includes(c)) seen.criteria.push(c);
      if (SEVERITY_ORDER[f.severity] < SEVERITY_ORDER[seen.severity]) seen.severity = f.severity;
      continue;
    }
    byAnchor.set(key, {
      criterion: criteria[0] as string,
      criteria: [...criteria],
      file: a.file,
      line: a.line,
      severity: f.severity,
      message,
      remediation: resolveRemediation(f, lang),
      ruleId: f.ruleId,
    });
  }
  const findings = [...byAnchor.values()].sort(
    (x, y) => x.file.localeCompare(y.file) || x.line - y.line || SEVERITY_ORDER[x.severity] - SEVERITY_ORDER[y.severity] || x.ruleId.localeCompare(y.ruleId),
  );
  return {
    tool: "ultra11y",
    kind: "review",
    schemaVersion: 1,
    standard: opts.standard,
    ...(diff.since ? { since: diff.since } : {}),
    changed: [...diff.changed],
    findings,
  };
}
