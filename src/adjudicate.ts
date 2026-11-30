// `adjudicate` — the AI-adjudication workflow for the criteria the static engine cannot
// decide. Where the engine leaves a judgment/needs-rendering success criterion as a
// `manual` residual risk, this turns it into a WORKLIST: one entry per manual criterion,
// pre-loaded with the concrete evidence the engine already captured (every image's alt,
// every link's text + context, literal colour pairs, control labels…). The AI agent reads
// the evidence and records a verdict — C / NC / NA / manual — with a justification (for C
// and NA), a groundable finding (for NC), or a reason (for a still-`manual` residual that
// truly needs a rendered DOM via `scan`, or is genuinely undecidable). `applyAdjudication`
// folds the verdicts back into the audit, FAIL-CLOSED: no null verdict, no unjustified
// C/NA, no ungroundable NC, no reasonless manual, full coverage of the residual set. The
// decisions are the AGENT's, statically, gated — not a deferral to a human.
import { existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { isAbsolute, join, relative, resolve } from "node:path";
import type {
  AuditResult,
  Auditor,
  Automatability,
  CriterionCitation,
  DiffScope,
  Finding,
  Lang,
  PackCriterionAdjudication,
  PackPageAdjudication,
  PageScope,
  ResidualRisk,
  Severity,
  Status,
} from "./types.js";
import { SCHEMA_VERSION } from "./types.js";
import { discover } from "./discover.js";
import { readText } from "./util.js";
import { parseSource } from "./parse/source.js";
import { isPdfPath, loadPdfDoc } from "./documents.js";
import { runVeraPdf } from "./verapdf.js";
import { attachSignals, PAGES_DIR, snapshotPageId } from "./snapshot.js";
import { loadConfig } from "./config.js";
import {
  ALWAYS_APPLICABLE,
  type Harvested,
  harvestSubjects,
  isSnapshotFile,
  pageOfDoc,
  subjectsAbsent,
  subjectsForPackCriterion,
  subjectsForSc,
} from "./adjudicate-subjects.js";
import type { Doc } from "./parse/html.js";
import { ADJUDICATION, adjudicationForWcagRefs, type InheritedProtocol } from "./adjudication-data.js";
import { PACK_RULINGS, packRulingNotes, SEVERITY_RUBRIC, severityRubricLine } from "./adjudication-rulings.js";
import { scTitle, getSC, hasSC, techniquesFor, understanding } from "./wcag.js";
import { groundFinding, type GroundingSummary } from "./grounding.js";
import {
  type StandardId,
  CORE,
  isCore,
  loadPack,
  hasId,
  getCriterion,
  derivePackResults,
  isProvisionalJudgmentInapplicable,
  criterionUrl,
  glossaryAnchorsOf,
  localize,
  resolveGlossary,
  siblingCriteria,
  presupposedCriterion,
  type StandardPack,
  type PackCriterion,
} from "./standards/index.js";
import { guidanceForCriterion } from "./guidance/index.js";
import { guidanceExampleBlock } from "./prd.js";
import { INAPPLICABLE_STATUS, isAdjudicated } from "./types.js";
import { derivePages, fileOnPage, pageGridModel, pagesOf } from "./pages.js";
import { CAPTURES_DIR, capturesForSources } from "./capture.js";
import { selectAffected } from "./affected.js";
import { routePath } from "./routes.js";
import { toPosix } from "./glob.js";

/** Cap on CONTENT CLASSES shown per criterion — not on anchors.
 *
 *  The distinction is the whole point. A cap on anchors makes the evidence a sample, and a
 *  `C` over a sample is a conformity claim about elements nobody looked at. A cap on classes
 *  bounds the reading while keeping the population complete, because the population collapses:
 *  887 links over 38 captured pages are 97 distinct (text, href) pairs. When even the class
 *  count exceeds this, `evidenceComplete` goes false and the fold refuses a `C` outright —
 *  an incomplete reading may still find a real failure, it may never clear one. */
export const ADJUDICATE_MAX_EVIDENCE_CLASSES = 1200;

// The number is set by what a real application actually contains, measured, and then given
// room to grow. On a 338-file product with 38 captured pages the largest per-criterion
// populations run to 592 classes (what survives when CSS is off), 531 (reading order) and 487
// (structure) — and those ARE the populations, not samples of them.
//
// The headroom is the point. A cap sitting just above today's largest criterion is a gate
// that flips the day someone adds a heading: the criterion becomes unclearable for reasons of
// VOLUME rather than of uncertainty, which is the wrong reason to refuse a verdict and an
// especially confusing one, since nothing about the code got worse. Refusing to conclude is
// honest only when something really was not looked at.

/** Sibling anchors RENDERED per class. The data keeps them all — the citation gate reads that
 *  list to decide whether an anchor belongs to the criterion, so a bound here would make the
 *  gate refuse real occurrences for being ninth. Measured on a real run: 31 of 37 refusals
 *  were citations of elements the criterion genuinely carried. Only the reading is bounded. */
const ALSO_AT_SHOWN = 8;

/** Lines a citation may sit from the anchor it was given and still count as citing it. */
const CITE_DRIFT_DEFAULT = 10;

/** How much there actually was to look at, so a reader can tell a complete reading from a
 *  glance at the first few. */
export interface EvidencePopulation {
  /** Distinct content classes — what the agent is shown, one representative each. */
  classes: number;
  /** Raw anchors behind them. `occurrences` per class sums to this. */
  occurrences: number;
  files: number;
  pages: number;
}

export interface Evidence {
  file: string;
  line: number;
  selector: string;
  snippet: string;
  note?: string; // extra context the harvester surfaced (e.g. a link's nearest heading)
  /** Anchors sharing this content class — the same header link on 38 pages is one decision,
   *  not 38. Absent when the class has a single anchor. */
  occurrences?: number;
  /** Every other anchor of this class, as `file:line`. Complete on purpose: the citation gate
   *  reads it to decide membership, so a bound here would refuse real occurrences. The
   *  worklist renders only the first few (ALSO_AT_SHOWN). */
  alsoAt?: string[];
  /** Page ids this class appears on, when it was harvested from rendered captures. */
  pages?: string[];
}

export type CriterionVerdict = "C" | "NC" | "NA" | "manual" | null;

/** An agent-declared non-conformity — same shape a `Finding` needs to render + re-gate. */
export interface AgentFinding {
  file: string;
  line: number;
  selector?: string;
  message: string;
  snippet?: string;
  severity?: Severity;
  // The precise normative test the agent cites for an NC verdict — a WCAG SC id for the
  // core (e.g. "1.1.1"), or a pack criterion / test id when adjudicating a pack standard
  // (e.g. "1.1" or "1.1.1"). REQUIRED for any NC finding: `applyAdjudication` fail-closes
  // when it is absent or does not resolve against the active standard. A recommendation
  // (advisory) needs none — a good practice has no normative test by definition.
  normativeRef?: string;
}

/** One page's outcome inside a verdict (#197).
 *
 *  A run-wide verdict is scope-wide: an NC for RGAA 11.13 whose finding sits on the contact
 *  page left the criterion « à évaluer » on every other page carrying the same kind of subject
 *  (a login form, a search form), and the strict per-page completeness gate then needed an
 *  `--allow-undecided` exemption for those criteria. A `pages` map lets ONE verdict carry its
 *  PER-PAGE OUTCOMES instead, so each page is settled on its own evidence: a page whose subject
 *  is clean gets its own C with its own citation, a page whose subject fails gets its own NC.
 *
 *  NO "manual" here, on purpose — an undecided page stays out of the map and keeps the run-wide
 *  verdict, so a page outcome is always C, NC or NA. Keyed by AUDITED PAGE id, and every entry
 *  passes the same fail-closed gate the run-level verdict does. */
export interface PageVerdict {
  verdict: "C" | "NC" | "NA";
  justification: string;
  citations?: (Evidence | string)[];
  findings?: AgentFinding[];
  /** #231 — run-wide NC findings (`file:line`, as written in the verdict's `findings`) whose
   *  anchor sits in this page's capture or sources while the defect is NOT shown on this page
   *  (a journey state where the error is not displayed). Only on a page C or NA, which is then
   *  gated on this page's own evidence like any other. */
  notShownHere?: string[];
}

/** A page outcome's findings as the fold gates them (#197): object entries naming a file. Read
 *  from untrusted JSON, so anything else is dropped here — the fold refuses it by name, and the
 *  recorders (`recordedPages`, the ledger) persist only what this returns. */
export function gatedPageFindings(raw: unknown): AgentFinding[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (f): f is AgentFinding =>
      typeof f === "object" && f !== null && typeof (f as { file?: unknown }).file === "string" && !!(f as { file: string }).file.trim(),
  );
}

/** A page outcome's justification, trimmed, or "" when it is not a string. */
export function pageJustification(raw: unknown): string {
  return typeof raw === "string" ? raw.trim() : "";
}

/** A page outcome's `notShownHere` (#231) as the fold gates it: trimmed `file:line` strings,
 *  anything else dropped (the fold refuses a malformed list by name). */
export function pageNotShown(pv: unknown): string[] {
  const raw = (pv as { notShownHere?: unknown } | null)?.notShownHere;
  if (!Array.isArray(raw)) return [];
  return raw.filter((x): x is string => typeof x === "string" && !!x.trim()).map((x) => x.trim());
}

export interface AdjudicationItem {
  criteriaId: string;
  automatability: Automatability;
  /** Feedback from an adversarial review that reopened this criterion. It is context for the
   * next adjudicator, never a verdict and never copied into the final decision implicitly. */
  previousReview?: string;
  /** A deterministic rendered test exists, but the criterion still needs judgment for a C.
   * This keeps the missing-render warning independent from the final verdict owner. */
  needsRenderedEvidence?: boolean;
  title?: string;
  /** Exact numbered tests still open on this criterion. Pack worklists persist this so the
   *  AI cannot silently skip a judgment test or re-review a test already decided NC. */
  testIds?: string[];
  evidence: Evidence[];
  /** Static/rendered findings whose rule contract is explicitly non-conclusive. These are
   * leads for the adjudicator, never findings that can be folded without a fresh verdict. */
  signals?: Array<{
    ruleId: string;
    tests: string[];
    file: string;
    line: number;
    selector?: string;
    message: string;
    snippet?: string;
  }>;
  /** What the harvest actually found, before collapsing to classes. */
  population?: EvidencePopulation;
  /** False when even the CLASS count exceeded the cap, so some distinct thing was never
   *  shown. A `C` is refused on such an item: a reading that skipped part of the population
   *  can report a failure it saw, but it cannot clear what it never looked at. */
  evidenceComplete?: boolean;
  evidenceTruncated?: { shown: number; total: number };
  /** The markup the harvest actually found, as flat tokens (see `Harvested.markup`). Read by
   *  the brief to say which of the criterion's numbered tests the evidence TOUCHES — never to
   *  say which it does not. Derived, so `hydrateAdjudication` restores it with the evidence. */
  markup?: string[];
  verdict: CriterionVerdict; // the agent fills this
  justification: string; // REQUIRED for C and NA
  reason: string | null; // REQUIRED for a still-`manual` verdict ("needs-rendered-dom" | "undecidable")
  findings: AgentFinding[]; // REQUIRED (≥1, groundable, each with a normativeRef) for NC
  // What the agent CLEARED, for a C (or ruled out of scope, for an NA). The mirror image of
  // `findings`, and required for the same reason: without a slot to cite in, a conforming
  // verdict was pure prose, and the gate could only ever check that the prose was non-empty
  // — so a model answering "C" to everything with the justification "x" passed, and the
  // report published 91 conformant criteria nobody had assessed.
  //
  // Each citation must ground (the file/line/snippet must resolve, exactly like an NC
  // finding) AND match one of this item's own `evidence` anchors by file+line — that pairing
  // is what turns "cite something real" into "cite the evidence you were shown". When the
  // harvester found no evidence at all there is nothing to clear, and the honest verdicts
  // are `manual` or `NA`, never `C`.
  // Objects are what the contract asks for; a bare `"file:line"` string is accepted too,
  // because that is the shape the worklist's own `alsoAt` uses and a real run reached for it.
  // See `readCitation` — the gate is identical either way, a string just carries no snippet.
  citations?: (Evidence | string)[];
  // Non-normative good practices the agent noted on this criterion — folded back into the
  // audit as ADVISORY findings (grounded exactly like an NC finding, but never affecting
  // status: they cannot flip the criterion to NC nor enter conformancePct). Optional.
  recommendations?: AgentFinding[];
  // Who rules: "agent" (the default every worklist is written with) or "human" — a named
  // auditor adjudicating through the same worklist, who then also fills `auditor`. A human
  // verdict passes the SAME gate (a name is not evidence) and lands as `decidedBy: "human"`.
  decidedBy: "agent" | "human";
  auditor?: Auditor;
  // PER-PAGE OUTCOMES (#197), keyed by AUDITED PAGE id (the worklist's header lists them).
  // Optional on a DECIDED verdict (C, NC, NA) only — a still-`manual` one carrying pages is
  // refused. A page absent from the map keeps the run-wide verdict.
  pages?: Record<string, PageVerdict>;
}

export interface AdjudicationFile {
  tool: "ultra11y";
  kind: "adjudication";
  schemaVersion: number;
  standard: StandardId;
  auditDate: string;
  // The contract, carried BY the worklist. Whoever fills this file — an agent in a coding
  // harness, an orchestrator's tool node, a script — reads the file, not ultra11y's source,
  // so the file has to say what a verdict may be and what each one additionally requires.
  // Advisory to the reader, never read back by `applyAdjudication` (which validates against
  // its own constants), so a hand-edited or stale header can never widen what is accepted.
  contract?: AdjudicationContract;
  // The audited pages of the run (#197), written into every worklist so the filler knows which
  // ids may key a `pages` map. DATA, not validation: the fold validates `pages` keys against
  // the audit itself, so a stale or hand-edited list here can never widen what is accepted.
  pages?: { id: string; name: string; url: string }[];
  // What this worklist was SCOPED to (`verify --manual --since/--criteria/--pages`). Persisted so
  // `verify --apply` re-derives the evidence over the very same files — the citation gate
  // matches each cited anchor against that re-derivation — and judges coverage against the
  // scoped worklist rather than every open criterion. Absent on a full worklist.
  scope?: AdjudicationScope;
  items: AdjudicationItem[];
}

/** What an adjudication is scoped to. Every field NARROWS: the harvest of a scoped worklist is
 *  a subset of the unscoped one (plus the captures the changed sources rendered), never more. */
export interface AdjudicationScope {
  /** The change under review: only its files, the captures they rendered and the snapshots of
   *  the pages it reaches are harvested, and a criterion with nothing there is not offered. */
  diff?: DiffScope;
  /** The audited page ids the diff reaches. Resolved ONCE by `resolveAdjudicationScope` (it
   *  walks the import graph) and persisted, so the fold re-derives without re-walking. */
  affectedPages?: string[];
  /** Only these criteria are offered (ids of the active standard). */
  criteria?: string[];
  /** Only these audited pages: other pages' snapshots are not harvested, and a `pages` map may
   *  not name them. */
  pages?: string[];
}

/** What the filler of an adjudication file is allowed to write, stated in the file. */
export interface AdjudicationContract {
  verdicts: readonly string[];
  manualReasons: readonly string[];
  requires: Record<string, string>;
}

/** What a `recommendations[]` entry must look like — stated, because the gate refuses anything
 *  else and the contract used to be silent on it: a senior adjudication of egapro had 6 criteria
 *  refused for writing recommendations as sentences (#131). Any verdict may carry them; they
 *  never change a status. */
export const RECOMMENDATION_SHAPE =
  "optional on any verdict, never changes a status: each entry is an OBJECT { file, line, message, selector?, snippet? } — `file`/`line` (and the `snippet`) copied from this criterion's own evidence, grounded against the source exactly like an NC finding but with no normativeRef; a bare sentence, or an object without `file`, is refused";

/** The contract as written into every worklist. Derived from the same constants the gate
 *  validates against, so the two cannot drift. */
export function adjudicationContract(): AdjudicationContract {
  return {
    verdicts: [...VERDICTS],
    manualReasons: [...MANUAL_REASON_VALUES],
    requires: {
      C: "a non-empty justification AND citations[] naming the harvested evidence it cleared (each anchor resolvable and drawn from this criterion's own evidence, and about the same kind of element the harvest recorded there — copy the evidence's own `snippet` rather than retyping the element); a criterion with no harvested evidence cannot be C at all",
      NA: "a non-empty justification, and citations[] whenever evidence was presented — a criterion whose subject exists NOWHERE in the audited scope is NA, never NC",
      NC: "at least one groundable finding, each naming the `file` it was observed in (an NC with no location is refused as flatly as an uncited C — and a non-conformity that rests on an ABSENCE is still observed on an element of a page, so cite that element) and each citing a normativeRef that resolves against the active standard",
      manual: `a reason ∈ {${MANUAL_REASON_VALUES.join(", ")}}`,
      pages: `optional on any verdict, a still-manual one included (#231: the run-wide row stays open, the pages it could settle are settled): PER-PAGE OUTCOMES (#197), keyed by AUDITED PAGE id — { "<page id>": { verdict: "C" | "NC" | "NA", justification, citations?, findings?, notShownHere? } }. Each page verdict passes the SAME gate as the run-level one (justification and citations for a C/NA, groundable findings each citing a test of this criterion for an NC), scoped to THAT page: every citation and finding names the page's own capture (.ultra11y/pages/<id>/dom.html) or a source the page declares — a verdict settled on another page's evidence covers only that other page. It must agree with the run-wide verdict: a page NC only under a run-wide NC, a page C never under a run-wide NA, and no page C/NA where a run-wide NC finding sits unless its defect is NOT shown on that page (a journey state where the error is not displayed) and the page names it in notShownHere: ["file:line"], and no page NC under a still-manual verdict. A page NA on a page carrying none of the criterion's evidence still grounds the absence: it cites the page's own capture at the element searched (its <main>), unless the engine's per-page census already proves the subject absent there. A page left unnamed keeps the run-wide verdict; there is no per-page "manual" — a page you cannot decide stays out of the map. Pack standards only: the WCAG core has no page grid of its own`,
      human: `decidedBy "human" (a human auditor's verdict, instead of the default "agent") requires auditor: { name, organisation? } — the same evidence gate applies, and the verdict is reported under the auditor's name`,
      recommendations: RECOMMENDATION_SHAPE,
      severity: `on every NC finding: ${(Object.entries(SEVERITY_RUBRIC) as [string, { en: string }][]).map(([k, v]) => `${k} = ${v.en}`).join("; ")}. One defect at one anchor keeps ONE severity, the highest, even when two criteria cite it; a recommendation is always mineur`,
    },
  };
}

/** Same file, spelled two ways (`src/x.tsx` vs `/repo/src/x.tsx`): suffix match on posix paths. */
function samePath(a: string, b: string): boolean {
  const x = toPosix(a);
  const y = toPosix(b);
  return x === y || x.endsWith(`/${y}`) || y.endsWith(`/${x}`);
}

/** The audited pages a set of changed files reaches: a page that declares one of them as a
 *  source, a page the import graph walks up to (src/affected.ts, which also reads Next.js route
 *  files), and the journey states of any page reached. Best-effort: a graph that cannot be built
 *  only loses the second way, never fails the worklist. */
export function affectedPageIds(audit: AuditResult, changed: readonly string[], cwd?: string): string[] {
  const pages = pagesOf(audit);
  if (!pages.length || !changed.length) return [];
  const hit = new Set(pages.filter((p) => changed.some((c) => fileOnPage(c, p))).map((p) => p.id));
  try {
    const routes = selectAffected({ root: cwd ?? ".", changed: [...changed], sample: pages.map((p) => ({ id: p.id, url: p.url, sources: p.sources })) }).routes;
    for (const r of routes) {
      for (const p of pages) if (r.sampleId === p.id || routePath(p.url) === r.path) hit.add(p.id);
    }
  } catch {
    /* no graph: the declared sources above still stand */
  }
  for (const p of pages) if (p.parent !== undefined && hit.has(p.parent)) hit.add(p.id);
  return [...hit].sort();
}

/** Complete a scope before it is used and persisted: the pages its diff reaches, resolved once. */
export function resolveAdjudicationScope(audit: AuditResult, scope: AdjudicationScope, cwd?: string): AdjudicationScope {
  const out: AdjudicationScope = {};
  if (scope.diff) {
    // ultra11y's own artefacts (snapshots, captures, ledgers under `.ultra11y/`) are not the change
    // under review: a CI job regenerates them, untracked, before reviewing — and counting them
    // would put every page back in scope. A snapshot enters through the pages the diff reaches.
    const changed = scope.diff.changed.map(toPosix).filter((f) => !/(?:^|\/)\.ultra11y\//.test(f));
    out.diff = { ...(scope.diff.since ? { since: scope.diff.since } : {}), changed: [...new Set(changed)].sort() };
    out.affectedPages = scope.affectedPages ?? affectedPageIds(audit, out.diff.changed, cwd);
  }
  if (scope.criteria?.length) out.criteria = [...new Set(scope.criteria)];
  if (scope.pages?.length) out.pages = [...new Set(scope.pages)].sort();
  return out;
}

/** The scope a worklist file carries, read defensively — the file is untrusted JSON, and a
 *  malformed scope must fold as no scope rather than crash the fold. */
export function readAdjudicationScope(raw: unknown): AdjudicationScope | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const r = raw as Record<string, unknown>;
  const strings = (v: unknown): string[] | undefined => (Array.isArray(v) && v.every((x) => typeof x === "string") ? (v as string[]) : undefined);
  const out: AdjudicationScope = {};
  const d = r.diff as Record<string, unknown> | undefined;
  const changed = d && typeof d === "object" ? strings(d.changed) : undefined;
  if (changed) out.diff = { ...(typeof d?.since === "string" ? { since: d.since } : {}), changed };
  const affected = strings(r.affectedPages);
  if (out.diff && affected) out.affectedPages = affected;
  const criteria = strings(r.criteria);
  if (criteria?.length) out.criteria = criteria;
  const pages = strings(r.pages);
  if (pages?.length) out.pages = pages;
  return Object.keys(out).length ? out : undefined;
}

/** May a page scope's verdicts and evidence name this page? `undefined` when every page may. */
export function scopedPageFilter(scope: AdjudicationScope | undefined): ((pageId: string) => boolean) | undefined {
  if (!scope || (!scope.pages && !scope.diff)) return undefined;
  const listed = scope.pages ? new Set(scope.pages) : undefined;
  const reached = scope.diff ? new Set(scope.affectedPages ?? []) : undefined;
  return (id) => (!listed || listed.has(id)) && (!reached || reached.has(id));
}

/** THE ONE SCOPED-HARVEST RULE, shared by the worklist, the fold's re-derivation
 *  (`hydrateAdjudication`, `applyAdjudication`) and the trial (`evidenceForCriteria`) — the
 *  citation gate matches a cited anchor against a re-derived harvest, so the three must read
 *  exactly the same files or a verdict made on the worklist stops grounding at the fold.
 *
 *  It FILTERS the unscoped discovery rather than building a second one, so a scoped harvest is
 *  never wider than the audit: the changed files among the audit's inputs, the snapshots of the
 *  pages the diff reaches, and — the one addition — the captures the changed sources rendered
 *  (`capturesForSources`), which a diff-scoped audit read without naming them as inputs.
 *  `undefined` when nothing scopes the files (no diff, no page list): the unscoped path is then
 *  taken untouched. */
interface HarvestScope {
  files(discovered: string[]): string[];
  /** Does an engine finding (a pack criterion's candidate) fall inside the scope? */
  touches(f: Finding): boolean;
}

function harvestScope(scope: AdjudicationScope | undefined, cwd?: string): HarvestScope | undefined {
  if (!scope || (!scope.diff && !scope.pages)) return undefined;
  const at = (f: string): string => toPosix(resolve(cwd ?? ".", f));
  const diff = scope.diff;
  const changed = new Set((diff?.changed ?? []).map(at));
  const captures = diff ? capturesForSources(cwd ? join(cwd, CAPTURES_DIR) : CAPTURES_DIR, diff.changed) : [];
  const captured = new Set(captures.map(at));
  const listed = scope.pages ? new Set(scope.pages) : undefined;
  const reached = new Set(scope.affectedPages ?? []);
  const pageAllowed = (page: string | undefined): boolean => page === undefined || !listed || listed.has(page);
  const inDiff = (file: string, page: string | undefined): boolean =>
    !diff || changed.has(at(file)) || captured.has(at(file)) || (page !== undefined && reached.has(page));
  return {
    files(discovered) {
      const out = discovered.filter((f) => pageAllowed(pageOfDoc(f)) && inDiff(f, pageOfDoc(f)));
      const seen = new Set(out.map(at));
      for (const c of captures) {
        if (seen.has(at(c)) || !pageAllowed(pageOfDoc(c))) continue;
        seen.add(at(c));
        out.push(c);
      }
      return out;
    },
    touches(f) {
      const page = f.page ?? pageOfDoc(f.file);
      if (!pageAllowed(page)) return false;
      if (!diff || inDiff(f.file, page)) return true;
      const src = f.origin?.sourceFile;
      return src !== undefined && diff.changed.some((c) => samePath(src, c));
    },
  };
}

/** Resolve the audit's scope inputs back to parsed docs (harvesting reads the same files
 *  the audit did — run `verify --manual` from the audit's cwd). Best-effort: unreadable /
 *  vanished files are skipped, exactly like the audit's own read loop. A scoped adjudication
 *  narrows the files through `harvestScope`, and only then. */
function docsForAudit(audit: AuditResult, cwd?: string, scope?: AdjudicationScope): Doc[] {
  const inputs = audit.scope.inputs.filter((i) => i !== "-" && i !== "<stdin>");
  const hs = harvestScope(scope, cwd);
  if (!inputs.length && !hs) return [];
  const files = hs ? hs.files(inputs.length ? discover(inputs, {}).files : []) : discover(inputs, {}).files;
  const docs: Doc[] = [];
  for (const f of files) {
    try {
      // `resolve`, not `join`: a cwd resolves RELATIVE paths and must leave an absolute one
      // alone. `join("/repo", "/tmp/x/page.html")` produced `/repo/tmp/x/page.html`, which is
      // unreadable — and the catch below swallows it, so every criterion silently arrived with
      // ZERO evidence. The gate then refused each C verdict for "no evidence harvested",
      // blaming the adjudicator for a path bug. Grounding has always used `resolve` for the
      // same reason; these two must agree, since one harvests the anchors the other checks.
      const path = cwd ? resolve(cwd, f) : f;
      // A downloadable document is bytes, read by the same reader the audit used — so the 13.3
      // brief lists each one with what was established about it.
      if (isPdfPath(f)) {
        docs.push(loadPdfDoc(path, f));
        continue;
      }
      const doc = parseSource(readText(path), f);
      // A page snapshot is a DIRECTORY of signals (computed styles, boxes, stylesheets, the
      // screenshot), not a lone .html — and `parseSource` only reads the DOM. Without this
      // call the harvest sees every captured page as inert markup, so a criterion decided on
      // what the browser MEASURED (an image of text, a target's size, a sticky header over a
      // focused element) arrived with nothing to rule on. `runAudit` has always attached them
      // (src/audit.ts); the two must agree, since one harvests the anchors the other checks.
      attachSignals(doc);
      docs.push(doc);
    } catch {
      /* unreadable — skip, mirrors runAudit */
    }
  }
  return docs;
}

/** The numbers that decide how much of a criterion is shown and how strictly a citation is
 *  read. Every one of them was a constant compiled into the engine, and every one is a
 *  judgement about a CODEBASE rather than a fact about accessibility — so the audited
 *  repository owns them, through `.ultra11yrc.json`. Absent ⇒ these defaults, which is what
 *  every repository that never opens the question keeps. */
export interface AdjudicationLimits {
  maxClasses: number;
  showAlsoAt: number;
  citationDrift: number;
}

export const ADJUDICATION_DEFAULTS: AdjudicationLimits = {
  maxClasses: ADJUDICATE_MAX_EVIDENCE_CLASSES,
  showAlsoAt: ALSO_AT_SHOWN,
  citationDrift: CITE_DRIFT_DEFAULT,
};

/** Read them from the audited repository, falling back to the defaults per field — a config
 *  that sets one number must not silently reset the others. */
export function adjudicationLimits(cwd?: string): AdjudicationLimits {
  const cfg = loadConfig(cwd ?? ".")?.adjudication;
  if (!cfg) return ADJUDICATION_DEFAULTS;
  const positive = (v: unknown, fallback: number): number => (typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : fallback);
  return {
    maxClasses: positive(cfg.maxClasses, ADJUDICATION_DEFAULTS.maxClasses),
    showAlsoAt: positive(cfg.showAlsoAt, ADJUDICATION_DEFAULTS.showAlsoAt),
    // 0 is meaningful here (exact-anchor matching), so it is allowed through.
    citationDrift:
      typeof cfg.citationDrift === "number" && Number.isFinite(cfg.citationDrift) && cfg.citationDrift >= 0
        ? Math.floor(cfg.citationDrift)
        : ADJUDICATION_DEFAULTS.citationDrift,
  };
}

/** Collapse harvested anchors to one representative per CONTENT CLASS, and record how big
 *  the population really was.
 *
 *  The old shape was `harvested.slice(0, 30)` — a SAMPLE. A `C` over a sample is a claim
 *  about a population nobody looked at, and the numbers were not close: measured on a real
 *  audit, RGAA 11.1 was ruled on 30 of 2652 anchors, none of them from a rendered page. But
 *  the population is only large when counted as occurrences. 887 links across 38 captured
 *  pages are 97 distinct (text, href) pairs; 47 images are 8 distinct (alt, src) pairs. One
 *  representative per class, with its occurrence count, is therefore the WHOLE population,
 *  said once per distinct thing — which is what makes an honest `C` reachable at all. */
function collapse(
  harvested: Harvested[],
  limits: AdjudicationLimits,
): { evidence: Evidence[]; population: EvidencePopulation; complete: boolean; markup: string[] } {
  const byClass = new Map<string, Harvested[]>();
  for (const item of harvested) {
    const g = byClass.get(item.cls);
    if (g) g.push(item);
    else byClass.set(item.cls, [item]);
  }
  const groups = [...byClass.values()];
  const evidence = groups.slice(0, limits.maxClasses).map((group) => {
    // Prefer a RENDERED anchor as the representative: it proves what the browser actually
    // produced, and it is intrinsically page-scoped. The source anchor that produced it is
    // not lost — it travels in `alsoAt`, which is what someone editing the fix needs.
    const rep = group.find((x) => isSnapshotFile(x.ev.file)) ?? group[0]!;
    const others = group.filter((x) => x !== rep);
    const pages = [...new Set(group.map((x) => pageOfDoc(x.ev.file)).filter((x): x is string => x !== undefined))];
    return {
      ...rep.ev,
      ...(group.length > 1 ? { occurrences: group.length } : {}),
      ...(others.length ? { alsoAt: others.map((x) => `${x.ev.file}:${x.ev.line}`) } : {}),
      ...(pages.length ? { pages } : {}),
    };
  });
  return {
    evidence,
    population: {
      classes: groups.length,
      occurrences: harvested.length,
      files: new Set(harvested.map((x) => x.ev.file)).size,
      pages: new Set(harvested.map((x) => pageOfDoc(x.ev.file)).filter((x) => x !== undefined)).size,
    },
    complete: groups.length <= limits.maxClasses,
    // Over the WHOLE harvest, not the shown representatives: the cap drops classes, and a
    // mechanism that exists in the audited scope must not stop being reported because its
    // class fell past the limit. This only ever LIGHTS a test up, so erring wide is the safe
    // direction — see `testMarkupTokens`.
    markup: [...new Set(harvested.flatMap((x) => x.markup ?? []))].sort(),
  };
}

/** A pack criterion's automatability: the WORST among the success criteria it maps to. One
 *  needing a rendered DOM for any of them needs one, full stop. A criterion whose SCs are all
 *  outside the core (RGAA 8.1 → the removed 4.1.1) is still the agent's to decide from source.
 *
 *  Exported because the pack audit DOCUMENT (src/standards/document.ts) has to label its
 *  residual risks the same way this worklist labels its items — two answers for one criterion
 *  would have `audit --standard rgaa` and `verify --manual --standard rgaa` disagree about
 *  whether a browser is needed. */
export function packAutomatability(scs: readonly string[], criterion?: PackCriterion): Automatability {
  if (criterion?.automation) {
    const tiers = Object.values(criterion.automation.tests);
    if (criterion.automation.completeBySilence === true) return tiers.includes("rendered") ? "needs-rendering" : "static";
    // A deterministic failure detector is not a positive conformance proof. Unless the
    // criterion explicitly closes by measured silence, its residual C verdict is judgment.
    return "judgment";
  }
  const autos = scs.map((sc) => getSC(sc)?.automatability).filter((a): a is Automatability => !!a);
  return autos.includes("needs-rendering") ? "needs-rendering" : "judgment";
}

function blankItem(
  criteriaId: string,
  automatability: Automatability,
  title: string | undefined,
  harvested: Harvested[],
  limits: AdjudicationLimits,
  signals: AdjudicationItem["signals"] = [],
  testIds: string[] = [],
): AdjudicationItem {
  const { evidence, population, complete, markup } = collapse(harvested, limits);
  return {
    criteriaId,
    automatability,
    ...(title ? { title } : {}),
    ...(testIds.length ? { testIds } : {}),
    evidence,
    ...(signals.length ? { signals } : {}),
    ...(markup.length ? { markup } : {}),
    population,
    evidenceComplete: complete,
    ...(complete ? {} : { evidenceTruncated: { shown: evidence.length, total: population.classes } }),
    verdict: null,
    justification: "",
    reason: null,
    findings: [],
    recommendations: [],
    decidedBy: "agent" as const,
  };
}

/** Whether a pack result still needs an agent ruling.
 *
 *  Manual rows are the ordinary residual set. A judgment criterion provisionally closed as
 *  inapplicable is included as well: absence of a harvested subject is useful deterministic
 *  evidence, but a FULL audit still asks the agent to confirm that absence and the criterion's
 *  particular cases. A prior agent decision is never reopened. */
function packResultNeedsAdjudication(pc: ReturnType<typeof derivePackResults>[number], criterion?: PackCriterion): boolean {
  if (pc.status === "manual") return true;
  return isProvisionalJudgmentInapplicable(pc, criterion);
}

/** Candidate rules are observations the pack deliberately leaves to judgment. When a
 * criterion has no subject harvester of its own (reflow is document-wide), those findings are
 * also the only concrete anchors the model can cite. Prefer persisted snapshot anchors over
 * transient URLs and keep the signal's wording as the note the adjudicator reads. */
function candidateFindingEvidence(findings: readonly Finding[], limit: number, anchored: ReadonlySet<string> = new Set()): Evidence[] {
  const snapshots = findings.filter((finding) => isSnapshotFile(finding.file));
  const local = findings.filter((finding) => !/^https?:\/\//i.test(finding.file));
  const pool = snapshots.length ? snapshots : local;
  const seen = new Set<string>();
  // ONE REPRESENTATIVE PER CONTENT CLASS, the same rule the harvest follows (#222). The same
  // rule firing on the same markup on every captured page is one observation repeated, not
  // forty: measured on the full-audit fixture, 7.1 listed `role="navigation" is redundant` once
  // per page state. The class is the rule, its message, the element and its markup — never the
  // file, which is where the page lives — so a finding whose content differs keeps its own class.
  // Every other occurrence travels in `alsoAt` at its own `file:line`, which is what a page-scoped
  // verdict cites (the gate reads siblings exactly like the harvest's).
  const groups = new Map<string, Finding[]>();
  for (const finding of pool) {
    const selector = finding.selectorHint === "document" ? "" : finding.selectorHint;
    const at = `${finding.file}:${finding.line}:${selector}`;
    if (seen.has(at) || anchored.has(at)) continue;
    seen.add(at);
    const cls = `${finding.ruleId}|${finding.message}|${selector}|${(finding.snippet ?? "").trim()}`;
    const group = groups.get(cls);
    if (group) group.push(finding);
    else if (groups.size < limit) groups.set(cls, [finding]);
  }
  return [...groups.values()].map((group) => {
    const rep = group[0]!;
    const pages = [...new Set(group.map((f) => f.page).filter((p): p is string => p !== undefined))];
    return {
      file: rep.file,
      line: rep.line,
      selector: rep.selectorHint === "document" ? "" : rep.selectorHint,
      snippet: rep.snippet,
      note: rep.message,
      ...(group.length > 1 ? { occurrences: group.length, alsoAt: group.slice(1).map((f) => `${f.file}:${f.line}`) } : {}),
      ...(pages.length ? { pages } : {}),
    };
  });
}

/** The harvest, followed by the candidate findings it does not already anchor. */
function withCandidates(harvest: Evidence[], findings: readonly Finding[], limit: number): Evidence[] {
  const anchored = new Set(harvest.map((e) => `${e.file}:${e.line}:${e.selector}`));
  const extra = candidateFindingEvidence(findings, limit, anchored);
  return extra.length ? [...harvest, ...extra] : harvest;
}

/** Build the adjudication worklist.
 *
 *  For the WCAG core: one item per residual-risk (manual) success criterion.
 *
 *  For a COUNTRY STANDARD: one item per PACK criterion that derives `manual`, plus every
 *  judgment criterion provisionally closed for absence. When the audit carries pages, a
 *  criterion that is definitively NC for the RUN is also included if some page cells are still
 *  open: the deterministic finding settles the run, not the unaffected pages, and the strict
 *  page gate must not be structurally impossible to satisfy.
 *  Keying by the pack's own criteria is not cosmetic: it is what lets an item carry the
 *  criterion's numbered tests, and therefore what lets `normativeRefResolves` check a citation
 *  against THIS criterion's tests instead of accepting any id of the right shape. */
export function buildAdjudicationWorklist(audit: AuditResult, opts: WorklistOptions = {}): AdjudicationItem[] {
  return scopedAdjudicationWorklist(audit, opts).items;
}

/** The worklist's options: where it was produced, the standard, and an optional scope. */
export interface WorklistOptions extends AdjudicationScope {
  cwd?: string;
  standard?: StandardId;
}

/** A scoped worklist and what the scope did: `kept` are the criteria offered, `dropped` the open
 *  criteria the scope left out (filtered by `criteria`, or — under a diff — with nothing in the
 *  change to rule on: paying a model to guess NA on an untouched criterion buys nothing). */
export interface ScopedWorklist {
  items: AdjudicationItem[];
  kept: string[];
  dropped: string[];
}

export function scopedAdjudicationWorklist(audit: AuditResult, opts: WorklistOptions = {}): ScopedWorklist {
  const scope = opts.diff && opts.affectedPages === undefined ? resolveAdjudicationScope(audit, opts, opts.cwd) : opts;
  const hs = harvestScope(scope, opts.cwd);
  const wanted = scope.criteria?.length ? new Set(scope.criteria) : undefined;
  const considered: string[] = [];
  const offer = (id: string): boolean => {
    considered.push(id);
    return !wanted || wanted.has(id);
  };
  const items = worklistItems(audit, opts.cwd, opts.standard, scope, hs, offer).filter((it) => !scope.diff || it.evidence.length > 0);
  const kept = items.map((it) => it.criteriaId);
  const keptSet = new Set(kept);
  return { items, kept, dropped: considered.filter((id) => !keptSet.has(id)) };
}

function worklistItems(
  audit: AuditResult,
  cwd: string | undefined,
  standard: StandardId | undefined,
  scope: AdjudicationScope,
  hs: HarvestScope | undefined,
  offer: (id: string) => boolean,
): AdjudicationItem[] {
  const docs = docsForAudit(audit, cwd, scope);
  const limits = adjudicationLimits(cwd);
  const inScope = (findings: readonly Finding[] | undefined): Finding[] => (hs ? (findings ?? []).filter((f) => hs.touches(f)) : [...(findings ?? [])]);

  if (standard !== undefined && !isCore(standard)) {
    const pack = loadPack(standard);
    const pages = derivePages(audit, audit.scope.pages ?? []);
    const grid = pageGridModel(audit, pages, standard, "en");
    const openOnPage = new Set([...grid.status.entries()].filter(([, byPage]) => [...byPage.values()].some((status) => status === "manual")).map(([id]) => id));
    const alreadyAdjudicated = new Set(
      audit.packAdjudication?.standard === standard
        ? audit.packAdjudication.criteria.filter((criterion) => criterion.status !== "manual").map((criterion) => criterion.id)
        : [],
    );
    return derivePackResults(audit, standard)
      .filter(
        (pc) => packResultNeedsAdjudication(pc, getCriterion(pack, pc.id)) || (pc.status === "NC" && openOnPage.has(pc.id) && !alreadyAdjudicated.has(pc.id)),
      )
      .filter((pc) => offer(pc.id))
      .map((pc) => {
        const crit = getCriterion(pack, pc.id);
        const candidateFindings = inScope(pc.candidateFindings);
        const scs = crit?.wcag ?? pc.scs;
        const item = blankItem(
          pc.id,
          packAutomatability(scs, crit),
          // THE STANDARD'S OWN LOCALE, not a literal "fr". Identical output for RGAA, which
          // publishes in French and only in French — but the PACK is what says so, and a
          // standard publishing in another language must not be titled through a locale this
          // call happened to name. `localize` rather than `titlePlain` because a pack's
          // locales are not the UI frame's `Lang`: casting one to the other to satisfy a
          // signature would be asserting something about a country standard that is not true.
          crit ? localize(pack, crit.titlePlain, pack.defaultLocale) : undefined,
          harvestSubjects(subjectsForPackCriterion(standard, pc.id, scs), docs),
          limits,
          candidateFindings.map((finding) => ({
            ruleId: finding.ruleId,
            tests: crit?.automation?.rules.find((rule) => rule.id === finding.ruleId)?.tests ?? [],
            file: finding.file,
            line: finding.line,
            message: finding.message,
            ...(finding.snippet ? { snippet: finding.snippet } : {}),
          })),
          Object.keys(crit?.tests ?? {}).map((test) => `${pc.id}.${test}`),
        );
        // A candidate finding is the most pointed evidence a criterion can carry, so it is cited
        // beside the harvest rather than only in its place: once 10.11 harvested its stylesheets,
        // the reflow probe's own finding would otherwise have dropped out of what can be cited.
        const candidates = withCandidates(item.evidence, candidateFindings, limits.maxClasses);
        return {
          ...item,
          ...(pc.status === "manual" && pc.justification?.match(/Contre-expertise\s*:/i) ? { previousReview: pc.justification } : {}),
          ...(candidates.length > item.evidence.length
            ? {
                evidence: candidates,
                population: {
                  classes: (item.evidence.length ? (item.population?.classes ?? item.evidence.length) : 0) + candidates.length - item.evidence.length,
                  occurrences:
                    (item.evidence.length ? (item.population?.occurrences ?? item.evidence.length) : 0) +
                    candidates.slice(item.evidence.length).reduce((sum, evidence) => sum + (evidence.occurrences ?? 1), 0),
                  files: new Set(candidates.flatMap((evidence) => [evidence.file, ...(evidence.alsoAt ?? []).map((a) => a.slice(0, a.lastIndexOf(":")))])).size,
                  pages: new Set(candidates.flatMap((evidence) => evidence.pages ?? [])).size,
                },
              }
            : {}),
          ...(Object.values(crit?.automation?.tests ?? {}).includes("rendered") ? { needsRenderedEvidence: true } : {}),
        };
      });
  }

  return audit.residualRisks
    .filter((r) => offer(r.criteriaId))
    .map((r: ResidualRisk) =>
      blankItem(r.criteriaId, r.automatability, scTitle(r.criteriaId) ?? undefined, harvestSubjects(subjectsForSc(r.criteriaId), docs), limits),
    );
}

/** The harvested evidence behind ARBITRARY criteria — including ones a prior fold already
 *  decided, which `buildAdjudicationWorklist` filters out on purpose (a prior agent decision
 *  is never reopened). The trial (`verify --apply … --report`) needs them anyway: it grounds
 *  a retained claim the way the fold grounded it, and the fold's evidence-anchor fallback
 *  vouches only for a citation that is one of the criterion's OWN harvested anchors.
 *
 *  Same derivation, item for item, as the worklist the verdict was gated against — the worklist
 *  is a pure function of the audit, so re-reading the audit's inputs rebuilds the very anchor
 *  set the citation was checked against. When a criterion's harvest is empty, the candidate
 *  browser-rule findings stand in, exactly as the worklist's items carry them. */
export function evidenceForCriteria(
  audit: AuditResult,
  criteriaIds: readonly string[],
  opts: { cwd?: string; standard?: StandardId; scope?: AdjudicationScope } = {},
): Map<string, Evidence[]> {
  const limits = adjudicationLimits(opts.cwd);
  // The same scope the worklist was harvested under, or the citation it vouched for misses here.
  const scope = opts.scope?.diff && opts.scope.affectedPages === undefined ? resolveAdjudicationScope(audit, opts.scope, opts.cwd) : opts.scope;
  const hs = harvestScope(scope, opts.cwd);
  const docs = docsForAudit(audit, opts.cwd, scope);
  const standard = opts.standard;
  const pack = standard !== undefined && !isCore(standard) ? loadPack(standard) : undefined;
  // Candidate findings only exist in pack mode, and a criterion's own `wcag` mapping decides
  // its subjects the same way `buildAdjudicationWorklist` lets it (its OWN subjects first).
  const candidates = new Map(
    pack && standard
      ? derivePackResults(audit, standard).map(
          (pc) => [pc.id, hs ? (pc.candidateFindings ?? []).filter((f) => hs.touches(f)) : (pc.candidateFindings ?? [])] as const,
        )
      : [],
  );
  const out = new Map<string, Evidence[]>();
  for (const id of criteriaIds) {
    if (out.has(id)) continue;
    const crit = pack ? getCriterion(pack, id) : undefined;
    const subjects = pack && standard ? subjectsForPackCriterion(standard, id, crit?.wcag ?? []) : subjectsForSc(id);
    const evidence = withCandidates(collapse(harvestSubjects(subjects, docs), limits).evidence, candidates.get(id) ?? [], limits.maxClasses);
    out.set(id, evidence);
  }
  return out;
}

/** THE CRITERIA THIS RUN COULD NOT POSSIBLY HAVE DECIDED — because nothing was rendered.
 *
 *  `applyAdjudication` already refuses a `needs-rendered-dom` verdict whose own evidence sits
 *  in a page capture: that is a deferral to a tier which has already run. This is the mirror,
 *  and it was the more expensive failure of the two. Measured on the 2026-08-20 RGAA cascade —
 *  three passes, 311 turns, $24.90 — seven criteria came back `needs-rendered-dom` and every
 *  one of them was RIGHT: the workflow audited sources only, and no page was ever snapshotted.
 *  Nothing in the run said so, so the bill bought the news that a step nobody had run had not
 *  run.
 *
 *  `scope.pagesAudited` is the evidence, and `undefined` is read as UNKNOWN rather than as
 *  none: an audit written before that field existed knows nothing either way, and a warning
 *  that fires on "unknown" is a warning people learn to scroll past. So the answer is empty
 *  unless we can say positively that no page's real DOM was read.
 *
 *  Advisory by construction — it returns a list, it does not refuse anything. A source-only
 *  audit is a legitimate thing to want, and a worklist is not where a project's scope gets
 *  decided; `check --require-rendered` is the opt-in that fails. */
export function unrenderedResidual(audit: AuditResult, items: AdjudicationItem[]): string[] {
  const audited = audit.scope.pagesAudited;
  const readSomePage = audited === undefined ? (audit.scope.pages ?? []).length > 0 : audited.length > 0;
  if (readSomePage) return [];
  return items.filter((it) => it.automatability === "needs-rendering" || it.needsRenderedEvidence === true).map((it) => it.criteriaId);
}

/** Read a citation whichever way it was written.
 *
 *  The contract asks for `{file, line, …}`, and a real run wrote `"src/Foo.tsx:15"` instead —
 *  63 verdicts refused for a shape, not for a claim. It is an unambiguous form and the
 *  worklist itself is full of it (`alsoAt` is exactly `file:line`), so an adjudicator
 *  reaching for it is being consistent, not careless.
 *
 *  Nothing about the gate moves: membership and grounding run on the result either way. A
 *  string simply carries no snippet, so grounding falls back to its selector/line checks —
 *  weaker evidence, and the reason the object form stays what the contract asks for. */
export function readCitation(c: Evidence | string): Evidence | null {
  if (typeof c !== "string") return c;
  const at = c.lastIndexOf(":");
  if (at <= 0) return null;
  const line = Number.parseInt(c.slice(at + 1), 10);
  if (!Number.isFinite(line)) return null;
  return { file: c.slice(0, at), line, selector: "", snippet: "" };
}

/** The files this audit actually read. Computed from the audit's own scope inputs, so it is
 *  the same set the harvest walked — `discover` only globs, it does not parse, so this costs
 *  little and is memoised per fold. */
function auditFiles(audit: AuditResult, cwd?: string): Set<string> {
  const inputs = audit.scope.inputs.filter((i) => i !== "-" && i !== "<stdin>");
  if (!inputs.length) return new Set();
  try {
    void cwd; // `discover` returns the same repo-relative paths the harvest anchors use
    return new Set(discover(inputs, {}).files);
  } catch {
    return new Set();
  }
}

/** Snapshot paths identify committed evidence, not the runner checkout that happened to hold
 * it. Keep ordinary source paths strict while comparing any snapshot through its published
 * `.ultra11y/pages/<id>/…` suffix. */
function canonicalEvidenceFile(file: string): string {
  const posix = file.replace(/\\/g, "/");
  const marker = `${PAGES_DIR}/`;
  const at = posix.lastIndexOf(marker);
  if (at >= 0) return posix.slice(at);
  // The worklist is written with paths relative to the directory it was produced from (see
  // `writeAdjudication`), the audit keeps whatever it was given — so the same file is spelled
  // both ways, and must compare equal.
  return /^https?:\/\//i.test(posix) ? posix : resolve(posix).replace(/\\/g, "/");
}

/** A path as the worklist prints it: relative to the current directory when it lies inside it.
 *  Measured on 7 small pages: a 1.9 MB ADJUDICATE.todo.json, most of it the same absolute
 *  `/private/tmp/…/.ultra11y/pages/<id>/dom.html` repeated in every `alsoAt`. */
function worklistPath(file: string): string {
  if (!isAbsolute(file)) return file;
  const rel = relative(process.cwd(), file);
  return rel && !rel.startsWith("..") && !isAbsolute(rel) ? rel.replace(/\\/g, "/") : file;
}

function relativizeItem(it: AdjudicationItem): AdjudicationItem {
  const at = (a: string): string => {
    const i = a.lastIndexOf(":");
    return i > 0 ? `${worklistPath(a.slice(0, i))}${a.slice(i)}` : a;
  };
  return {
    ...it,
    evidence: it.evidence.map((e) => ({ ...e, file: worklistPath(e.file), ...(e.alsoAt ? { alsoAt: e.alsoAt.map(at) } : {}) })),
    ...(it.signals ? { signals: it.signals.map((s) => ({ ...s, file: worklistPath(s.file) })) } : {}),
  };
}

/** A directory input scopes its supporting files too. The parser may select only markup, but
 * an adjudicator is explicitly told to open linked CSS/JS to answer judgment criteria. Such a
 * citation remains bounded to the audited directory and is still content-grounded. */
function withinAuditInput(file: string, audit: AuditResult, cwd?: string): boolean {
  const target = resolve(cwd ?? process.cwd(), file);
  for (const input of audit.scope.inputs) {
    if (input === "-" || input === "<stdin>") continue;
    const root = resolve(cwd ?? process.cwd(), input);
    try {
      if (statSync(root).isDirectory()) {
        const rel = relative(root, target);
        if (rel === "" || (rel !== ".." && !rel.startsWith("../") && !isAbsolute(rel))) return true;
      } else if (root === target) return true;
    } catch {
      // A glob or vanished input is covered by the discovered-file set when possible.
    }
  }
  return false;
}

/** Does this citation name evidence the criterion actually carries?
 *
 *  Same file, and within the drift `groundFinding` already tolerates. Exact line equality was
 *  too literal to be useful: the harvest anchors a <table> at line 19, the agent cites the
 *  <caption> at line 20 — which is the very thing RGAA 5.4 asks about, inside the element it
 *  was shown — and the gate called it fabricated. Measured on a real run, that class of
 *  refusal cost more criteria than every other cause combined.
 *
 *  What the check still catches is what it was written for: a citation pointing at a file the
 *  criterion was never given. And it is only half the gate — `groundFinding` still has to find
 *  the cited content in the real source, so a plausible-looking file:line in the right
 *  neighbourhood proves nothing on its own. */
/** Why a citation was held to the literal check, and what to cite instead.
 *
 *  Appended to a `cited snippet not found` refusal when the citation missed THIS criterion's
 *  harvest. Without it the message names a symptom — a transcription that did not match — and
 *  hides the cause, which is that the citation left the evidence the criterion was shown. The
 *  two are fixed differently: one asks the adjudicator to copy more carefully, the other asks
 *  it to cite something else entirely. */
export function offHarvestHint(criteriaId: string, evidence: Evidence[]): string {
  const anchors = [...new Set(evidence.map((e) => e.selector?.trim() || `${e.file}:${e.line}`).filter(Boolean))];
  const shown = anchors.slice(0, 4).join(", ");
  const rest = anchors.length > 4 ? `, +${anchors.length - 4}` : "";
  return anchors.length
    ? ` — this anchor is not among the evidence harvested for ${criteriaId}, so the snippet was verified literally rather than vouched for by the harvest. Cite one of: ${shown}${rest}.`
    : ` — ${criteriaId} was harvested no evidence, so nothing can vouch for a transcription here. If the criterion has no subject in scope, the verdict is NA with a justification and no citation to ground.`;
}

/** The tag a citation or an anchor is about, from its snippet first and its selector second.
 *  Lowercased — HTML tag names are case-insensitive. Undefined when neither says. */
function tagOf(x: { snippet?: string; selector?: string }): string | undefined {
  const fromSnippet = /<\s*([a-zA-Z][\w-]*)/.exec(x.snippet ?? "");
  if (fromSnippet) return fromSnippet[1]!.toLowerCase();
  const fromSelector = /^\s*([a-zA-Z][\w-]*)/.exec(x.selector ?? "");
  return fromSelector ? fromSelector[1]!.toLowerCase() : undefined;
}

/** The distinctive words of a markup fragment: attribute VALUES and text, minus the noise.
 *
 *  Values and text, never attribute names — every `<a>` has an `href`, so names carry no
 *  identity. Short tokens go too: `""`, `en`, `0` are shared by half a document. */
function contentTokens(markup: string): Set<string> {
  const out = new Set<string>();
  const withoutTags = markup.replace(/<[^>]*>/g, " ");
  for (const m of markup.matchAll(/=\s*"([^"]*)"|=\s*'([^']*)'/g)) {
    for (const w of (m[1] ?? m[2] ?? "").split(/[\s/_-]+/)) if (w.length >= 3) out.add(w.toLowerCase());
  }
  for (const w of withoutTags.split(/[\s/_-]+/)) if (w.length >= 3) out.add(w.toLowerCase());
  return out;
}

/** Is the citation RECOGNISABLY the element the harvest recorded at that anchor?
 *
 *  This is what survives when byte-exact snippet matching is given up, and it has to do two
 *  jobs at once. An adjudicator that retypes an element — attributes reordered, `class` left
 *  off — named the right thing and must not be refused. An adjudicator that writes down a
 *  DIFFERENT element at the same anchor (another link, another href, another label) has not
 *  read what it claims to have read, and must be.
 *
 *  So: same tag, and at least one distinctive word in common — an attribute value or a word of
 *  the text. `<img alt="" src="/assets/help.svg">` against
 *  `<img src="/assets/help.svg" alt="" class="fr-responsive-img">` shares `assets` and
 *  `help.svg`; `<a href="/invented">Nowhere</a>` against `<a href="/pricing">Read more</a>`
 *  shares nothing at all.
 *
 *  Silence is not contradiction: a citation with no snippet, or an anchor whose markup carries
 *  no distinctive word (`<br>`), is judged on the tag alone. Membership and the anchor's own
 *  grounding still stand behind every one of them. */
function recognisablySame(cite: { snippet?: string; selector?: string }, anchor: { snippet?: string; selector?: string }): boolean {
  const ta = tagOf(cite);
  const tb = tagOf(anchor);
  if (ta !== undefined && tb !== undefined && ta !== tb) return false;
  if (!cite.snippet || !anchor.snippet) return true;
  const want = contentTokens(anchor.snippet);
  if (!want.size) return true;
  const got = contentTokens(cite.snippet);
  if (!got.size) return true;
  for (const w of got) if (want.has(w)) return true;
  return false;
}

/** How much of the anchor's distinctive content the citation repeats. 0 = nothing in common. */
function overlap(cite: { snippet?: string }, anchor: { snippet?: string }): number {
  if (!cite.snippet || !anchor.snippet) return 0;
  const want = contentTokens(anchor.snippet);
  if (!want.size) return 0;
  let n = 0;
  for (const w of contentTokens(cite.snippet)) if (want.has(w)) n++;
  return n;
}

/** The harvested anchor a citation resolves to, or undefined.
 *
 *  Two shapes, because a class carries two kinds of anchor. The REPRESENTATIVE has a snippet
 *  the engine read out of the file itself; a SIBLING in `alsoAt` is a bare `file:line` — the
 *  same content class at another occurrence, with no snippet recorded. Which one matched
 *  decides what can be grounded, so the caller is told.
 *
 *  CONTENT BREAKS THE TIE, because the line often cannot. A page snapshot is
 *  `documentElement.outerHTML`: one line, the whole document. Every anchor harvested from it
 *  therefore sits at line 2, so "the anchor at the cited line" names dozens of elements at
 *  once and taking the first is a coin toss — measured on a real run, that is how a citation
 *  of an `<img>` came to be checked against an `<svg>` and refused for describing the wrong
 *  element. So among the anchors the line admits, the one the citation actually describes
 *  wins; ties and empty overlaps keep document order, which is what a single-anchor file
 *  always did. */
function anchorFor(
  evidence: Evidence[],
  c: { file: string; line: number; selector?: string; snippet?: string },
  drift: number,
): { at: Evidence; representative: boolean } | undefined {
  const citedFile = canonicalEvidenceFile(c.file);
  const reps = evidence.filter((e) => canonicalEvidenceFile(e.file) === citedFile && Math.abs(e.line - c.line) <= drift);
  const best = (cands: Evidence[]): Evidence | undefined => {
    let top: Evidence | undefined;
    let score = -1;
    for (const e of cands) {
      // A candidate finding carries its measurement in `note` (its snippet is often empty), and an
      // adjudicator naturally copies that note; let it win over a co-located element anchor.
      const n = overlap(c, e) + overlap(c, { snippet: e.note });
      if (n > score) {
        score = n;
        top = e;
      }
    }
    return top;
  };
  const rep = best(reps);
  if (rep) return { at: rep, representative: true };
  // Browser probes are first attached to a compact snapshot anchor (often line 1), while the
  // persisted DOM may later be pretty-printed and cited at its real element line. On the same
  // canonical snapshot file, an exact selector or recognisable content can bridge that
  // serializer drift; ordinary source files keep the configured line bound.
  if (snapshotPageId(c.file) !== undefined) {
    const anywhere = evidence.filter((e) => {
      if (canonicalEvidenceFile(e.file) !== citedFile) return false;
      const selectorMatch = !!c.selector && !!e.selector && c.selector === e.selector;
      return selectorMatch || (overlap(c, e) > 0 && recognisablySame(c, e));
    });
    const moved = best(anywhere);
    if (moved) return { at: moved, representative: true };
  }
  const siblings = evidence.filter((e) => cites0(e.alsoAt ?? [], c, drift));
  const sib = best(siblings);
  return sib ? { at: sib, representative: false } : undefined;
}

function cites0(anchors: string[], c: { file: string; line: number }, drift: number): boolean {
  for (const a of anchors) {
    const at = a.lastIndexOf(":");
    if (at < 0) continue;
    if (canonicalEvidenceFile(a.slice(0, at)) !== canonicalEvidenceFile(c.file)) continue;
    const line = Number.parseInt(a.slice(at + 1), 10);
    if (Number.isFinite(line) && Math.abs(line - c.line) <= drift) return true;
  }
  return false;
}

/** The evidence-anchor stand-in the fold grants a citation: the harvested anchor of THIS
 *  criterion the citation resolves to, grounding the anchor's own snippet — the engine read
 *  it out of the file, so it is there by construction. A sibling from `alsoAt` carries no
 *  snippet (it is a bare `file:line`), so its stand-in is the cited place itself. Undefined
 *  fallback when the citation is off-harvest or claims a different KIND of element than the
 *  anchor holds — those keep the strict literal check (`onAnchor` says which, because only a
 *  genuinely off-harvest citation earns the off-harvest explanation).
 *
 *  SHARED WITH THE TRIAL on purpose: `verify --apply … --report` grounds a retained claim
 *  through the very same function, so a conformity the fold accepted is not refused one gate
 *  later for the retyping the fold already forgave. */
export function evidenceFallback(
  evidence: Evidence[],
  c: { file: string; line: number; selector?: string; snippet?: string },
  drift: number,
): { fallback?: { file: string; line: number; selector?: string; snippet?: string }; onAnchor: boolean } {
  const anchor = anchorFor(evidence, c, drift);
  if (!anchor || !recognisablySame(c, anchor.at)) return { onAnchor: anchor !== undefined };
  return {
    onAnchor: true,
    fallback: anchor.representative
      ? { file: anchor.at.file, line: anchor.at.line, selector: anchor.at.selector ?? c.selector, snippet: anchor.at.snippet }
      : { file: c.file, line: c.line, selector: anchor.at.selector ?? c.selector },
  };
}

export interface ApplyAdjudicationResult {
  ok: boolean;
  audit: AuditResult;
  issues: string[];
  applied: number;
  stillManual: number;
  /** Criteria whose verdict was REFUSED by the gate and therefore not applied. They stay
   *  « to assess », each carrying the refusal as its residual reason. Always 0 in strict mode,
   *  where a single refusal discards the whole fold. */
  rejected: number;
  /** The ids behind `rejected`, in file order — so a caller can name them without re-parsing
   *  `issues` (one criterion can raise several). */
  rejectedCriteria: string[];
  /** Open criteria the file does not mention at all — « hors de la liste ». NOT refusals: no
   *  verdict was offered, so none was refused. A lot (a partial worklist) leaves every other
   *  criterion here by construction, and counting those as `rejected` read as if the gate had
   *  turned down verdicts nobody wrote (11 ruled of 46 reported « 35 rejected »). They stay
   *  « to assess » and keep `ok` false — the fold is incomplete — but they are named apart.
   *  In strict mode they are also carried in `issues`, since a gap still voids the whole fold. */
  notInWorklist: string[];
  grounding: GroundingSummary;
  /** Anchors this fold charged as NC under several criteria (`duplicateCharges`), each naming
   *  the severities it got and the single one the rubric keeps. A WARNING: nothing was refused
   *  or rewritten. Absent when there is none. */
  duplicateCharges?: string[];
}

const NC_SEVERITY_DEFAULT: Severity = "majeur";
const MANUAL_REASONS = new Set(["needs-rendered-dom", "undecidable"]);

/** The verdicts an adjudication may carry, in the exact spelling the file must use. Exported
 *  because it is a CONTRACT, not an implementation detail: the worklist declares it in its own
 *  header and the rejection message names it, so whoever fills the file never has to read this
 *  source to learn what they are allowed to write. */
export const VERDICTS = ["C", "NC", "NA", "manual"] as const;
/** The reasons a still-`manual` verdict may cite — same contract, same reason to export it. */
export const MANUAL_REASON_VALUES = ["needs-rendered-dom", "undecidable"] as const;

/** Canonicalise a verdict written in any case ("na", "Nc", "MANUAL" → "NA", "NC", "manual").
 *
 *  Three of the four verdicts are upper-case and the fourth is not, which is exactly the kind
 *  of detail an agent filling the worklist gets wrong — and it used to cost the entire run,
 *  because `applyAdjudication` fail-closes on an unknown verdict. Case carries no meaning
 *  here: "na" can only ever mean NA. What stays rejected is a verdict outside the vocabulary,
 *  which is a real disagreement about the contract rather than a spelling accident. Returns
 *  undefined when there is no match. */
export function normalizeVerdict(v: unknown): Exclude<CriterionVerdict, null> | undefined {
  if (typeof v !== "string") return undefined;
  const k = v.trim().toLowerCase();
  return VERDICTS.find((x) => x.toLowerCase() === k);
}

/** The same tolerance for a `manual` verdict's reason. */
function normalizeManualReason(r: unknown): string | undefined {
  if (typeof r !== "string") return undefined;
  const k = r.trim().toLowerCase();
  return MANUAL_REASON_VALUES.find((x) => x === k);
}

/** Rewrite an adjudication's verdicts and manual reasons into their canonical spelling, in
 *  place. Anything unrecognised is left untouched, so the per-item validation below still
 *  reports it as the contract violation it is — this normalises spelling, it never invents a
 *  decision the file did not carry. */
export function canonicalizeAdjudication(adj: AdjudicationFile): AdjudicationFile {
  for (const it of adj.items) {
    if (it.verdict !== null) {
      const v = normalizeVerdict(it.verdict);
      if (v !== undefined) it.verdict = v;
    }
    if (it.reason !== null && it.reason !== undefined) {
      const r = normalizeManualReason(it.reason);
      if (r !== undefined) it.reason = r;
    }
    // And the same tolerance for a PER-PAGE verdict (#197): "nc" folds as "NC". Read through
    // an `unknown` cast because this runs on the raw file, before the fold has validated the
    // shape of `pages` — canonicalising junk here would crash instead of refusing it.
    const pages = (it as { pages?: unknown }).pages;
    if (pages && typeof pages === "object" && !Array.isArray(pages)) {
      for (const pv of Object.values(pages as Record<string, PageVerdict>)) {
        if (!pv || typeof pv !== "object") continue;
        const v = normalizeVerdict(pv.verdict);
        if (v === "C" || v === "NC" || v === "NA") pv.verdict = v;
      }
    }
  }
  return adj;
}

/** Does an NC finding's `normativeRef` resolve against the ACTIVE standard?
 *
 *  Core: a real success-criterion id (reuses `hasSC`).
 *
 *  Pack: the criterion the ref names must be `itemCriterionId` ITSELF — either cited bare
 *  ("11.2") or as one of its own tests ("11.2.1").
 *
 *  That last constraint is load-bearing, not pedantry. A pack test id has the same `N.N.N`
 *  shape as a WCAG success criterion, so a laxer check accepted the WCAG id an agent would
 *  naturally reach for and silently read it as an unrelated pack test: citing "1.4.3"
 *  (Contrast Minimum) resolved as RGAA test 1.4.3, which is about CAPTCHA images. Binding the
 *  citation to the item's own criterion removes the collision entirely.
 *
 *  Fail-closed: an absent/blank/unresolvable ref fails the whole adjudication (mirrors
 *  verify.ts). */
function normativeRefResolves(ref: string | undefined, standard: StandardId, itemCriterionId?: string): boolean {
  const r = (ref ?? "").trim();
  if (!r) return false;
  if (isCore(standard)) return hasSC(r);
  const pack = loadPack(standard);
  // Which criterion does the ref name? Either the criterion itself, or "<criterion>.<test>".
  let critId = hasId(pack, r) ? r : undefined;
  let testKey: string | undefined;
  if (critId === undefined) {
    const dot = r.lastIndexOf(".");
    if (dot <= 0) return false;
    const head = r.slice(0, dot);
    if (!hasId(pack, head)) return false;
    critId = head;
    testKey = r.slice(dot + 1);
  }
  const crit = getCriterion(pack, critId);
  if (!crit) return false;
  if (testKey !== undefined && !(crit.tests && Object.hasOwn(crit.tests, testKey))) return false;
  // The citation must belong to the criterion being adjudicated.
  return itemCriterionId === undefined || critId === itemCriterionId;
}

/** Fold an adjudication file back into the audit. Returns a NEW AuditResult with the decided
 *  statuses, agent findings, recomputed conformancePct, a shrunk residual set, and the
 *  `adjudicated` marker.
 *
 *  FAIL-CLOSED PER VERDICT, which is not the same thing as fail-closed per FILE. Every check
 *  below is unchanged and no refused verdict is ever applied — but a refusal now costs its own
 *  criterion and nothing else. The all-or-nothing fold was measured to be worse than useless:
 *  a CI run that filled 95 of 96 verdicts correctly had all 96 discarded, so the audit paid a
 *  full adjudication and published « to assess » across the board. Since the point of the gate
 *  is to keep an unproven verdict out of the report — not to punish the ones that proved
 *  themselves — a refused criterion simply stays « to assess », carrying the refusal as its
 *  residual reason so the next run knows what to fix.
 *
 *  `strict: true` restores the old file-level behaviour for a caller that genuinely wants
 *  all-or-nothing (a conformance deliverable signed off in one pass). */
export function applyAdjudication(
  audit: AuditResult,
  adj: AdjudicationFile,
  opts: {
    cwd?: string;
    strict?: boolean;
    /** Criteria the caller KNOWS this adjudication does not cover, each with the reason to
     *  record. A ledger replay supplies them (« stale », « never adjudicated ») so an absence
     *  it fully expected is not reported as a coverage violation — while the criterion still
     *  stays to assess, carrying that reason instead of a blank cell. */
    residualReasons?: Record<string, string>;
  } = {},
): ApplyAdjudicationResult {
  const issues: string[] = [];
  const expected = opts.residualReasons ?? {};
  // Per-criterion attribution. The gate used to collect one flat list, which is why it could
  // only ever reject the whole file: an issue did not know which verdict it condemned.
  const itemIssues = new Map<string, string[]>();
  // Criteria that will NOT fold and must keep `manual` with a reason — the refused ones plus
  // the ones the caller declared uncovered.
  const notFolded = new Set<string>();
  const blame = (criteriaId: string, issue: string) => {
    issues.push(issue);
    notFolded.add(criteriaId);
    const list = itemIssues.get(criteriaId);
    if (list) list.push(issue);
    else itemIssues.set(criteriaId, [issue]);
  };
  /** An open criterion this adjudication deliberately does not carry. Not a gate violation. */
  const uncovered = (criteriaId: string) => notFolded.add(criteriaId);
  /** An open criterion the file never mentions and the caller did not declare. Not a refusal
   *  either — nothing was offered — so it is kept out of `itemIssues` (what `rejected` counts)
   *  and out of the partial fold's `issues`, and reported apart as `notInWorklist`. */
  const gapIssues = new Map<string, string>();
  const gap = (criteriaId: string) => {
    notFolded.add(criteriaId);
    gapIssues.set(criteriaId, `criterion ${criteriaId}: missing from the adjudication (coverage gap)`);
  };
  // Spelling first, decisions second: "na" is NA, and rejecting the run over the case of a
  // verdict taught the caller nothing about accessibility. Everything below stays fail-closed.
  canonicalizeAdjudication(adj);
  const itemCounts = new Map<string, number>();
  for (const item of adj.items) itemCounts.set(item.criteriaId, (itemCounts.get(item.criteriaId) ?? 0) + 1);
  for (const [criteriaId, count] of itemCounts) {
    if (count > 1)
      blame(criteriaId, `criterion ${criteriaId}: duplicate criterion id appears ${count} times in the adjudication — no implicit winner is accepted`);
  }
  const byId = new Map(adj.items.map((it) => [it.criteriaId, it]));

  // Coverage must use the exact same definition of "open" as the producer. Re-deriving only
  // the run-level manual rows here made a strict page worklist impossible to fold: criteria
  // reopened to close manual page cells were accepted by the model, then rejected as surplus.
  const packMode = !isCore(adj.standard);
  const open = new Set<string>();
  // A SCOPED worklist (a pull request's review) offered only the criteria its scope reaches, so
  // that is the set it is complete against: the others were never in it, stay to assess as they
  // were, and are neither a coverage gap nor a verdict this file may carry.
  const scoped = readAdjudicationScope(adj.scope);
  const scopedIds =
    scoped && !packMode
      ? new Set(buildAdjudicationWorklist(audit, { ...scoped, standard: adj.standard, cwd: opts.cwd }).map((it) => it.criteriaId))
      : undefined;
  if (packMode) {
    for (const item of buildAdjudicationWorklist(audit, { ...scoped, standard: adj.standard, cwd: opts.cwd })) {
      open.add(item.criteriaId);
      if (byId.has(item.criteriaId)) continue;
      if (Object.hasOwn(expected, item.criteriaId)) uncovered(item.criteriaId);
      else gap(item.criteriaId);
    }
  } else {
    for (const r of audit.residualRisks) {
      if (scopedIds && !scopedIds.has(r.criteriaId)) continue;
      open.add(r.criteriaId);
      if (byId.has(r.criteriaId)) continue;
      if (Object.hasOwn(expected, r.criteriaId)) uncovered(r.criteriaId);
      else gap(r.criteriaId);
    }
  }

  // …and the other direction. The coverage check above only proves every open criterion was
  // ruled on; it says nothing about a SURPLUS item. That mattered: the fold resolved a
  // criterion by id against the whole audit, so an extra `{criteriaId: "3.1.1", verdict:
  // "C"}` overwrote a non-conformity the deterministic engine had decided — no finding, no
  // citation, no normativeRef. Adjudication may only ever decide what the engine left open.
  for (const it of adj.items) {
    if (!open.has(it.criteriaId)) {
      blame(
        it.criteriaId,
        `criterion ${it.criteriaId}: not open for adjudication — already decided (by the engine or a previous fold), or not part of ${adj.standard}`,
      );
    }
  }

  // Per-item fail-closed validation. Grounding inputs are collected PER ITEM (not into one
  // flat list) for the same reason as `blame`: a failed citation has to condemn its own
  // criterion and no other.
  type Ground = { file: string; line: number; selector?: string; snippet?: string };
  const groundInputs = new Map<string, { subject: string; g: Ground; fallback?: Ground; offHarvest?: string }[]>();
  // Memoised: only a citation that missed its criterion's own anchors ever asks for it.
  let scopeCache: Set<string> | undefined;
  const { citationDrift } = adjudicationLimits(opts.cwd);
  const scopeFiles = (): Set<string> => (scopeCache ??= auditFiles(audit, opts.cwd));
  const inAuditScope = (file: string): boolean =>
    scopeFiles().has(file) || scopeFiles().has(canonicalEvidenceFile(file)) || withinAuditInput(file, audit, opts.cwd);
  // Which pack criteria the ENGINE already ruled non-conformant, indexed by the exact anchor
  // it ruled them on. Memoised: only an NC on a criterion that HAS a mechanical neighbour ever
  // asks for it, which is a minority of a worklist. `agent:` findings are excluded on purpose
  // — this asks what the deterministic engine established, not what a previous pass claimed.
  let engineNcCache: Map<string, Set<string>> | undefined;
  const engineNcAt = (key: string): ReadonlySet<string> => {
    if (!engineNcCache) {
      engineNcCache = new Map();
      if (!isCore(adj.standard)) {
        for (const pc of derivePackResults(audit, adj.standard)) {
          if (pc.status !== "NC") continue;
          for (const f of pc.findings) {
            if (f.advisory || f.ruleId.startsWith("agent:")) continue;
            const k = anchorKey(f.file, f.line, f.selectorHint);
            (engineNcCache.get(k) ?? engineNcCache.set(k, new Set()).get(k)!).add(pc.id);
          }
        }
      }
    }
    return engineNcCache.get(key) ?? EMPTY_IDS;
  };
  const toGround = (
    criteriaId: string,
    /** The refusal's prefix, as the gates use it: `criterion <id>` or `criterion <id>, page <id>`. */
    subject: string,
    g: { file: string; line: number; selector?: string; snippet?: string },
    fallback?: { file: string; line: number; selector?: string; snippet?: string },
    offHarvest?: string,
  ) => {
    const entry = { subject, g, ...(fallback ? { fallback } : {}), ...(offHarvest ? { offHarvest } : {}) };
    const list = groundInputs.get(criteriaId);
    if (list) list.push(entry);
    else groundInputs.set(criteriaId, [entry]);
  };
  // THE GATES, EXTRACTED (#197) so the run-level loops AND the per-page loops of a `pages` map
  // run the very same checks. Both helpers close over this fold's context (toGround,
  // citationDrift, inAuditScope, blame, adj.standard, engineNcAt) and take the criterion id plus
  // a MESSAGE SUBJECT: the run-level calls pass `criterion ${id}` and keep their exact historical
  // text; a per-page call passes `criterion ${id}, page ${pageId}`, so the same refusal names the
  // page it condemns. Behaviour is unchanged on every pre-existing path — this is a move, not a
  // rewrite.
  //
  // GATE ONE CITED ANCHOR: membership in the item's own evidence, then grounding.
  const gateCitation = (criteriaId: string, subject: string, evidence: Evidence[], c: Evidence): void => {
    // Each citation must name evidence THIS item carried. Grounding alone would only
    // prove the anchor exists somewhere in the tree; the pairing proves the agent ruled
    // on what it was actually given.
    // The anchor set is every occurrence of a class this criterion carries — the
    // representative AND its siblings — not the representatives alone.
    //
    // The check proves "you ruled on what you were given". Matching only representatives
    // proved something narrower and wrong: a class holds one anchor per rendered page, an
    // agent with file access naturally cites the occurrence it opened, and the gate then
    // called a real, grounded `file:line` fabricated. Measured on a real run, that is
    // exactly how RGAA 5.8, 9.2 and 11.1 were refused. Membership was the defect;
    // grounding — which proves the citation resolves against real source — is unchanged
    // and still runs on every one of them.
    const anchors = evidence.flatMap((e) => [`${e.file}:${e.line}`, ...(e.alsoAt ?? [])]);
    // Two ways to belong, and the second one is what a good adjudicator does.
    //
    // The harvest anchors a rendered page (`.ultra11y/pages/<id>/dom.html`) because that
    // is what proves the browser's output — but the place a reader goes to FIX it is the
    // component that produced it, and that is what the agent naturally cites. Measured
    // on a real run: 15 of the 16 citations still refused after the drift tolerance were
    // in files this audit had read, pointing at the source behind the evidence. Refusing
    // them called correct work fabricated.
    //
    // So a citation also belongs when it lands in a file the audit read. That is a real
    // bound — a file outside the audited scope is still refused — and it is not the last
    // one: `groundFinding` below still has to find the cited content at that file:line in
    // the real source, which is what "not fabricated" actually means.
    if (!cites0(anchors, c, citationDrift) && !inAuditScope(c.file)) {
      blame(criteriaId, `${subject}: citation ${c.file}:${c.line} is not among this criterion's harvested evidence (fabricated?)`);
    }
    // GROUND THE ANCHOR, NOT THE TRANSCRIPTION.
    //
    // Once a citation lands on evidence this criterion was shown, the harvested anchor is
    // the ground truth: the engine read it out of the file, so it is there by
    // construction. Re-checking the agent's RETYPING of it against the file tests
    // spelling, not evidence — and it fails constantly, because an adjudicator writes the
    // element out from the brief rather than copying the `snippet` field byte for byte.
    //
    // Measured on a real run: 81 criteria adjudicated, 78 of 82 citations landing exactly
    // on a harvested anchor, and 54 verdicts refused — every one of them for
    // `cited snippet not found`. A rendered snapshot serializes the document on ONE line,
    // so its anchors all sit at line 2 and the grounding window is the whole page: what
    // failed was never the location, only the transcription of it.
    //
    // A sibling from `alsoAt` carries no snippet (it is a bare `file:line`), so there is
    // nothing authoritative to ground — the selector probe runs against the real file
    // instead, which is the same check a citation with no snippet has always had.
    //
    // Anything OUTSIDE the harvest keeps the strict check below, unchanged. That is where
    // a fabricated location would hide, and this must not become a way to launder one.
    // THE CITATION FIRST, THE ANCHOR ONLY AS A FALLBACK — and the order is the whole
    // point.
    //
    // Whatever the agent wrote is checked against the real file, exactly as before. That
    // is the strongest proof there is, and it covers the case the drift window exists
    // for: RGAA 5.2 asks about a table's summary, the harvest anchors the `<table>`, and
    // the honest citation is the `<caption>` a line below. Grounding the anchor INSTEAD
    // refused precisely that — measured on a real run, 5.2, 5.4, 5.5, 11.6, 11.7 and
    // 11.9 all died on it, each a correct citation of a neighbour.
    //
    // Only when the citation does not ground — which is what a RETYPING looks like, and
    // on a one-line snapshot that is most of them — does the harvested anchor stand in.
    // It is authoritative there: the engine read it out of the file itself. And only
    // then does recognisability have anything to say, because only then is the anchor
    // being used to vouch for something the file did not confirm on its own.
    const cite = { file: c.file, line: c.line, selector: c.selector, snippet: c.snippet };
    const { fallback, onAnchor } = evidenceFallback(evidence, c, citationDrift);
    if (fallback) {
      toGround(criteriaId, subject, cite, fallback);
    } else {
      // WHY THE STRICT PATH APPLIED, said at the point it applies.
      //
      // The citation belongs (it is in a file this audit read) but it is not on an anchor
      // THIS criterion was shown, so the paragraph above cannot let the harvest vouch for
      // the transcription — and the refusal that follows says only `cited snippet not
      // found`, which reads as « you mistyped » when the actionable fact is « you cited
      // outside this criterion's evidence, so your retyping was verified literally ».
      //
      // Measured: that message sent a reader diagnosing RGAA 12.5 to the wrong conclusion
      // — a fold bug — with this source open. The risk is not the lost criterion, it is
      // the « fix » that would follow: relaxing the strict path is exactly the hole the
      // two bounds above exist to close. So the cause travels with the refusal.
      //
      // It bites hardest where the criterion's subject is an ABSENCE. 12.1 and 12.5 are
      // the repeat offenders the adjudicator prompt already names: asked to prove there is
      // no search engine, a model cites the search form it is arguing about — which is, by
      // definition, not among the anchors harvested for a criterion about navigation.
      // ONLY when the citation is genuinely off-harvest. Landing on an anchor and then
      // claiming a different KIND of element (an <img> cited as a <video>) also reaches
      // this branch, and telling that reader « not among the harvested evidence » would
      // be false: the anchor is right there, it is the element that is wrong. That case
      // keeps the bare refusal, which already says the honest thing — this markup is not
      // in the file.
      toGround(criteriaId, subject, cite, undefined, onAnchor ? undefined : offHarvestHint(criteriaId, evidence));
    }
  };
  // GATE ONE NC FINDING: file required, normativeRef must resolve against the item's own
  // criterion, the presupposition/double-charge check, and grounding.
  const gateFinding = (criteriaId: string, subject: string, evidence: Evidence[], f: AgentFinding): void => {
    // AN NC NOBODY CAN OPEN IS NOT A FINDING. Checked before the normativeRef, because a
    // finding with no file cannot be grounded at all — there is nothing to go and read.
    // Measured once: a model returned an NC with no `file`, the fold minted it anyway, and
    // it reached `repoRelative`, which crashed on `undefined.split` and took every
    // rendering after it (the report, the HTML) down with it.
    if (typeof f.file !== "string" || !f.file.trim()) {
      blame(
        criteriaId,
        `${subject}: an NC finding must name the file it was observed in — nobody can act on a non-conformity with no location. An absence is still observed somewhere: cite the element and the page you observed it on, with the file, line and snippet copied from this criterion's own evidence. If the subject exists nowhere in scope, the verdict is NA with a justification, not NC.`,
      );
      return;
    }
    // FAIL-CLOSED: every NC finding must cite a precise, resolvable test of the active
    // standard. A good practice with no normative test is a recommendation, not an NC.
    if (!f.normativeRef?.trim()) {
      blame(criteriaId, `${subject}: an NC finding requires a normativeRef citing the failed test of the active standard`);
    } else if (!normativeRefResolves(f.normativeRef, adj.standard, isCore(adj.standard) ? undefined : criteriaId)) {
      blame(
        criteriaId,
        isCore(adj.standard)
          ? `${subject}: normativeRef "${f.normativeRef}" does not resolve to a test of ${adj.standard} (fabricated?)`
          : `${subject}: normativeRef "${f.normativeRef}" is not a test of ${adj.standard} ${criteriaId} — cite one of its own tests (e.g. "${criteriaId}.1"); a WCAG id looks alike but denotes an unrelated test`,
      );
    }
    // THE SAME DEFECT, CHARGED TWICE.
    //
    // A field with no label is RGAA 11.1's non-conformity, and the engine finds it with no
    // model in the loop. 11.2 asks whether the label is RELEVANT, and every one of its six
    // tests opens on a label that exists — so on that field it has no subject, and « no
    // label here » filed under 11.2 is the neighbour's finding wearing the wrong number.
    // The gate above cannot see it: 11.2.1 really is a test of 11.2, and the citation
    // really does ground.
    //
    // Narrow on purpose, and this is the one check here that could refuse a true finding.
    // It fires only when all three hold: the criterion under verdict PRESUPPOSES a
    // mechanical neighbour's subject (`presupposedCriterion`), the engine has already ruled
    // that neighbour non-conformant, and the anchor is literally the same file, line and
    // selector.
    //
    // It read `siblingCriteria` before, and that was too wide by exactly the margin that
    // matters. The neighbourhood is a reading aid — up to three criteria, no claim that any
    // of them comes first — so 11.4 (« l'étiquette est-elle accolée à son champ ? ») counted
    // 11.5 (« les champs de même nature sont-ils regroupés ? ») as a question it
    // presupposes, and a radio group the engine ruled ungrouped became immune to 11.4 on
    // the same control. Two defects on one element are not one defect charged twice.
    // `presupposedCriterion` answers only where the pack singles ONE neighbour out and
    // stands down on a tie, which keeps 11.2/11.1 and 8.6/8.5 and drops the guesses.
    //
    // Refused per verdict like everything else: the criterion returns to « to assess »
    // carrying the reason, naming the neighbour, so the next pass can file it correctly.
    if (!isCore(adj.standard) && f.file?.trim()) {
      const presupposed = presupposedCriterion(loadPack(adj.standard), criteriaId);
      if (presupposed && engineNcAt(anchorKey(f.file, f.line, f.selector ?? "")).has(presupposed.id))
        blame(
          criteriaId,
          `${subject}: this anchor (${f.file}:${f.line}) is already the engine's non-conformity on ${adj.standard} ${presupposed.id} — « ${presupposed.title} ». ${criteriaId} asks the NEXT question about the same subject and presupposes it is there, so on this element it is not non-conformant: it has no subject. Report it on ${presupposed.id} (the engine already did), or rule ${criteriaId} on a different element.`,
        );
    }
    // A candidate browser rule is evidence too. Its human-readable measurement lives in
    // `note`, not in the DOM, and a model may copy that note into `snippet`. Once the
    // finding resolves to this criterion's harvested anchor, ground the authoritative
    // file/line/selector as the fallback instead of searching page markup for the probe's
    // prose. Off-harvest findings keep the strict literal path.
    const anchor = anchorFor(evidence, f, citationDrift);
    const cite = { file: f.file, line: f.line, selector: f.selector, snippet: f.snippet };
    if (anchor && recognisablySame(f, anchor.at)) {
      toGround(criteriaId, subject, cite, {
        file: anchor.at.file,
        line: anchor.at.line,
        selector: anchor.at.selector,
        snippet: anchor.at.snippet,
      });
    } else {
      if (!anchor && !inAuditScope(f.file))
        blame(criteriaId, `${subject}: finding ${f.file}:${f.line} is not among this criterion's harvested evidence (fabricated?)`);
      toGround(criteriaId, subject, cite, undefined, anchor ? undefined : offHarvestHint(criteriaId, evidence));
    }
  };
  // The audited page ids, for validating `pages` keys (#197). Memoised like `scopeCache`:
  // only an item carrying a `pages` map ever asks for it.
  let auditPageCache: Map<string, PageScope> | undefined;
  const auditPageScopes = (): Map<string, PageScope> => (auditPageCache ??= new Map(pagesOf(audit).map((p) => [p.id, p])));
  /** Did the engine's own per-page census (`scope.pageSubjects`, read from the page's capture)
   *  find none of this criterion's subjects on that page? The same test the page grid uses to
   *  close a criterion for absence on one page (src/pages.ts adjudicationOnPage): only
   *  existence subjects conclude, and an audit without the census reads « unknown », never
   *  « nothing ». */
  const subjectAbsentOnPage = (criteriaId: string, pageId: string): boolean => {
    const seen = audit.scope.pageSubjects?.[pageId];
    if (!seen || !packMode) return false;
    const wcag = getCriterion(loadPack(adj.standard), criteriaId)?.wcag ?? [];
    return subjectsAbsent(subjectsForPackCriterion(adj.standard, criteriaId, wcag), new Set(seen));
  };
  for (const it of adj.items) {
    // A surplus verdict is already blamed above (« not open for adjudication ») and the fold
    // below records nothing for it. Gating it further would read `it.evidence` — which
    // `hydrateAdjudication` deliberately did not restore, the criterion being decided is WHY the
    // item is surplus — so the gate crashed on `undefined.length` instead of refusing. The blame
    // above IS the refusal; there is nothing left to validate.
    if (!open.has(it.criteriaId)) continue;
    // WHO RULED is part of the claim. Absent reads as the agent (every worklist is written so);
    // "human" must name its auditor — an anonymous human verdict is no more checkable than an
    // AI one, and would be published as an auditor's. Nothing else may be claimed here: the
    // engine and the scan decide by measuring, never through an adjudication file.
    const by = (it as { decidedBy?: unknown }).decidedBy;
    if (by !== undefined && by !== "agent" && by !== "human") {
      blame(it.criteriaId, `criterion ${it.criteriaId}: decidedBy must be "agent" or "human" (got ${JSON.stringify(by)})`);
    } else if (by === "human" && !auditorOf(it)) {
      blame(it.criteriaId, `criterion ${it.criteriaId}: a decidedBy "human" verdict must name its auditor — auditor: { name, organisation? }`);
    }
    const v = it.verdict;
    if (v === null) {
      blame(it.criteriaId, `criterion ${it.criteriaId}: unadjudicated (verdict is null)`);
    } else if (v === "C" || v === "NA") {
      if (!it.justification?.trim()) blame(it.criteriaId, `criterion ${it.criteriaId}: a ${v} verdict requires a justification`);
      if (v === "NA" && packMode && ALWAYS_APPLICABLE[adj.standard]?.has(it.criteriaId)) {
        blame(
          it.criteriaId,
          `criterion ${it.criteriaId}: applies to every page with content — « non applicable » is refused. Rule C or NC on the page's own evidence (its stylesheets, its markup, the measurements), or record "manual" (reason "undecidable") if nothing here lets you see it`,
        );
      }
      // A clearing verdict is gated exactly like an accusing one. Before this, the only
      // check was "the justification is a non-empty string", so `"x"` cleared a criterion —
      // and a model answering C to everything published a conformance nobody had assessed.
      const cites = (it.citations ?? []).map(readCitation).filter((c): c is Evidence => c !== null);
      // An INCOMPLETE reading may report a failure it saw; it may never clear what it never
      // looked at. Before class-based harvesting the evidence was a 30-anchor sample of a
      // population that ran to thousands, so a `C` was routinely a conformity claim over
      // elements nobody had been shown. Clearing is the direction that needs the whole set.
      if (v === "C" && it.evidenceComplete === false) {
        blame(
          it.criteriaId,
          `criterion ${it.criteriaId}: a C verdict needs the COMPLETE evidence set, and this criterion's harvest was capped at ${it.evidence.length} of ${it.population?.classes ?? "?"} content classes — record "manual", or "NC" if what you did see fails`,
        );
      }
      if (it.evidence.length === 0) {
        // Nothing was harvested for this criterion, so there is nothing the agent could have
        // read to clear it. `NA` is still accepted here (the honest "no element in scope is
        // concerned" — a single page has no set of pages to navigate, a form with no CAPTCHA has
        // none to label); `C` is not — it must stay `manual` and be ruled on against the
        // criterion's own tests, from a rendered capture or by hand. An accepted NA is not the
        // end of it: it cites nothing, so `verify` puts it on trial as an UNCITED claim
        // (buildConformityWorklist) unless the engine itself proved the subject absent.
        if (v === "C") {
          blame(
            it.criteriaId,
            `criterion ${it.criteriaId}: a C verdict needs evidence to cite, and none was harvested for this criterion — record "manual" (reason "undecidable"); "NA" only if the scope provably contains nothing the criterion is about — an uncited NA is put on trial by verify`,
          );
        }
      } else if (cites.length === 0 && (v === "C" || v === "NA")) {
        // Either clearing verdict must cite. A `C` says "everything here conforms" and a `NA`
        // says "none of this is what the criterion is about" — both rule on the harvested
        // evidence, and the contract the filler was given (adjudicationContract, echoed by the
        // brief) already requires citations[] whenever evidence was
        // presented: "to say which of those items fall outside the criterion's scope". The
        // fold used to enforce only the `C` half, so a bare NA cleared shown evidence without
        // naming it — an agent could wave what it had been shown out of scope with a sentence.
        //
        // The justification is what keeps an NA falsifiable, and it is still required above.
        blame(
          it.criteriaId,
          v === "C"
            ? `criterion ${it.criteriaId}: a C verdict must cite at least one of the ${it.evidence.length} evidence item(s) it was shown (citations: [{file, line, …}])`
            : `criterion ${it.criteriaId}: a NA verdict on a criterion with evidence must cite it`,
        );
      } else if (cites.length > 0) {
        for (const c of cites) gateCitation(it.criteriaId, `criterion ${it.criteriaId}`, it.evidence, c);
      }
    } else if (v === "NC") {
      if (!it.findings || it.findings.length === 0)
        blame(
          it.criteriaId,
          `criterion ${it.criteriaId}: an NC verdict requires at least one groundable finding — { file, line, message, snippet, normativeRef } pointing at a real anchor from this criterion's own evidence`,
        );
      for (const f of it.findings ?? []) gateFinding(it.criteriaId, `criterion ${it.criteriaId}`, it.evidence, f);
    } else if (v === "manual") {
      if (!it.reason || !MANUAL_REASONS.has(it.reason))
        blame(it.criteriaId, `criterion ${it.criteriaId}: a manual verdict requires reason ∈ {${MANUAL_REASON_VALUES.join(", ")}}`);
      // `needs-rendered-dom` IS A DEFERRAL TO THE RENDERED TIER, and it is unfounded once the
      // rendered page is on disk.
      //
      // The worklist already tells the adjudicator so, in both languages: « `needs-rendered-dom`
      // reste la bonne réponse pour un critère dont aucune capture ne porte le sujet, et pour
      // lui seul ». Nothing enforced it, so a pass could hand the criterion back to a tier that
      // has already run and the criterion stayed « à évaluer » forever. Measured on egapro:
      // RGAA 3.1 came back `needs-rendered-dom` on an audit carrying 37 captures, with its own
      // evidence anchored in `.ultra11y/pages/<id>/dom.html` — the very files it said it needed.
      //
      // Refused, so the criterion returns to the next pass carrying the refusal. `undecidable`
      // stays available and is the honest answer when the capture genuinely does not settle it
      // — what is refused is the deferral, not the difficulty.
      else if (it.reason === "needs-rendered-dom" && it.evidence.some((e) => snapshotPageId(e.file) !== undefined))
        blame(
          it.criteriaId,
          `criterion ${it.criteriaId}: "needs-rendered-dom", but this criterion's own evidence is anchored in a page capture — the rendered page is on disk under .ultra11y/pages/<id>/ (${captureFilesPresent(
            it.evidence.map((e) => e.file),
            opts.cwd,
          ).join(", ")}). Decide it from those files, or answer "undecidable" and say what the capture does not settle.`,
        );
    } else {
      // Name the vocabulary in the rejection. The caller is usually a model that has just
      // spent a whole worklist filling this file; "unknown verdict" alone told it nothing
      // about how to be right on the retry.
      blame(it.criteriaId, `criterion ${it.criteriaId}: unknown verdict "${String(v)}" — expected one of ${VERDICTS.join(" | ")}`);
    }
    // #197 — PER-PAGE OUTCOMES. A run-wide verdict is scope-wide: one NC whose finding sits on
    // the contact page left RGAA 11.13 « à évaluer » on every other page carrying the same kind
    // of subject, and `check --require-decided=pages` needed an `--allow-undecided` exemption
    // for it. A `pages` map lets ONE verdict settle each page on its own evidence. Every page
    // outcome passes the run-level gates (justification, citations, findings, normativeRef,
    // grounding) AND is scoped to its page: every file it cites must be that page's capture or a
    // source the page declares (`fileOnPage`). Read defensively — the file is untrusted JSON, so
    // junk is refused, never crashed on. FAIL-CLOSED: one refused page refuses the whole item.
    const rawPages = (it as { pages?: unknown }).pages;
    if (rawPages !== undefined && rawPages !== null) {
      if (!packMode) {
        blame(
          it.criteriaId,
          `criterion ${it.criteriaId}: per-page outcomes ("pages") are a pack-standard feature — its keys are audited page ids, and the WCAG core carries no page grid of its own`,
        );
      } else if (typeof rawPages !== "object" || Array.isArray(rawPages)) {
        blame(
          it.criteriaId,
          `criterion ${it.criteriaId}: "pages" must be an object keyed by audited page id (got ${Array.isArray(rawPages) ? "an array" : typeof rawPages})`,
        );
      } else if (v !== "C" && v !== "NC" && v !== "NA" && v !== "manual") {
        // A null or unknown run-wide verdict is already refused above: there is nothing to refine.
      } else {
        // #231 — A STILL-MANUAL CRITERION MAY SETTLE SOME OF ITS PAGES. The run-wide row stays
        // « à évaluer », as the verdict says, but a page the adjudicator could decide on its own
        // evidence no longer waits for the whole run: measured on a full audit, the 29 pages
        // carrying no image at all stayed « à évaluer » for RGAA 1.6 and 1.8 because the one
        // page with an image could not be settled. Every page gate below still applies; only a
        // page NC is refused under it (the consistency check), since a criterion failing on one
        // page is NC run-wide and an open row would understate that failure.
        const auditPages = auditPageScopes();
        const runFindings = v === "NC" ? (it.findings ?? []).filter((f) => typeof f?.file === "string") : [];
        const pageInScope = scopedPageFilter(scoped);
        for (const [pageId, rawPv] of Object.entries(rawPages as Record<string, unknown>)) {
          const subject = `criterion ${it.criteriaId}, page ${pageId}`;
          const page = auditPages.get(pageId);
          if (page && pageInScope && !pageInScope(pageId)) {
            blame(
              it.criteriaId,
              `${subject} is outside this adjudication's scope — its worklist was scoped to the pages the change reaches (or the ones --pages named)`,
            );
            continue;
          }
          if (!page || page.basis === "not-audited") {
            const known = [...auditPages.values()].filter((p) => p.basis !== "not-audited").map((p) => p.id);
            blame(
              it.criteriaId,
              `${subject} is not an audited page of this audit — "pages" keys are audited page ids${
                known.length
                  ? ` (known: ${known.slice(0, 8).join(", ")}${known.length > 8 ? `, +${known.length - 8} more` : ""})`
                  : " (none — this audit has no pages in scope)"
              }`,
            );
            continue;
          }
          if (typeof rawPv !== "object" || rawPv === null || Array.isArray(rawPv)) {
            blame(it.criteriaId, `${subject}: a page outcome is an object { verdict, justification, citations?, findings? }`);
            continue;
          }
          const pv = rawPv as { verdict?: unknown; justification?: unknown; citations?: unknown; findings?: unknown };
          // NO PER-PAGE "manual": a page the agent cannot decide is left OUT of the map.
          const pageV = normalizeVerdict(pv.verdict);
          if (pageV !== "C" && pageV !== "NC" && pageV !== "NA") {
            blame(
              it.criteriaId,
              `${subject}: a page verdict is C, NC or NA${pv.verdict === undefined ? "" : ` (got ${JSON.stringify(pv.verdict)})`} — an undecided page is left OUT of the map, where it keeps the run-wide verdict`,
            );
            continue;
          }
          if (pv.citations !== undefined && !Array.isArray(pv.citations)) {
            blame(it.criteriaId, `${subject}: "citations" must be an array`);
            continue;
          }
          if (pv.findings !== undefined && !Array.isArray(pv.findings)) {
            blame(it.criteriaId, `${subject}: "findings" must be an array`);
            continue;
          }
          // CONSISTENCY WITH THE RUN-WIDE VERDICT. The report row and the grid must tell one
          // story: a page cannot fail under a run-wide C or NA, a page cannot hold a subject
          // under a run-wide NA, and a page cannot be cleared where the run-wide NC's own
          // findings sit.
          if (pageV === "NC" && v !== "NC") {
            blame(it.criteriaId, `${subject}: a page NC under a run-wide ${v} contradicts it — a criterion that fails on one page is NC run-wide`);
            continue;
          }
          if (pageV === "C" && v === "NA") {
            blame(it.criteriaId, `${subject}: a page C under a run-wide NA contradicts it — the run-wide NA says no page carries the criterion's subject`);
            continue;
          }
          // #231 — A RUN-WIDE FINDING ANCHORED ON THIS PAGE BUT NOT SHOWN HERE. A run-wide NC
          // finding whose anchor sits in this page's DOM forbade any page C/NA, even where the
          // defect is not displayed: RGAA 11.11 on a journey's start state, where the form is
          // rendered but the error message the finding is about only appears on a later state.
          // The adjudicator may name such a finding in `notShownHere`; the page verdict is then
          // gated like any other — a justification, and citations of THIS page's own evidence —
          // so it rests on what this page shows, never on silence. The run-wide NC stands.
          // Fail-closed both ways: a clashing finding left unnamed still refuses the page, and an
          // entry naming no run-wide finding on this page is refused as junk.
          const rawNotShown = (pv as { notShownHere?: unknown }).notShownHere;
          if (rawNotShown !== undefined && (!Array.isArray(rawNotShown) || rawNotShown.some((x) => typeof x !== "string"))) {
            blame(it.criteriaId, `${subject}: "notShownHere" must be an array of "file:line" strings naming run-wide NC findings`);
            continue;
          }
          const notShown = new Set(pageNotShown(pv));
          if (notShown.size && pageV === "NC") {
            blame(it.criteriaId, `${subject}: "notShownHere" releases run-wide findings from a page C or NA — a page NC rests on its own findings`);
            continue;
          }
          if (pageV !== "NC") {
            const clashes = runFindings.filter((f) => fileOnPage(f.file, page));
            const clash = clashes.find((f) => !notShown.has(`${f.file}:${f.line}`));
            if (clash) {
              blame(
                it.criteriaId,
                `${subject}: a page ${pageV} contradicts the run-wide NC finding ${clash.file}:${clash.line}, which sits on this page — rule the page NC on that finding, leave it out of the map, or, when that defect is not shown on this page (a journey state where the error is not displayed), name it in notShownHere: ["${clash.file}:${clash.line}"] and cite this page's own evidence`,
              );
              continue;
            }
            const stray = [...notShown].find((k) => !clashes.some((f) => `${f.file}:${f.line}` === k));
            if (stray) {
              blame(
                it.criteriaId,
                `${subject}: notShownHere names ${stray}, which is not a run-wide NC finding sitting on this page — list only the verdict's own findings ("file:line", as written in "findings") anchored in this page's capture or sources`,
              );
              continue;
            }
          }
          if (pv.justification !== undefined && typeof pv.justification !== "string") {
            blame(it.criteriaId, `${subject}: "justification" must be a string`);
            continue;
          }
          const junk = ((pv.findings as unknown[] | undefined) ?? []).findIndex((f) => typeof f !== "object" || f === null || Array.isArray(f));
          if (junk >= 0) {
            blame(it.criteriaId, `${subject}: finding #${junk + 1} is not an object { file, line, message, snippet, normativeRef }`);
            continue;
          }
          const justification = pageJustification(pv.justification);
          const pageCites = ((pv.citations as unknown[] | undefined) ?? [])
            .map((c) => readCitation(c as Evidence | string))
            .filter((c): c is Evidence => c !== null);
          const pageFindings = ((pv.findings as unknown[] | undefined) ?? []).filter((f): f is AgentFinding => typeof f === "object" && f !== null);
          // THE PAGE'S EVIDENCE: the anchors of this criterion (representatives or `alsoAt`
          // siblings) that sit on this page. It decides what a page C/NA must cite.
          const onPage = (file: string): boolean => fileOnPage(canonicalEvidenceFile(file), page) || fileOnPage(file, page);
          const pageEvidence = it.evidence.filter(
            (e) => onPage(e.file) || (e.alsoAt ?? []).some((a) => a.lastIndexOf(":") > 0 && onPage(a.slice(0, a.lastIndexOf(":")))),
          );
          if (pageV === "C" || pageV === "NA") {
            if (!justification.trim()) blame(it.criteriaId, `${subject}: a ${pageV} verdict requires a justification`);
            if (pageV === "C" && it.evidenceComplete === false)
              blame(
                it.criteriaId,
                `${subject}: a C verdict needs the COMPLETE evidence set, and this criterion's harvest was capped at ${it.evidence.length} of ${it.population?.classes ?? "?"} content classes — leave the page out of the map, or rule "NC" if what you did see fails`,
              );
            if (pageV === "C" && pageEvidence.length === 0)
              blame(
                it.criteriaId,
                `${subject}: a C verdict needs this page's own evidence to cite, and none of this criterion's evidence was harvested from page ${pageId} — leave the page out of the map; "NA" only if the page provably contains nothing the criterion is about`,
              );
            if (pageV === "NA" && ALWAYS_APPLICABLE[adj.standard]?.has(it.criteriaId))
              blame(
                it.criteriaId,
                `${subject}: applies to every page with content — « non applicable » is refused. Rule C or NC on the page's own evidence, or leave the page out of the map`,
              );
            // #231 — A PAGE NA WITHOUT THE SUBJECT IS STILL GROUNDED. Such a page carries none of
            // the criterion's evidence by construction, so it has nothing harvested to cite; what
            // it can show is WHERE the absence was observed — the page's own capture, at the
            // element that was searched (its <main>, its <form>), cited and grounded like any
            // citation (on-page, then literally re-read from the file). Or the engine proved it
            // already: its per-page subject census (`scope.pageSubjects`, read from that capture)
            // holds none of the criterion's subjects. An NA with neither rests on nothing.
            if (pageV === "NA" && pageEvidence.length === 0 && pageCites.length === 0 && !subjectAbsentOnPage(it.criteriaId, pageId))
              blame(
                it.criteriaId,
                `${subject}: a NA verdict on a page that carries none of this criterion's evidence must still ground the absence — cite this page's own capture where you searched for the subject (file ".ultra11y/pages/${pageId}/dom.html", with the line and snippet of the element you inspected, e.g. its <main>), or leave the page out of the map`,
              );
            if (pageEvidence.length > 0 && pageCites.length === 0)
              blame(
                it.criteriaId,
                pageV === "C"
                  ? `${subject}: a C verdict must cite at least one of the ${pageEvidence.length} evidence item(s) harvested from this page (citations: [{file, line, …}])`
                  : `${subject}: a NA verdict on a page with evidence must cite it`,
              );
            for (const c of pageCites) {
              if (!onPage(c.file)) {
                blame(
                  it.criteriaId,
                  `${subject}: citation ${c.file}:${c.line} is not this page's evidence — a page outcome cites page ${pageId}'s capture or a source it declares; a verdict settled on another page's evidence covers only that other page`,
                );
                continue;
              }
              gateCitation(it.criteriaId, subject, it.evidence, c);
            }
          } else {
            if (!justification) blame(it.criteriaId, `${subject}: an NC verdict on a page requires a justification`);
            if (pageFindings.length === 0)
              blame(
                it.criteriaId,
                `${subject}: an NC verdict requires at least one groundable finding — { file, line, message, snippet, normativeRef } pointing at a real anchor from this page's own evidence`,
              );
            for (const f of pageFindings) {
              if (typeof f.file === "string" && f.file.trim() && !onPage(f.file)) {
                blame(
                  it.criteriaId,
                  `${subject}: finding ${f.file}:${f.line} is not this page's evidence — a page NC rests on page ${pageId}'s capture or a source it declares; a verdict settled on another page's evidence covers only that other page`,
                );
                continue;
              }
              gateFinding(it.criteriaId, subject, it.evidence, f);
            }
          }
        }
      }
    }
    // Recommendations are independent of the verdict (a C criterion may still carry a good
    // practice) and are grounded exactly like an NC finding — no normativeRef required, as
    // a recommendation has no normative test by definition.
    for (const rec of it.recommendations ?? []) {
      // Same contract, same reason: a recommendation is rendered through the very surfaces an
      // NC is, so one with no location breaks them just as thoroughly.
      if (typeof rec.file !== "string" || !rec.file.trim()) {
        blame(
          it.criteriaId,
          `criterion ${it.criteriaId}: a recommendation must name the file it was observed in — write it as an object { file, line, message, selector?, snippet? } with a file and line copied from this criterion's own evidence, or drop the recommendation`,
        );
        continue;
      }
      toGround(it.criteriaId, `criterion ${it.criteriaId}`, { file: rec.file, line: rec.line, selector: rec.selector, snippet: rec.snippet });
    }
  }

  // Content-level grounding of every agent NC finding, every C/NA citation, and every
  // recommendation — the same check, whichever direction the verdict points. Walked per
  // criterion so a failure is attributable; the aggregate summary is identical to what the
  // flat `groundItems` produced.
  const grounding: GroundingSummary = { grounded: 0, moved: 0, failed: 0, issues: [] };
  for (const [criteriaId, inputs] of groundInputs) {
    for (const { subject, g, fallback, offHarvest } of inputs) {
      let r = groundFinding(g, { cwd: opts.cwd });
      // The harvested anchor vouches for a citation the file could not confirm on its own —
      // an adjudicator's retyping of an element it did read. `moved` either way: what
      // grounded is not verbatim what was cited.
      if (!r.ok && fallback) {
        const viaAnchor = groundFinding(fallback, { cwd: opts.cwd });
        if (viaAnchor.ok) r = { ok: true, moved: true };
      }
      if (r.ok) {
        grounding.grounded++;
        if (r.moved) grounding.moved++;
      } else {
        grounding.failed++;
        if (r.issue) {
          // The cause travels with the refusal, and only when it IS the cause: a citation that
          // never reached the literal check (a missing file, a line out of range) is not an
          // off-harvest problem, and saying so would send the reader chasing the wrong thing.
          // And it names its criterion (and page) like every other refusal line (#223): a bare
          // « cited snippet not found in … » among 50 refusals said nothing about which verdict
          // to go and fix.
          const issue = `${subject}: ${offHarvest && r.issue.startsWith("cited snippet not found") ? `${r.issue}${offHarvest}` : r.issue}`;
          grounding.issues.push(issue);
          blame(criteriaId, issue);
        }
      }
    }
  }

  const notInWorklist = [...gapIssues.keys()];
  // STRICT: the historical file-level fold. One refusal — or one gap — and nothing lands.
  if (opts.strict && (issues.length || notInWorklist.length)) {
    return {
      ok: false,
      audit,
      issues: [...gapIssues.values(), ...issues],
      applied: 0,
      stillManual: 0,
      rejected: 0,
      rejectedCriteria: [],
      notInWorklist,
      grounding,
    };
  }
  // PARTIAL: a refused criterion is dropped, the rest folds. `rejectedCriteria` keeps file
  // order and de-duplicates, since one criterion can raise several issues. It counts only the
  // criteria the gate REFUSED — an uncovered one the caller already declared is not a refusal.
  const rejectedCriteria = adj.items.map((it) => it.criteriaId).filter((id) => itemIssues.has(id));
  for (const id of itemIssues.keys()) if (!rejectedCriteria.includes(id)) rejectedCriteria.push(id);
  const rejectedSet = notFolded;
  const rejectedWhy = (id: string) =>
    expected[id] ?? (gapIssues.has(id) ? residualNotInWorklistReason() : residualRejectedReason(itemIssues.get(id)?.[0] ?? "refused by the gate"));
  const complete = issues.length === 0 && notInWorklist.length === 0;

  // Apply: clone the audit, update the decided criteria + append agent findings.
  const next: AuditResult = structuredClone(audit);
  const critById = new Map(next.criteria.map((c) => [c.id, c]));
  const newFindings: Finding[] = [];
  let applied = 0;
  let stillManual = 0;

  // PACK MODE. The items are the pack's own criteria, which have no counterpart in
  // `next.criteria` (a WCAG-keyed list). Recording them there would be wrong twice over: it
  // would let a pack decision rewrite the WCAG core verdict, and — since 1.1.1 alone fans out
  // to 19 RGAA criteria — it would let those criteria overwrite one another on a shared
  // success criterion. They get their own layer, which `derivePackResults` then prefers.
  if (packMode) {
    const decided: PackCriterionAdjudication[] = [];
    for (const it of adj.items) {
      // A refused verdict does not land. It is recorded as still-`manual` carrying the
      // refusal, so the page grid and the report say WHY this criterion is still to assess
      // instead of leaving a blank cell.
      if (rejectedSet.has(it.criteriaId)) {
        if (!open.has(it.criteriaId)) continue; // surplus item: not ours to record at all
        decided.push({
          id: it.criteriaId,
          status: "manual",
          reason: "undecidable",
          justification: rejectedWhy(it.criteriaId),
          findings: [],
        });
        continue;
      }
      if (it.verdict === "manual") {
        stillManual++;
        decided.push({
          id: it.criteriaId,
          status: "manual",
          reason: it.reason === "needs-rendered-dom" ? "needs-rendered-dom" : "undecidable",
          justification: it.reason === "needs-rendered-dom" ? residualScanReason() : residualUndecidableReason(),
          findings: [],
          ...ruledBy(it),
          // #231: the pages it could settle, each re-gated above; the run-wide row stays open.
          ...recordedPages(it),
        });
        continue;
      }
      applied++;
      const fs = it.verdict === "NC" ? it.findings.map((f) => agentFinding(it.criteriaId, f)) : [];
      const recs = (it.recommendations ?? []).map((rec) => agentFinding(it.criteriaId, rec, true));
      newFindings.push(...fs, ...recs);
      decided.push({
        id: it.criteriaId,
        status: it.verdict as Status,
        ...(it.verdict === "C" || it.verdict === "NA" ? { justification: it.justification.trim(), ...citationsOf(it) } : {}),
        findings: [...fs, ...recs],
        ...ruledBy(it),
        ...recordedPages(it),
      });
    }
    // An OPEN criterion the file never mentioned — a coverage gap, or one the caller declared
    // uncovered — also has to say why it is still to assess; the loop above only walks the
    // items that exist.
    const alreadyDecided = new Set(
      audit.packAdjudication?.standard === adj.standard ? audit.packAdjudication.criteria.filter((c) => c.status !== "manual").map((c) => c.id) : [],
    );
    for (const id of notFolded) {
      if (byId.has(id) || !open.has(id)) continue;
      // …and never over a verdict an earlier pass already landed: this loop exists to explain
      // an OPEN criterion, not to reopen a closed one.
      if (alreadyDecided.has(id)) continue;
      decided.push({ id, status: "manual", reason: "undecidable", justification: rejectedWhy(id), findings: [] });
    }
    // MERGE, never replace. A fold used to write `packAdjudication` from the file it was
    // given and nothing else, which is fine for one fold and wrong for two: a later pass
    // re-derives its worklist from what is STILL open, so a criterion decided earlier is
    // ABSENT from it by construction — and rewriting the set dropped it back to « à évaluer ».
    //
    // Measured on the first three-pass run: 47 criteria, 5 refused → 41 left; the next pass
    // ruled those, 4 refused → and the third opened with 47 again. Each pass was undoing the
    // one before it, so the tier could never converge however much it was allowed to spend.
    //
    // What the file rules wins for its own criteria — a pass that names a criterion decides it,
    // even against an earlier verdict — and everything else it does not mention stays as it
    // was. Only entries of the SAME standard carry over; a pack change starts a clean sheet.
    const carried = new Map<string, PackCriterionAdjudication>();
    if (audit.packAdjudication?.standard === adj.standard) {
      for (const c of audit.packAdjudication.criteria) carried.set(c.id, c);
    }
    for (const c of decided) carried.set(c.id, c);
    next.packAdjudication = { standard: adj.standard, criteria: [...carried.values()] };
    // The agent's findings still join the flat list so grounding, `check` and the reports can
    // resolve them — but they never touch a WCAG criterion's status.
    next.findings = [...next.findings, ...newFindings];
    next.adjudicated = { date: adj.auditDate, applied, stillManual, ...(rejectedCriteria.length ? { rejected: rejectedCriteria.length } : {}) };
    return {
      ok: complete,
      audit: next,
      issues,
      applied,
      stillManual,
      rejected: rejectedCriteria.length,
      rejectedCriteria,
      notInWorklist,
      grounding,
      ...chargedTwice(newFindings),
    };
  }

  for (const it of adj.items) {
    const c = critById.get(it.criteriaId);
    if (!c) continue; // an item for a non-residual criterion — ignore (coverage already gated)
    if (rejectedSet.has(it.criteriaId)) continue; // refused: the criterion keeps its `manual` status
    if (it.verdict === "manual") {
      c.status = "manual";
      stampRuledBy(c, it);
      c.justification = it.reason === "needs-rendered-dom" ? residualScanReason() : residualUndecidableReason();
      stillManual++;
      continue;
    }
    applied++;
    // An `NA` verdict — from a model, or from a ledger written before this tool stopped
    // reporting a third column — means "nothing of that kind is in scope", which this engine
    // now reports as conforming (INAPPLICABLE_STATUS). Folded on the way in rather than
    // refused: the claim is unchanged, only the label it lands under.
    c.status = (it.verdict === "NA" ? INAPPLICABLE_STATUS : it.verdict) as Status;
    stampRuledBy(c, it);
    // Whatever it was closed for before, it now carries a ruling of its own.
    delete c.inapplicable;
    if (it.verdict === "C" || it.verdict === "NA") {
      c.justification = it.justification.trim();
      const cites = citationsOf(it);
      if (cites.citations) c.citations = cites.citations;
      else delete c.citations;
    }
    if (it.verdict === "NC") {
      const fs: Finding[] = it.findings.map((f) => agentFinding(it.criteriaId, f));
      c.findings = fs;
      newFindings.push(...fs);
      delete c.justification;
      // An NC is anchored by its findings, each carrying its own `normativeRef`. Leaving a
      // previous run's citations behind would offer `verify --report` a conformity to attack
      // on a criterion that is no longer claimed conforming.
      delete c.citations;
    }
  }

  // Fold recommendations as ADVISORY findings on their criterion — status-neutral (they
  // ride alongside whatever verdict was applied, incl. C/NA/manual) and never enter NC or
  // conformancePct. A separate pass so a `manual` item (which `continue`s above) still
  // gets its recommendations, and an NC item's reset `c.findings` keeps them appended last.
  for (const it of adj.items) {
    const c = critById.get(it.criteriaId);
    if (!c || rejectedSet.has(it.criteriaId)) continue;
    for (const rec of it.recommendations ?? []) {
      const f = agentFinding(it.criteriaId, rec, true);
      c.findings.push(f);
      newFindings.push(f);
    }
  }

  next.findings = [...next.findings, ...newFindings];
  // Residual set now holds every criterion still to assess: the ones ruled `manual` by the
  // adjudication, AND the ones whose verdict the gate refused. A refused criterion keeps its
  // place in the residual set with the refusal as its reason — dropping it would report it as
  // decided, and blanking the reason is exactly the empty cell this release is removing.
  // A criterion outside a scoped worklist (never `open`) was not this fold's to touch: it keeps
  // its place, untouched. Without a scope every residual criterion is open.
  next.residualRisks = next.residualRisks
    .filter((r) => !open.has(r.criteriaId) || byId.get(r.criteriaId)?.verdict === "manual" || rejectedSet.has(r.criteriaId))
    .map((r) => (rejectedSet.has(r.criteriaId) ? { ...r, reason: rejectedWhy(r.criteriaId) } : r));
  recomputeTallies(next);
  next.adjudicated = { date: adj.auditDate, applied, stillManual, ...(rejectedCriteria.length ? { rejected: rejectedCriteria.length } : {}) };
  return {
    ok: complete,
    audit: next,
    issues,
    applied,
    stillManual,
    rejected: rejectedCriteria.length,
    rejectedCriteria,
    notInWorklist,
    grounding,
    ...chargedTwice(newFindings),
  };
}

/** A severity the ENGINE understands, from whatever the model wrote.
 *
 *  `AgentFinding.severity` is typed `Severity`, and the type is a promise about our own code,
 *  not about a JSON file a model produced — or a verdict ledger replaying one it produced
 *  months ago. A run wrote `"moderate"`, axe's vocabulary, which a model reaches for naturally;
 *  it travelled through every renderer keyed on the three French levels and came out as
 *  « undefined moderate » in a pull-request comment, with no icon and no ordering.
 *
 *  axe's four levels map the way `severityFromImpact` already maps them, so a model using them
 *  gets what it meant. Anything else falls back to the SAME default an absent severity gets —
 *  never to `mineur`, which would silently downgrade a non-conformity because a model misspelt
 *  a word. */
export function agentSeverity(v: unknown, advisory: boolean): Severity {
  // A RECOMMENDATION IS NEVER ABOVE A NUISANCE (#183). The rubric's `bloquant` (no access) and
  // `majeur` (access at a significant extra effort) describe a defect that fails a test — and a
  // defect that fails a test is an NC, not a recommendation. A model that grades a
  // recommendation `bloquant` has misfiled a non-conformity, or overstated a good practice;
  // either way the deliverable must not print it as blocking beside a criterion it never failed.
  if (advisory) return "mineur";
  if (v === "bloquant" || v === "majeur" || v === "mineur") return v;
  if (v === "critical" || v === "serious") return "bloquant";
  if (v === "moderate") return "majeur";
  if (v === "minor") return "mineur";
  return NC_SEVERITY_DEFAULT;
}

const SEVERITY_RANK: Record<Severity, number> = { bloquant: 3, majeur: 2, mineur: 1 };

/** `duplicateCharges` as a spreadable result field: no key at all when there is nothing to say. */
function chargedTwice(findings: readonly Finding[]): { duplicateCharges?: string[] } {
  const d = duplicateCharges(findings);
  return d.length ? { duplicateCharges: d } : {};
}

/** The anchors one fold charges as NC under SEVERAL criteria, each with the severity it got
 *  under each criterion (#183).
 *
 *  A WARNING, never a refusal, and never a rewrite. Three options were weighed:
 *   - deduplicating the report's counts would erase a non-conformity the standard itself counts
 *     PER CRITERION (one element can legitimately fail 6.1 and 12.3, and both criteria are NC);
 *   - refusing would turn down true findings, the same trap the presupposition check in the
 *     gate is narrowed to avoid (« two defects on one element are not one defect charged twice »);
 *   - raising every copy to the highest severity would inflate the very counts it means to fix.
 *  What stays robust is to name the anchor, the criteria and their severities, and the single
 *  severity the rubric says the defect keeps: whoever reads the fold (or re-adjudicates) settles
 *  it with that in hand. Keyed on the exact anchor — file, line and selector — like every other
 *  cross-criterion check here. Agent findings only: the engine's own are graded by its rules,
 *  not by a model. */
export function duplicateCharges(findings: readonly Finding[]): string[] {
  const byAnchor = new Map<string, Finding[]>();
  for (const f of findings) {
    if (f.advisory || !f.ruleId.startsWith("agent:") || !f.file?.trim()) continue;
    const k = anchorKey(f.file, f.line, f.selectorHint ?? "");
    const list = byAnchor.get(k);
    if (list) list.push(f);
    else byAnchor.set(k, [f]);
  }
  const out: string[] = [];
  for (const list of byAnchor.values()) {
    const criteria = [...new Set(list.map((f) => f.criteriaId))];
    if (criteria.length < 2) continue;
    const top = list.reduce((a, b) => (SEVERITY_RANK[b.severity] > SEVERITY_RANK[a.severity] ? b : a));
    const per = criteria.map((id) => `${id} ${list.find((f) => f.criteriaId === id)?.severity}`).join(", ");
    const f0 = list[0] as Finding;
    out.push(
      `${f0.file}:${f0.line}${f0.selectorHint ? ` (${f0.selectorHint})` : ""} is charged under ${criteria.length} criteria (${per}) — one defect keeps ONE severity, the highest (${top.severity}); keep the others only if each is a different failure`,
    );
  }
  return out;
}

/** One element, keyed the way the double-charge check compares them: file, line and selector,
 *  all three, trimmed. Deliberately EXACT — a looser key (file+line alone) would refuse two
 *  criteria that legitimately fail different aspects of one line, and this check's whole
 *  licence to refuse a verdict rests on the anchors being literally the same. */
const anchorKey = (file: string, line: number, selector: string): string => `${file.trim()}|${line}|${selector.trim()}`;

/** Shared empty set, so the memoised lookup never allocates on the common miss. */
const EMPTY_IDS: ReadonlySet<string> = new Set<string>();

/** The anchors a `C`/`NA` was settled on, narrowed to what the audit document persists.
 *
 *  Returns a SPREADABLE object rather than an array so an item that cited nothing writes no
 *  key at all: `citations: []` on a criterion would read as « cleared on nothing », which is
 *  the one thing the gate refuses a `C` for. The harvester's class bookkeeping
 *  (`occurrences`/`alsoAt`/`pages`) is dropped on purpose — it describes the evidence the
 *  citation was drawn from, not the claim, and it is what made these too heavy to persist. */
function citationsOf(it: AdjudicationItem): { citations?: CriterionCitation[] } {
  return citesRecord(it.citations ?? []);
}

/** The same mapping over an explicit citation list — what a per-page outcome (#197) is
 *  persisted through, so a page's citations are narrowed exactly like the run-level ones. */
function citesRecord(cs: readonly (Evidence | string)[]): { citations?: CriterionCitation[] } {
  const cites = cs
    .map((c) => (typeof c === "string" ? readCitation(c) : c))
    .filter((c): c is Evidence => c !== null && c !== undefined)
    .map(({ file, line, selector, snippet, note }) => ({ file, line, selector, snippet, ...(note ? { note } : {}) }));
  return cites.length ? { citations: cites } : {};
}

/** The named auditor of a human verdict, trimmed — undefined when there is no usable name. */
export function auditorOf(it: { auditor?: unknown }): Auditor | undefined {
  const a = it.auditor as { name?: unknown; organisation?: unknown } | undefined;
  const name = typeof a?.name === "string" ? a.name.trim() : "";
  if (!name) return undefined;
  const organisation = typeof a?.organisation === "string" ? a.organisation.trim() : "";
  return { name, ...(organisation ? { organisation } : {}) };
}

/** Who a folded verdict is recorded as ruled by: the named auditor for a human verdict, the
 *  agent otherwise. Only called on a verdict the gate accepted, so a human one has a name. */
function ruledBy(it: AdjudicationItem): { decidedBy: "agent" | "human"; auditor?: Auditor } {
  const auditor = it.decidedBy === "human" ? auditorOf(it) : undefined;
  return auditor ? { decidedBy: "human", auditor } : { decidedBy: "agent" };
}

/** The per-page outcomes (#197) a verdict carries, converted exactly like the run-level one:
 *  each page's citations through the `citationsOf` mapping, each page's NC findings through
 *  `agentFinding`. A still-`manual` verdict may carry them too (#231: the pages it could settle,
 *  never a page NC), and a refused item never reaches here.
 *
 *  Returns a SPREADABLE object, like `citationsOf`: a verdict without per-page outcomes writes
 *  no `pages` key at all, so the recorded shape of every pre-existing verdict is unchanged. */
function recordedPages(it: AdjudicationItem): { pages?: Record<string, PackPageAdjudication> } {
  const raw = (it as { pages?: unknown }).pages;
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return {};
  const out: Record<string, PackPageAdjudication> = {};
  for (const [pageId, rawPv] of Object.entries(raw as Record<string, PageVerdict>)) {
    // The fold has already refused a malformed map — and a refused item never lands — but this
    // still reads the raw JSON, so an entry that carries no decided page verdict is skipped
    // rather than minted. Mirrors the run-level NC: an NC is anchored by its findings, so its
    // page outcome carries findings and no citations; a C/NA carries its justification and its
    // citations.
    const pv = rawPv as PageVerdict & { verdict?: unknown };
    const status = normalizeVerdict(pv?.verdict);
    if (status !== "C" && status !== "NC" && status !== "NA") continue;
    // Only what the gate checked: object findings naming a file, a string justification.
    const fs = status === "NC" ? gatedPageFindings(pv.findings).map((f) => agentFinding(it.criteriaId, f)) : [];
    const justification = pageJustification(pv.justification);
    const notShownHere = status === "NC" ? [] : pageNotShown(pv);
    out[pageId] = {
      status,
      ...(justification ? { justification } : {}),
      ...(status === "NC" ? (fs.length ? { findings: fs } : {}) : { ...citesRecord(Array.isArray(pv.citations) ? pv.citations : []) }),
      ...(notShownHere.length ? { notShownHere } : {}),
    };
  }
  return Object.keys(out).length ? { pages: out } : {};
}

/** The same, on a WCAG criterion — which may carry a previous fold's auditor to drop. */
function stampRuledBy(c: { decidedBy?: string; auditor?: Auditor }, it: AdjudicationItem): void {
  const r = ruledBy(it);
  c.decidedBy = r.decidedBy;
  if (r.auditor) c.auditor = r.auditor;
  else delete c.auditor;
}

function agentFinding(criteriaId: string, f: AgentFinding, advisory = false): Finding {
  return {
    ruleId: `agent:${criteriaId}`,
    criteriaId,
    file: f.file,
    line: f.line,
    col: 1,
    selectorHint: f.selector ?? "",
    severity: agentSeverity(f.severity, advisory),
    message: f.message,
    remediation: getSC(criteriaId)?.understanding ? `See WCAG ${criteriaId}.` : "Address the reported non-conformity.",
    snippet: f.snippet ?? "",
    // The gate immediately above this fold spent real effort proving this reference resolves
    // to a test of THIS criterion (`normativeRefResolves`); dropping it here is what made the
    // deliverable print all three tests of RGAA 11.1 under a finding that failed only 11.1.2.
    // A recommendation carries none by definition — a good practice has no normative test.
    ...(f.normativeRef && !advisory ? { normativeRef: f.normativeRef.trim() } : {}),
    ...(advisory ? { advisory: true } : {}),
  };
}

/** Recompute guideline tallies + conformancePct after statuses changed. Mirrors the
 *  finalize() logic in src/audit.ts so an adjudicated audit is internally consistent. */
export function recomputeTallies(a: AuditResult): void {
  for (const g of a.guidelines) {
    const inG = a.criteria.filter((c) => c.guideline === g.key);
    g.c = inG.filter((c) => c.status === "C").length;
    g.nc = inG.filter((c) => c.status === "NC").length;
    g.na = inG.filter((c) => c.status === "NA").length;
    g.manual = inG.filter((c) => c.status === "manual").length;
  }
  // `conformancePct` is labelled everywhere as the AUTOMATIC static-check pass rate, so an
  // agent's C must not enter it — otherwise one adjudication pass turns a judgement into a
  // machine-verified number, which is exactly the claim the label denies. An agent NC does
  // count: a non-conformity is evidenced (grounded finding + normativeRef) and reporting
  // it lowers the rate, which is the safe direction.
  const decided = a.criteria.filter((c) => c.status === "NC" || (c.status === "C" && !isAdjudicated(c.decidedBy)));
  const conform = decided.filter((c) => c.status === "C").length;
  a.conformancePct = decided.length === 0 ? 100 : Math.round((conform / decided.length) * 100);
}

const residualScanReason = () => "Rendering criterion — decide on the rendered DOM (`scan`).";
const residualUndecidableReason = () => "Left as an explicit residual risk (not decidable from the available evidence).";
/** Why a criterion is still to assess after a PARTIAL fold: its verdict was refused. Carries
 *  the first refusal verbatim, so the reader (and the next adjudication pass) sees the actual
 *  contract violation rather than a bare « to assess ». */
/** Not a refusal: the fold that ran simply did not carry this criterion (a lot, a truncated
 *  sweep). Said as such so the report never reads it as a verdict the gate turned down. */
const residualNotInWorklistReason = () =>
  "Not in the adjudication that was folded (coverage gap) — no verdict was offered, so none was refused. Adjudicate this criterion.";
const residualRejectedReason = (why: string) => `Adjudication refused by the gate — ${why.replace(/^criterion \S+: /, "")}. Re-adjudicate this criterion.`;

/** Characters of a harvested snippet the brief prints. Long enough that the element is
 *  unmistakable — its tag and its first distinctive attributes — and short enough that a page
 *  snapshot's markup does not swamp a model's context. */
const SNIPPET_SHOWN = 200;

/** The files a page capture may hold, in the order a reader opens them. Only `dom.html` and
 *  `meta.json` are written for every capture; each other file exists only when its producer
 *  supplied that digest (src/snapshot.ts `writeSnapshot`) — `axtree.json` and the `sr.json`
 *  derived from it only by a Chromium producer (`scan`, `journey run`), `media.json` only by
 *  those two as well. So a brief never names one from this list without having found it on
 *  disk. */
export const CAPTURE_FILES = [
  "dom.html",
  "styles.json",
  "boxes.json",
  "css.json",
  "probes.json",
  "axe.json",
  "scripts.json",
  "axtree.json",
  "sr.json",
  "media.json",
  "screen.png",
  "screen-full.png",
  "screen-320.png",
] as const;
export type CaptureFile = (typeof CAPTURE_FILES)[number];

const CAPTURE_FILE_LABEL: Record<Lang, Record<CaptureFile, string>> = {
  fr: {
    "dom.html": "le DOM sérialisé par le navigateur",
    "styles.json": "les styles calculés",
    "boxes.json": "les boîtes et positions",
    "css.json": "les règles CSS lues dans les feuilles de style",
    "probes.json": "les mesures des sondes en direct",
    "axe.json": "les résultats axe-core de la page",
    "scripts.json": "le comportement JavaScript de la page (écouteurs, mutations ARIA, régions live, minuteurs, contenus en mouvement)",
    "axtree.json": "l'arbre d'accessibilité",
    "sr.json": "ce qu'un lecteur d'écran annoncerait, dans l'ordre de lecture (simulé depuis l'arbre d'accessibilité)",
    "media.json": "les médias de la page (pistes, sous-titres et transcriptions trouvés dans le DOM) et la mesure des flashs",
    "screen.png": "la capture d'écran",
    "screen-full.png": "la page entière en capture d'écran",
    "screen-320.png": "la page à 320px de large, telle que la sonde de redistribution l'a mesurée",
  },
  en: {
    "dom.html": "the DOM the browser serialized",
    "styles.json": "computed styles",
    "boxes.json": "boxes and positions",
    "css.json": "the CSS rules read from the stylesheets",
    "probes.json": "the live probes' measurements",
    "axe.json": "axe-core's results on the page",
    "scripts.json": "the page's JavaScript behaviour (listeners, ARIA mutations, live regions, timers, moving content)",
    "axtree.json": "the accessibility tree",
    "sr.json": "what a screen reader would announce, in reading order (simulated from the accessibility tree)",
    "media.json": "the page's media (tracks, captions and transcripts found in the DOM) and the flash measure",
    "screen.png": "the screenshot",
    "screen-full.png": "the whole page as a screenshot",
    "screen-320.png": "the page at 320px width, as the reflow probe measured it",
  },
};

/** Which capture files exist beside the snapshot evidence among `files`, in CAPTURE_FILES order
 *  — the union over every capture directory those files point into. `dom.html` alone when none
 *  can be read from here (the evidence itself names it), so the list is never empty and never
 *  invents a file. */
export function captureFilesPresent(files: Iterable<string>, cwd?: string): CaptureFile[] {
  const dirs = new Set<string>();
  for (const f of files) {
    const m = /^(.*(?:^|\/)\.ultra11y\/pages\/[^/]+)\//.exec(f.replace(/\\/g, "/"));
    if (m?.[1]) dirs.add(resolve(cwd ?? process.cwd(), m[1]));
  }
  const present = CAPTURE_FILES.filter((name) => [...dirs].some((d) => existsSync(join(d, name))));
  return present.length ? present : ["dom.html"];
}

/** Rules of a failing PDF the brief names before it stops counting. */
const VERAPDF_RULES_SHOWN = 6;

/** veraPDF's PDF/UA-1 result for the brief's documents, labelled as an external tool's. Empty
 *  when no veraPDF is installed (or `ULTRA11Y_VERAPDF=off`). */
function veraPdfBlock(pdfs: string[], lang: Lang, cwd?: string): string[] {
  const report = runVeraPdf(pdfs, { cwd });
  if (!report) return [];
  const fr = lang === "fr";
  const name = `veraPDF${report.version ? ` ${report.version}` : ""}`;
  const out = [
    fr
      ? `> **Validateur externe — ${name}, profil PDF/UA-1** — résultat d'un outil EXTERNE installé sur cette machine, pas un contrôle du moteur : il ne se cite pas (ce n'est pas une évidence) et ne tranche rien. PDF/UA-1 n'est pas le RGAA 13.3 : une version alternative accessible satisfait le critère quel que soit le PDF, et un PDF valide PDF/UA reste à juger. À lire à côté des contrôles du moteur ci-dessus, jamais à leur place.`
      : `> **External validator — ${name}, PDF/UA-1 profile** — the result of an EXTERNAL tool installed on this machine, not an engine check: it is not citable (it is not evidence) and decides nothing. PDF/UA-1 is not RGAA 13.3: an accessible alternative version satisfies the criterion whatever the PDF is, and a PDF/UA-valid file still has to be judged. Read it beside the engine's checks above, never in their place.`,
    "",
  ];
  for (const r of report.results) {
    if (r.compliant === true)
      out.push(
        fr ? `- \`${r.file}\` — conforme au profil PDF/UA-1 selon veraPDF` : `- \`${r.file}\` — compliant with the PDF/UA-1 profile according to veraPDF`,
      );
    else if (r.compliant === false) {
      const rules = r.failedRules
        .slice(0, VERAPDF_RULES_SHOWN)
        .map((x) => `\`${x.clause}-${x.testNumber}\` ${x.description.replace(/\s+/g, " ").slice(0, 90)}`)
        .join(" ; ");
      const more = r.failedRules.length > VERAPDF_RULES_SHOWN ? ` ; … +${r.failedRules.length - VERAPDF_RULES_SHOWN}` : "";
      out.push(
        fr
          ? `- \`${r.file}\` — NON conforme au profil PDF/UA-1 selon veraPDF : ${r.failedRules.length} règle(s) en échec${rules ? ` — ${rules}${more}` : ""}`
          : `- \`${r.file}\` — NOT compliant with the PDF/UA-1 profile according to veraPDF: ${r.failedRules.length} failed rule(s)${rules ? ` — ${rules}${more}` : ""}`,
      );
    } else
      out.push(
        fr
          ? `- \`${r.file}\` — non validé par veraPDF (${r.error ?? "?"}) : aucun résultat externe`
          : `- \`${r.file}\` — not validated by veraPDF (${r.error ?? "?"}): no external result`,
      );
  }
  out.push("");
  return out;
}

function listFiles(files: readonly CaptureFile[], labels: Record<CaptureFile, string>, and: string): string {
  const parts = files.map((f) => `\`${f}\` (${labels[f]})`);
  return parts.length > 1 ? `${parts.slice(0, -1).join(", ")} ${and} ${parts[parts.length - 1]}` : (parts[0] ?? "");
}

// ---- worklist file rendering ----
const T = {
  fr: {
    title: "# Adjudication des critères à évaluer (ultra11y)",
    intro:
      "Pour CHAQUE critère, lisez les évidences ci-dessous (extraites de la source auditée) et attribuez un verdict dans `ADJUDICATE.todo.json` (champ `verdict`) :",
    verdicts: [
      "- `C` — conforme (renseignez `justification` ET `citations[]` : les évidences que vous avez levées, `file`/`line` recopiés depuis la liste du critère) ;",
      "- `NC` — non conforme (ajoutez au moins un `findings[]` : file/line/message, avec un `snippet` groundable ET un `normativeRef` citant le test précis échoué) ;",
      "- `NA` — non applicable (renseignez `justification` ; si des évidences sont présentées, citez-les aussi dans `citations[]` pour dire lesquelles sortent du périmètre) ;",
      "- `manual` — indécidable statiquement (renseignez `reason` : `needs-rendered-dom` → `scan`, ou `undecidable`) ;",
      '- `pages` — résultats PAR PAGE (#197, optionnel sur un verdict tranché C/NC/NA) : objet `{ "<id de page auditée>": { verdict: "C"|"NC"|"NA", justification, citations?, findings? } }`. Chaque verdict de page passe la même porte que le verdict global, limitée à CETTE page : chaque citation et chaque constat nomme sa capture (`.ultra11y/pages/<id>/dom.html`) ou une source qu\'elle déclare. Une NC de page exige une NC globale. Une page absente de la carte garde le verdict global — il n\'y a pas de `manual` par page : une page indécidable reste hors de la carte.',
    ],
    rule: "> Ne signalez une NC que si un test précis du référentiel actif échoue — citez-le (`normativeRef`). Une bonne pratique sans test normatif est une recommandation (`recommendations[]`, non normative) : chaque entrée est un objet `{ file, line, message, selector?, snippet? }` dont `file`/`line` sont recopiés depuis les évidences du critère — une phrase seule est refusée. Une simple préoccupation UX n'est ni l'un ni l'autre.\n>\n> Symétriquement, un `C` se cite comme une NC : il faut nommer dans `citations[]` les évidences levées. **Un critère présenté sans aucune évidence ne peut pas être `C`** — c'est `manual` (`undecidable`), ou `NA` si rien n'est concerné.",
    then: "Puis : `ultra11y verify --apply ADJUDICATE.todo.json --in <audit.json> --out <dir>` (échoue si un verdict manque sa justification, ses citations, son finding ou sa raison).",
    evidence: "Évidences",
    classes: "classes de contenu distinctes",
    occurrences: "occurrences",
    pagesWord: "page(s)",
    on: "sur",
    alsoAt: "aussi en",
    snippetLabel: "`snippet` à copier dans la citation",
    renderedAvailable: (files: readonly CaptureFile[]): string =>
      `**RENDU DISPONIBLE.** Cet audit a ingéré des captures de page : le rendu de la page est sur le disque, sous \`.ultra11y/pages/<id>/\` — ${listFiles(files, CAPTURE_FILE_LABEL.fr, "et")}. Un critère « à restituer » — information par la couleur, opérabilité clavier d'un script, geste au pointeur — se tranche DEPUIS CES FICHIERS : lisez-les comme vous liriez la source. \`needs-rendered-dom\` reste la bonne réponse pour un critère dont aucune capture ne porte le sujet, et pour lui seul.`,
    nothingRendered: (ids: string[]): string =>
      `**AUCUN RENDU DANS CETTE PORTÉE.** ${ids.length} critère(s) exigent une page rendue, et aucune page n'a été instantanée ici : personne ne peut les trancher depuis la source, et \`needs-rendered-dom\` est pour eux la seule réponse honnête. Rendez AVANT d'adjuger — \`ultra11y scan <url> --merge <audit.json>\` (ou \`scan --sample\`) — puis reconstruisez cette liste : la mesure en ferme la plupart sans modèle, donc sans facture. Concernés : ${ids.map((id) => `\`${id}\``).join(" · ")}`,
    briefContract:
      "> **CONTRAT DE VERDICT** — le pli est FERMÉ : un verdict auquel il manque son champ obligatoire est refusé, et son critère retourne « à évaluer » en portant le refus. Renseignez le verdict de CE critère, ici :",
    contractTitle: "# Contrat de verdict (ultra11y) — commun à chaque brief `adjudicate/<critère>.md`",
    contractLead:
      "Ce fichier est écrit UNE fois par liste de travail : chaque brief y renvoie au lieu de le répéter. Lisez-le avant le premier brief ; ses règles valent pour chaque critère.",
    sharedContract: (file: string) =>
      `> **CONTRAT DE VERDICT** — dans \`${file}\` (à côté du dossier \`adjudicate/\`), commun à tous les critères : lisez-le UNE fois avant le premier brief. Le pli est FERMÉ : un verdict qui ne le respecte pas est refusé, et son critère retourne « à évaluer ». Un \`normativeRef\` cite un test de CE critère (liste en fin de brief), jamais un id WCAG.`,
    renderedHere:
      "> **RENDU DISPONIBLE pour ce critère** — ses évidences sont ancrées dans des captures (`.ultra11y/pages/<id>/`, fichiers listés dans le contrat) : tranchez depuis ces fichiers, `needs-rendered-dom` serait refusé ici.",
    perPage:
      "> **STATUER PAGE PAR PAGE.** Une évidence représente une CLASSE de contenu : le même élément rendu sur plusieurs pages n'est listé qu'une fois. Sa mention `sur …` donne chaque page où la classe apparaît, sous la forme `<id>:<ligne>`. Un verdict de page cite la capture de CETTE page : `file` = `.ultra11y/pages/<id>/dom.html`, `line` = la ligne indiquée, `snippet` omis ou recopié de la représentante (même contenu). Une page absente de la mention `sur …` ne porte pas cette classe. `aussi en` liste les autres occurrences hors capture (la source).",
    absenceRule:
      "> **UNE NC EN FORME D'ABSENCE S'ANCRE QUAND MÊME.** « Il n'y a pas de second système de navigation », « il n'y a pas de moteur de recherche », « aucun message d'erreur ne suggère le format attendu » : une absence se CONSTATE quelque part. Citez l'élément et la page où vous l'avez constatée — le `<nav>`, le `<header>`, le formulaire — avec son `file`, sa `line` et son `snippet`. Une NC sans `file` est refusée aussi sûrement qu'un `C` sans citations. Et si le sujet du critère n'existe nulle part dans le périmètre audité, le verdict n'est pas `NC` : c'est `NA`, avec sa justification.",
    incomplete: "LECTURE INCOMPLÈTE — un « C » sera refusé sur ce critère",
    // WHAT AN EMPTY HARVEST MAY BE ANSWERED WITH, said outright.
    //
    // It used to read « décidez depuis la source, ou laissez `manual` avec une raison », which
    // invites the one answer the gate always refuses: a `C` with nothing to cite. Measured on
    // run 32508717451 (Sonnet, RGAA, 3 passes): 10.1 and 13.2 both arrived with an empty
    // harvest, both were ruled `C`, and the gate refused them — twice for 13.2, three times for
    // 10.1, which never closed. The model was not being careless; it was told to decide, and it
    // decided. So the two answers that ARE accepted are named, and the difference between them
    // is spelled out, because it is a real one.
    none: "**AUCUNE ÉVIDENCE MOISSONNÉE POUR CE CRITÈRE.** Un `C` sera REFUSÉ ici quelle que soit la justification : la porte exige au moins une citation, et il n'y a rien à citer. Deux réponses sont acceptées, et elles ne disent pas la même chose — `NA` : rien dans le périmètre audité n'est concerné (aucun script, aucun document, aucun composant de ce type) ; `manual` avec `reason: \"undecidable\"` : le sujet existe peut-être, mais rien ici ne permet de le voir.",
    questions: "À vérifier manuellement",
    decide: "Règle de décision",
    na: "Non applicable si",
    refs: "Références normatives mobilisables (techniques/échecs W3C de ce critère)",
    packRefs: (name: string) => `Références normatives mobilisables (les tests ${name} de ce critère, et eux seuls)`,
    packIntro: (name: string) =>
      `Référentiel actif : **${name}**. Les items ci-dessous sont des critères ${name}, pas des critères de succès WCAG. Un \`normativeRef\` DOIT citer un test du critère de l'item (par ex. \`11.2.1\`) — un id WCAG y ressemble mais désigne un tout autre test et sera rejeté.`,
    packTests: (name: string, id: string) => `Tests ${name} ${id} à trancher`,
    methodology: "Méthodologie de test officielle",
    touched: "la source moissonnée porte ce mécanisme",
    touchedLegend:
      "« ⬤ » signale les tests dont le MÉCANISME apparaît dans la source moissonnée (la balise ou l'attribut que le test nomme lui-même). C'est une aide à la lecture, pas un verdict : **l'absence de marque n'affirme rien** — un test non marqué reste à trancher comme les autres, et beaucoup de tests portent sur autre chose que du balisage (un intitulé visible, un bouton adjacent, un comportement).",
    inheritedDecide: (sc: string) =>
      `Règle de décision (héritée du critère de succès WCAG ${sc}, qui pose une question plus large — le texte du référentiel prime)`,
    protocolSection: "Protocole de décision hérité de WCAG",
    protocolLead: (name: string, id: string) =>
      `Les protocoles des critères de succès WCAG auxquels ${name} ${id} est rattaché : un complément pour mener l'examen, qui pose souvent une question plus large. Les tests et la méthodologie ci-dessus priment et fondent seuls le verdict.`,
    inheritedComplement: (sc: string) => `Critère de succès WCAG ${sc}`,
    officialSource: (name: string, id: string) => `Texte officiel du critère ${name} ${id}`,
    webLookup:
      "Le texte ci-dessus est celui du référentiel : c'est LUI qui tranche. Si une formulation reste ambiguë et que vous disposez d'un outil web, vous POUVEZ consulter la page officielle ci-dessus pour la lever — jamais pour la contredire, jamais pour élargir un test, et une page web n'est jamais un `normativeRef` : seules les références normatives listées ci-dessous en sont.",
    technicalNote: "Note technique",
    particularCases: "Cas particuliers",
    rulings: (name: string) => `Comment le texte ${name} tranche les cas récurrents de ce critère`,
    glossary: "Termes définis par le référentiel",
    neighbours: "Ce constat appartient-il bien ici ?",
    neighboursLead: () =>
      `un constat d'absence ou de forme appartient au critère « mécanique » ci-dessous, un jugement de pertinence au critère « jugement ». Aide à la lecture : ne dispense d'aucun test de CE critère.`,
    roleMechanical: "mécanique — existence / forme",
    roleJudgment: "jugement — pertinence",
    pagesNote: (pages: readonly { id: string; name: string; url: string }[], all = false): string => {
      const shown = pages
        .slice(0, all ? pages.length : 8)
        .map((p) => `${p.id} — ${p.name} (${p.url})`)
        .join(", ");
      return `**Pages auditées (ids utilisables comme clés de \`pages\`)** : ${shown}${!all && pages.length > 8 ? `, … +${pages.length - 8}` : ""}`;
    },
  },
  en: {
    title: "# Criteria adjudication (ultra11y)",
    intro: "For EACH criterion, read the evidence below (harvested from the audited source) and set a verdict in `ADJUDICATE.todo.json` (field `verdict`):",
    verdicts: [
      "- `C` — conformant (fill `justification` AND `citations[]`: the evidence you cleared, `file`/`line` copied from the criterion's own list);",
      "- `NC` — non-conformant (add at least one `findings[]`: file/line/message, with a groundable `snippet` AND a `normativeRef` citing the precise failed test);",
      "- `NA` — not applicable (fill `justification`; when evidence is presented, cite it too in `citations[]` to say which items are out of scope);",
      "- `manual` — not statically decidable (fill `reason`: `needs-rendered-dom` → `scan`, or `undecidable`);",
      '- `pages` — PER-PAGE outcomes (#197, optional on a decided C/NC/NA verdict): an object `{ "<audited page id>": { verdict: "C"|"NC"|"NA", justification, citations?, findings? } }`. Each page verdict passes the same gate as the run-level one, scoped to THAT page: every citation and finding names its capture (`.ultra11y/pages/<id>/dom.html`) or a source it declares. A page NC needs a run-wide NC. A page left unnamed keeps the run-wide verdict — there is no per-page `manual`: a page you cannot decide stays out of the map.',
    ],
    rule: "> Report NC only if a precise test of the active standard fails — cite it (`normativeRef`). A good practice without a normative test is a recommendation (`recommendations[]`, non-normative): each entry is an object `{ file, line, message, selector?, snippet? }` whose `file`/`line` are copied from the criterion's own evidence — a bare sentence is refused. A purely UX concern is neither.\n>\n> A `C` is cited the same way an NC is: name the evidence you cleared in `citations[]`. **A criterion presented with no evidence at all cannot be `C`** — record `manual` (`undecidable`), or `NA` only if the scope provably contains nothing the criterion is about. No harvested evidence is NOT that proof: a page with content always has a reading order, a focus order, text to space and a layout to reflow or rotate — an uncited NA is put on trial by `verify`.",
    then: "Then: `ultra11y verify --apply ADJUDICATE.todo.json --in <audit.json> --out <dir>` (fails if any verdict lacks its justification, citations, finding or reason).",
    evidence: "Evidence",
    classes: "distinct content classes",
    occurrences: "occurrences",
    pagesWord: "page(s)",
    on: "on",
    alsoAt: "also at",
    snippetLabel: "`snippet` to copy into the citation",
    renderedAvailable: (files: readonly CaptureFile[]): string =>
      `**THE RENDERED PAGE IS AVAILABLE.** This audit ingested page captures: the rendered page is on disk under \`.ultra11y/pages/<id>/\` — ${listFiles(files, CAPTURE_FILE_LABEL.en, "and")}. A needs-rendering criterion — information by colour, keyboard operability of a script, a pointer gesture — is decided FROM THOSE FILES: read them as you would read the source. \`needs-rendered-dom\` stays the right answer for a criterion no capture carries the subject of, and for that alone.`,
    nothingRendered: (ids: string[]): string =>
      `**NOTHING WAS RENDERED IN THIS SCOPE.** ${ids.length} criteria need a rendered page, and no page was snapshotted here: nobody can settle them from source, and \`needs-rendered-dom\` is the only honest answer for them. Render BEFORE adjudicating — \`ultra11y scan <url> --merge <audit.json>\` (or \`scan --sample\`) — then rebuild this worklist: the measurement closes most of them with no model in the loop, and so with no bill. Affected: ${ids.map((id) => `\`${id}\``).join(" · ")}`,
    briefContract:
      "> **VERDICT CONTRACT** — the fold is FAIL-CLOSED: a verdict missing its required field is refused, and its criterion goes back to « to assess » carrying the refusal. Record THIS criterion's verdict, here:",
    contractTitle: "# Verdict contract (ultra11y) — shared by every `adjudicate/<criterion>.md` brief",
    contractLead:
      "This file is written ONCE per worklist: every brief points here instead of repeating it. Read it before the first brief; its rules apply to every criterion.",
    sharedContract: (file: string) =>
      `> **VERDICT CONTRACT** — in \`${file}\` (next to the \`adjudicate/\` directory), shared by every criterion: read it ONCE before the first brief. The fold is FAIL-CLOSED: a verdict that breaks it is refused, and its criterion goes back to « to assess ». A \`normativeRef\` cites a test of THIS criterion (listed at the end of the brief), never a WCAG id.`,
    renderedHere:
      "> **THE RENDERED PAGE IS AVAILABLE for this criterion** — its evidence is anchored in captures (`.ultra11y/pages/<id>/`, files listed in the contract): decide from those files, `needs-rendered-dom` would be refused here.",
    perPage:
      "> **RULING PAGE BY PAGE.** An evidence line stands for a content CLASS: the same element rendered on several pages is listed once. Its `on …` mention gives every page the class appears on, as `<id>:<line>`. A page verdict cites THAT page's capture: `file` = `.ultra11y/pages/<id>/dom.html`, `line` = the line given, `snippet` omitted or copied from the representative (same content). A page missing from the `on …` mention does not carry that class. `also at` lists the other occurrences outside the captures (the source).",
    absenceRule:
      "> **AN NC SHAPED LIKE AN ABSENCE STILL HAS TO BE ANCHORED.** « There is no second navigation system », « there is no search engine », « no error message suggests the expected format »: an absence is OBSERVED somewhere. Cite the element and the page you observed it on — the `<nav>`, the `<header>`, the form — with its `file`, `line` and `snippet`. An NC with no `file` is refused exactly as surely as a `C` with no citations. And when the criterion's subject exists nowhere in the audited scope, the verdict is not `NC`: it is `NA`, with its justification.",
    incomplete: "INCOMPLETE READING — a C will be refused on this criterion",
    none: '**NO EVIDENCE WAS HARVESTED FOR THIS CRITERION.** A `C` will be REFUSED here however good the justification: the gate requires at least one citation and there is nothing to cite. Two answers are accepted, and they say different things — `NA`: nothing in the audited scope is concerned (no script, no document, no component of that kind); `manual` with `reason: "undecidable"`: the subject may exist, but nothing here lets you see it.',
    questions: "To verify manually",
    decide: "Decision rule",
    na: "Not applicable when",
    refs: "Normative references you may cite (this criterion's W3C techniques/failures)",
    packRefs: (name: string) => `Normative references you may cite (this criterion's own ${name} tests, and nothing else)`,
    packIntro: (name: string) =>
      `Active standard: **${name}**. The items below are ${name} criteria, not WCAG success criteria. A \`normativeRef\` MUST cite a test OF THE ITEM'S CRITERION (e.g. \`11.2.1\`) — a WCAG id looks alike but denotes an unrelated test and will be rejected.`,
    packTests: (name: string, id: string) => `${name} ${id} tests to rule on`,
    methodology: "Official test methodology",
    touched: "the harvested source carries this mechanism",
    touchedLegend:
      "« ⬤ » marks the tests whose MECHANISM appears in the harvested source (the tag or attribute the test itself names). It is a reading aid, not a verdict: **an unmarked test asserts nothing** — it is still yours to rule on, and plenty of tests are about something other than markup (a visible label, an adjacent button, a behaviour).",
    inheritedDecide: (sc: string) =>
      `Decision rule (inherited from WCAG success criterion ${sc}, which asks a broader question — the standard's own text prevails)`,
    protocolSection: "Decision protocol inherited from WCAG",
    protocolLead: (name: string, id: string) =>
      `The protocols of the WCAG success criteria ${name} ${id} maps onto: a complement for running the review, which often asks a broader question. The tests and methodology above prevail and alone ground the verdict.`,
    inheritedComplement: (sc: string) => `WCAG success criterion ${sc}`,
    officialSource: (name: string, id: string) => `Official text of ${name} criterion ${id}`,
    webLookup:
      "The text above is the standard's own, and it is what decides. If a wording stays ambiguous and you have a web tool, you MAY consult the official page above to settle it — never to contradict it, never to widen a test, and a web page is never a `normativeRef`: only the normative references listed below are.",
    technicalNote: "Technical note",
    particularCases: "Particular cases",
    rulings: (name: string) => `How the ${name} text settles this criterion's recurring cases`,
    glossary: "Terms the standard defines",
    neighbours: "Does this observation belong here?",
    neighboursLead: () =>
      `an observation of absence or of malformed markup belongs to the « mechanical » criterion below, a judgement of relevance to the « judgment » one. A reading aid: it excuses no test of THIS criterion.`,
    roleMechanical: "mechanical — existence / form",
    roleJudgment: "judgment — relevance",
    pagesNote: (pages: readonly { id: string; name: string; url: string }[], all = false): string => {
      const shown = pages
        .slice(0, all ? pages.length : 8)
        .map((p) => `${p.id} — ${p.name} (${p.url})`)
        .join(", ");
      return `**Audited pages (usable as \`pages\` keys)**: ${shown}${!all && pages.length > 8 ? `, … +${pages.length - 8}` : ""}`;
    },
  },
} as const;

// SC-keyed adjudication protocol (src/data/adjudication.json, built by
// scripts/build-adjudication.mjs): for every criterion the static engine cannot settle, the
// rule that decides Conforming vs Non-conforming, when NA is legitimate, and the concrete
// questions that get you there. Rendered per residual item in both languages — a criterion
// handed to the agent with no stated decision rule is where an audit turns into an opinion.
// The dataset itself lives in src/adjudication-data.ts, so a criterion lookup can read the
// decision protocol without importing this module's engine dependencies.

/** Cap on techniques listed per criterion: 1.1.1 alone carries 52, which would bury the
 *  decision rule under a wall of ids. The full list stays in `criteria <sc>`. */
const MAX_REFS = 12;

/** Fixed prose of references/adjudication.md, per language. The per-criterion protocol,
 *  the severity rubric and the pack ruling notes carry their own fr/en text.
 *
 *  ORGANISED BY RGAA CRITERION (#230). The page used to walk the 52 WCAG success criteria the
 *  engine cannot decide, under WCAG guideline headings, while RGAA has been the only standard a
 *  report shows since 9.0 and every brief is an RGAA criterion. It now follows the referential:
 *  one section per theme, one entry per criterion, carrying what that criterion's brief carries
 *  beside its own text — its citable tests, its ruling notes, and the protocols of the WCAG
 *  success criteria it maps onto. */
const ADJUDICATION_REF_TEXT = {
  en: {
    header:
      "<!-- GENERATED from src/data/adjudication.json, src/adjudication-rulings.ts and the RGAA pack by `pnpm run build:adjudication` — do not edit by hand. -->",
    title: "# Deciding the criteria the engine hands you",
    intro: (name: string, criteria: number, withProtocol: number, scs: number) => [
      `${name} has ${criteria} criteria. Each one the engine cannot settle on its own comes back in`,
      "`ADJUDICATE.md` with a brief of its own: its numbered tests, the standard's official test",
      "methodology under each test, the glossary terms they cite, and its evidence. That text is the",
      "rule: a verdict rests on it, and on nothing else.",
      "",
      "This page gathers, criterion by criterion, what each brief carries beside it: the citable tests,",
      `the ruling notes on the recurring cases, and — for the ${withProtocol} criteria that map onto one of the`,
      `${scs} WCAG success criteria the engine cannot decide — the decision protocol of that success`,
      "criterion (what makes it conforming, when `NA` is legitimate, the questions that get you there).",
      "A protocol is printed in full under the first criterion that inherits it, and referred to after.",
      "It is a complement for running the review: a success criterion often asks a broader question than",
      "the criterion mapped onto it, and the standard's own text prevails.",
      "",
      "It is the same dataset `verify --manual` loads into `ADJUDICATE.md`, so the worklist and",
      "this page can never disagree. Three rules govern every verdict:",
      "",
      "- **A non-conformity must cite a normative test that resolves** — one of the criterion's",
      "  numbered tests; `verify --apply` rejects a `normativeRef` that does not exist.",
      "- **A good practice with no failing test is a recommendation**, not a non-conformity — it",
      "  never flips a criterion, never enters the conformance rate.",
      "- **A decided verdict may settle each page of the audit** (#197): an optional `pages` map",
      "  keyed by audited page id carries per-page outcomes, each passing the same fail-closed gate",
      "  scoped to that page — every citation and finding names the page's own capture or a source",
      "  it declares. A page `NC` needs a run-wide `NC`. A page left unnamed keeps the run-wide",
      "  verdict; a page whose subject is clean gets its own `C`, a page whose subject fails its own `NC`.",
    ],
    theme: (n: number, title: string) => `## Theme ${n} — ${title}`,
    tests: "**Citable tests.**",
    rulings: "**Ruling notes.**",
    inherited: (sc: string, title: string) => `**Inherited protocol — WCAG success criterion ${sc} (${title}).**`,
    seeAbove: (sc: string, title: string, first: string) => `**Inherited protocol — WCAG success criterion ${sc} (${title}):** see ${first}.`,
    decide: "**Decide.**",
    na: "**Not applicable when.**",
    ask: "**Ask.**",
    severityTitle: "## Severity",
    severityLead: "Every NC finding carries a `severity`. The rubric is this tool's — the standards rule conformity, not severity:",
    severityTail: [
      "A defect observed at the same anchor under two criteria keeps ONE severity, the highest, not one per",
      "criterion — the fold warns when it is charged twice. A recommendation is never above `mineur`: a",
      "defect that leaves no access fails a test, and is an NC.",
    ],
    grounds: "**Grounds.**",
  },
  fr: {
    header:
      "<!-- GÉNÉRÉ depuis src/data/adjudication.json, src/adjudication-rulings.ts et le pack RGAA par `pnpm run build:adjudication` — ne pas modifier à la main. -->",
    title: "# Trancher les critères que le moteur vous confie",
    intro: (name: string, criteria: number, withProtocol: number, scs: number) => [
      `Le ${name} compte ${criteria} critères. Chacun de ceux que le moteur ne peut pas trancher seul revient`,
      "dans `ADJUDICATE.md` avec son propre brief : ses tests numérotés, la méthodologie de test officielle",
      "du référentiel sous chaque test, les termes du glossaire qu’ils citent, et ses preuves. Ce texte",
      "est la règle : un verdict repose sur lui, et sur rien d’autre.",
      "",
      "Cette page rassemble, critère par critère, ce que chaque brief porte à côté : les tests citables,",
      `les notes de décision sur les cas récurrents et — pour les ${withProtocol} critères rattachés à l’un des`,
      `${scs} critères de succès WCAG que le moteur ne peut pas décider — le protocole de décision de ce`,
      "critère de succès (ce qui le rend conforme, quand `NA` est légitime, les questions qui y mènent).",
      "Un protocole est donné en entier sous le premier critère qui en hérite, puis renvoyé.",
      "C’est un complément pour mener l’examen : un critère de succès pose souvent une question plus",
      "large que le critère qui lui est rattaché, et le texte du référentiel prime.",
      "",
      "C’est le même jeu de données que `verify --manual` charge dans `ADJUDICATE.md` : la liste de",
      "travail et cette page ne peuvent jamais diverger. Trois règles gouvernent chaque verdict :",
      "",
      "- **Une non-conformité doit citer un test normatif qui se résout** — l’un des tests numérotés",
      "  du critère ; `verify --apply` rejette un `normativeRef` qui n’existe pas.",
      "- **Une bonne pratique sans test en échec est une recommandation**, pas une non-conformité — elle",
      "  ne fait jamais basculer un critère et n’entre jamais dans le taux de conformité.",
      "- **Un verdict peut statuer sur chaque page de l’audit** (#197) : une table `pages`",
      "  facultative, indexée par identifiant de page auditée, porte des résultats par page, chacun",
      "  passant le même contrôle fermé par défaut, restreint à cette page — chaque citation et chaque",
      "  constat nomme la capture propre de la page ou une source qu’elle déclare. Un `NC` de page exige",
      "  un `NC` global ; un verdict global `manual` peut trancher ses pages en `C` ou `NA` (#231). Un",
      "  `NA` de page sans preuve du critère cite la capture de la page là où l’absence a été constatée,",
      "  et `notShownHere` nomme un constat global ancré sur la page mais qui n’y est pas affiché",
      "  (`references/judgment.md`). Une page non nommée garde le verdict global ; une page dont le",
      "  sujet est sain reçoit son propre `C`, une page dont le sujet échoue son propre `NC`.",
    ],
    theme: (n: number, title: string) => `## Thématique ${n} — ${title}`,
    tests: "**Tests citables.**",
    rulings: "**Notes de décision.**",
    inherited: (sc: string, title: string) => `**Protocole hérité — critère de succès WCAG ${sc} (${title}).**`,
    seeAbove: (sc: string, title: string, first: string) => `**Protocole hérité — critère de succès WCAG ${sc} (${title}) :** voir ${first}.`,
    decide: "**Trancher.**",
    na: "**Non applicable quand.**",
    ask: "**Se demander.**",
    severityTitle: "## Gravité",
    severityLead:
      "Chaque constat NC porte une `severity`. Le barème est celui de cet outil — les référentiels statuent sur la conformité, pas sur la gravité :",
    severityTail: [
      "Un défaut observé au même ancrage sous deux critères garde UNE seule gravité, la plus haute, pas une par",
      "critère — l’agrégation avertit quand il est compté deux fois. Une recommandation n’est jamais au-dessus",
      "de `mineur` : un défaut qui ne laisse aucun accès fait échouer un test, et c’est une NC.",
    ],
    grounds: "**Fondements.**",
  },
} as const;

/** The pack references/adjudication.md is organised by — RGAA, the only standard a report
 *  shows since 9.0. */
const ADJUDICATION_REF_PACK = "rgaa";

/** Render the per-criterion decision reference (skills/ultra11y/references/adjudication.md),
 *  one entry per RGAA criterion. Generated from the same datasets the briefs use — the pack,
 *  the SC protocols and the ruling notes — so the page an agent reads and the prompt it
 *  answers can never drift. */
export function renderAdjudicationReference(lang: Lang = "en"): string {
  const t = ADJUDICATION_REF_TEXT[lang];
  const pack = loadPack(ADJUDICATION_REF_PACK);
  const name = `${pack.name} ${pack.baseVersion}`;
  const rulingsOf = PACK_RULINGS[pack.key] ?? {};
  const mapped = new Set(pack.criteria.flatMap((c) => c.wcag.filter((sc) => ADJUDICATION[sc])));
  const withProtocol = pack.criteria.filter((c) => c.wcag.some((sc) => ADJUDICATION[sc])).length;
  const out: string[] = [];
  out.push(t.header, "");
  out.push(t.title, "");
  out.push(...t.intro(name, pack.criteria.length, withProtocol, mapped.size), "");
  // The first criterion that prints each SC's protocol in full; the others point back to it.
  const firstAt = new Map<string, string>();
  for (const theme of pack.themes) {
    const criteria = pack.criteria.filter((c) => c.theme === theme.number);
    if (!criteria.length) continue;
    out.push(t.theme(theme.number, localize(pack, theme.name, lang)), "");
    for (const c of criteria) {
      out.push(`### ${pack.name} ${c.id} — ${plainTest(localize(pack, c.titlePlain, lang))}`, "");
      const tests = Object.keys(c.tests ?? {});
      if (tests.length) out.push(`${t.tests} ${tests.map((k) => `\`${c.id}.${k}\``).join(", ")}`, "");
      const ruling = rulingsOf[c.id];
      if (ruling) {
        out.push(t.rulings, "");
        for (const n of ruling.notes) out.push(`- ${n[lang]}`);
        out.push("", `${t.grounds} ${ruling.grounds.map((g) => `« ${plainTest(g)} »`).join(" · ")}`, "");
      }
      for (const sc of c.wcag) {
        const protocol = ADJUDICATION[sc];
        if (!protocol) continue;
        const title = scTitle(sc, lang) ?? getSC(sc)?.title ?? sc;
        const first = firstAt.get(sc);
        if (first) {
          out.push(t.seeAbove(sc, title, `${pack.name} ${first}`), "");
          continue;
        }
        firstAt.set(sc, c.id);
        out.push(t.inherited(sc, title), "", `${t.decide} ${protocol.decide[lang]}`, "");
        if (protocol.na) out.push(`${t.na} ${protocol.na[lang]}`, "");
        if (protocol.questions.length) {
          out.push(t.ask, "");
          for (const q of protocol.questions) out.push(`- ${q[lang]}`);
          out.push("");
        }
      }
    }
  }
  // THE SEVERITY RUBRIC — the same text the briefs carry, so this page and the worklist cannot
  // disagree on it either.
  out.push(
    t.severityTitle,
    "",
    t.severityLead,
    "",
    ...(Object.entries(SEVERITY_RUBRIC) as [string, { fr: string; en: string }][]).map(([k, v]) => `- **\`${k}\`** — ${v[lang]};`),
    "",
    ...t.severityTail,
    "",
  );
  return out.join("\n");
}

// A criterion's tests refer constantly to normatively-defined terms
// (`[alternative textuelle](#alternative-textuelle-image)`). The definitions live in the
// pack's glossary — 119 entries for RGAA — which nothing used to read. Attaching the ones
// THIS criterion's tests actually cite makes the item self-sufficient: the agent no longer
// has to guess what the standard means by "image porteuse d'information".
// EVERY CITED TERM, AND EVERY ONE WHOLE (#182). The block used to keep the first five terms
// and cut each definition at 420 characters, mid-note — and the sentence cut was, again and
// again, the one the verdict turns on: 11.5's « lorsque les intitulés de label ne sont pas
// suffisants », 9.3's Note 3 « toutes les listes ne nécessitent pas obligatoirement une
// structure de liste », 7.4's « Un changement de contenu n'est pas toujours… ». A term cited
// only by a particular case or a technical note (6.1's « ambigu pour tout le monde ») fell
// past the five-term cap altogether. A definition is normative text: printed in part it says
// something the standard does not, so it is printed in full or not at all.
//
// No total cap either: `glossaryAnchorsOf` returns exactly the terms the criterion's tests,
// technical notes and particular cases cite, deduplicated — none of them is optional, so
// there is no lower-priority term to drop. On RGAA the heaviest criterion (1.3) carries
// twelve terms and about 12 KB of definitions; that is the price of a correct verdict.

// `glossaryAnchorsOf` now lives in src/standards/pack.ts, next to the glossary it reads —
// the criteria lookup needs it too, and should not
// have to import the adjudication engine to get at a pure function over a criterion.
// Re-exported here because it was part of this module's surface.
export { glossaryAnchorsOf };

/** « This observation may belong next door. » — rendered from `siblingCriteria`, which derives
 *  the pair from the pack's own data (same theme, shared success criterion, opposite sides of
 *  the mechanical/judgment line).
 *
 *  Deliberately printed BEFORE the numbered tests: the point is to be read while deciding
 *  which criterion the observation belongs to, not after one has been chosen. Like the ⬤
 *  marker it is a reading aid and says so — it never asserts that a verdict is wrong, only
 *  where the adjacent question lives. Nothing is emitted for a criterion with no neighbour. */
function siblingBlock(pack: StandardPack, id: string, lang: Lang, s: (typeof T)[Lang]): string[] {
  const sibs = siblingCriteria(pack, id, lang);
  if (!sibs.length) return [];
  const out: string[] = [`> **${s.neighbours}** — ${s.neighboursLead()}`, ""];
  for (const sib of sibs) out.push(`- \`${sib.id}\` — ${plainTest(sib.title)} _(${sib.role === "mechanical" ? s.roleMechanical : s.roleJudgment})_`);
  out.push("");
  return out;
}

function glossaryBlock(pack: StandardPack, crit: PackCriterion | undefined, lang: Lang): string[] {
  const anchors = glossaryAnchorsOf(crit);
  if (!anchors.length) return [];
  const s = T[lang];
  const out: string[] = [`> **${s.glossary}**`, ""];
  let any = false;
  for (const a of anchors) {
    const entry = resolveGlossary(pack.key, a);
    if (!entry) continue;
    any = true;
    const body = entry.body.replace(/\s+/g, " ").trim();
    out.push(`- **${entry.title}** — ${body}`);
  }
  out.push("");
  return any ? out : [];
}

/** WHERE THE CRITERION IS PUBLISHED, and what a web lookup is allowed to do with it.
 *
 *  The URL is a FACT and is always rendered: it names the page the vendored text was derived
 *  from, which is as useful to a human reviewing a brief as to a model. The invitation to go
 *  read it is not a fact but an instruction, and it is only true where a web tool exists —
 *  in CI the adjudicator holds Read/Grep/Glob/Edit/Write and nothing else, and proposing a
 *  tool it cannot call costs turns it needs for the many criteria in front of it. So the
 *  sentence is gated on `web` and the caller decides (see `--web` / `--no-web`).
 *
 *  What the sentence says matters as much as when it appears: the vendored text decides, a
 *  lookup may only lift an ambiguity, and no web page is ever a `normativeRef` — the gate
 *  would refuse one anyway, and this is where the refusal is explained rather than met. */
/** THE MARKUP A NUMBERED TEST IS WRITTEN ABOUT, read off the test's own wording.
 *
 *  RGAA tests name their mechanism in code spans, and those are the only code spans in the
 *  sentence: « Chaque balise `<label>` permet-elle… », « Chaque étiquette implémentée via
 *  l'attribut WAI-ARIA `aria-label`… », « Chaque bouton de type `image` (balise `<input>` avec
 *  l'attribut `type="image"`) ». The standard therefore already says, per test, what to look
 *  for — no table mapping 258 tests onto anything has to be curated, and none can go stale
 *  when DINUM edits a test.
 *
 *  Three shapes are recognised and everything else is ignored: `<tag>` → the tag,
 *  `attr="value"` → the attribute and, for the value-bearing ones, `attr=value`, and a bare
 *  hyphenated attribute (`aria-labelledby`, `autocomplete`). A span whose value is a family
 *  rather than a literal (`type="image/…"`) keeps only its attribute name.
 *
 *  Deliberately not exhaustive. A test whose subject is prose — « un intitulé visible », « un
 *  bouton adjacent » — yields nothing, and yields nothing rather than a guess. */
export function testMarkupTokens(lines: readonly string[]): string[] {
  const out = new Set<string>();
  for (const line of lines) {
    for (const m of line.matchAll(/`([^`]+)`/g)) {
      const span = (m[1] ?? "").trim();
      const tag = /^<\s*([a-zA-Z][a-zA-Z0-9-]*)\s*\/?>$/.exec(span);
      if (tag?.[1]) {
        out.add(tag[1].toLowerCase());
        continue;
      }
      const pair = /^([a-zA-Z-]+)\s*=\s*["“]?([^"”]*)["”]?$/.exec(span);
      if (pair?.[1]) {
        const name = pair[1].toLowerCase();
        const value = (pair[2] ?? "").trim().toLowerCase();
        out.add(name);
        if (value && !value.includes("…") && !value.includes("...")) out.add(`${name}=${value}`);
        continue;
      }
      if (/^[a-z]+(-[a-z]+)+$/.test(span)) out.add(span.toLowerCase());
    }
  }
  return [...out];
}

function sourceBlock(s: (typeof T)[Lang], name: string, id: string, url: string | undefined, web: boolean): string[] {
  if (!url) return [];
  const out = [`> **${s.officialSource(name, id)}** — ${url}`, ""];
  if (web) out.push(`> ${s.webLookup}`, "");
  return out;
}

/** The pack's own implementation guidance for this criterion (before/after examples). Used by
 *  `prd`/`auditor` for NC units only — a `manual` criterion never reached it, which is exactly
 *  the criterion an adjudicator is looking at. */
function packGuidanceBlock(standard: StandardId, criterionId: string, lang: Lang): string[] {
  const entries = guidanceForCriterion(standard, criterionId);
  if (!entries.length) return [];
  return guidanceExampleBlock(entries, lang);
}

/** Strip a test's glossary cross-references down to their visible label:
 *  `[alternative textuelle](#alternative-textuelle-image)` → `alternative textuelle`. The
 *  definitions themselves are attached separately (see `glossaryBlock`). */
function plainTest(s: string): string {
  return s.replace(/\[([^\]]+)\]\(#[^)]*\)/g, "$1");
}

/** `preamble: false` renders the criterion sections with a COMPRESSED contract instead of the
 *  full preamble.
 *
 *  The full preamble names the file to write into (`ADJUDICATE.todo.json`) and the shell command
 *  to fold with, and both are wrong on a per-criterion brief: the CI adjudicator has no shell and
 *  is told not to open that file. That is why the briefs used to carry no preamble at all — and
 *  it went one step too far. The RULES are not instructions about files; they are the definition
 *  of a valid verdict, and dropping them left the CI adjudicator ruling without ever being shown
 *  what the gate would refuse. So `preamble: false` now keeps the verdict vocabulary, the
 *  grounding rule, the absence rule and the pack warning, and drops only the two lines that were
 *  ever really harness-specific. */
export function formatAdjudication(
  items: AdjudicationItem[],
  lang: Lang = "en",
  standard: StandardId = CORE,
  opts: {
    preamble?: boolean;
    contract?: boolean;
    /** The file the run-wide contract was written to ONCE (`writeAdjudicationContract`). Set,
     *  the brief carries a one-line pointer to it instead of the contract, the pack warning, the
     *  capture inventory and the page list — see `writeAdjudication`. */
    sharedContract?: string;
    cwd?: string;
    unrendered?: string[];
    web?: boolean;
    /** `false` drops the inherited WCAG decision protocols a pack criterion's brief closes on
     *  (#230). Only the context-budget test sets it, to bill that section apart from the body. */
    protocols?: boolean;
    pages?: { id: string; name: string; url: string }[];
  } = {},
): string {
  const s = T[lang];
  // THE CONTRACT, ONCE PER WORKLIST (#222). Repeated in each of the 102 briefs of a full RGAA
  // run, the run-wide blocks — verdict contract, pack warning, capture inventory, page list —
  // were ~6.5 KB a brief and ~38 % of what the briefs weighed. They do not depend on the
  // criterion, so `writeAdjudication` writes them once (`ADJUDICATE.contract.md`) and each
  // brief carries a pointer — plus the two facts that ARE the criterion's own: whether its
  // evidence sits in a capture, and whether it needs a render nobody ran.
  const shared = opts.sharedContract !== undefined && opts.contract !== false;
  // Display only — the gate always reads the complete sibling set.
  const { showAlsoAt: shown } = adjudicationLimits(opts.cwd);
  const pack = isCore(standard) ? undefined : loadPack(standard);
  // THE CONTRACT TRAVELS WITH THE BRIEF.
  //
  // `preamble: false` used to mean "no contract at all". That became a defect the day CI started
  // telling its adjudicator to read ONLY `adjudicate/<criteriaId>.md`: the verdict vocabulary,
  // the C-needs-citations / NC-needs-a-file rule and the pack's `normativeRef` warning all lived
  // in the preamble of the one file the agent is explicitly forbidden to open. Measured on run
  // 32385981037 (Haiku, RGAA, 3 passes over tests/fixtures/realworld): 12.1 and 12.5 came back
  // NC with no `file`, 11.11 and 11.12 came back `needs-rendered-dom` on capture-anchored
  // evidence — four gate refusals, and all four of them rules the brief never carried. The
  // adjudicator was not ignoring the contract; it had never been shown one.
  //
  // So a per-criterion brief now opens with the same contract, compressed: the four verdicts,
  // the grounding rule and the absence rule. The two notes below are keyed on THESE items, so a
  // one-item brief gets the note when its own evidence earns it, and stays silent otherwise.
  //
  // AND `contract: false` IS THE ONE CASE WHERE IT MUST NOT. A backend that sends
  // `verdictSystemPrompt()` has already stated every one of these clauses — they come from the
  // same source, src/verdict-rules.ts — so repeating them in the brief buys nothing and is paid
  // for once per criterion. Measured on a full RGAA worklist at `--grain criterion`: 2 144
  // characters × 81 criteria = 174 KB, 28% of everything the pass sends. No caller sets it now:
  // the headless `judge`, the only one that provably shipped a system prompt, was removed. The
  // on-disk briefs, `verify --manual` and the emitted contracts are read with no system prompt at
  // all, and for them the contract stays exactly where it is.
  const out: string[] = shared
    ? [s.sharedContract(opts.sharedContract!), ""]
    : opts.contract === false
      ? []
      : opts.preamble === false
        ? [s.briefContract, "", ...s.verdicts, "", s.rule, "", s.absenceRule, "", `> ${severityRubricLine(lang)}`, ""]
        : [s.title, "", s.intro, "", ...s.verdicts, "", s.rule, "", s.absenceRule, "", `> ${severityRubricLine(lang)}`, "", s.then, ""];
  if (shared) {
    if (items.some((it) => it.evidence.some((e) => isSnapshotFile(e.file)))) out.push(s.renderedHere, "");
    if (opts.unrendered?.length) out.push(`> ${s.nothingRendered(opts.unrendered)}`, "");
  } else out.push(...runWideNotes(items, lang, pack, opts));
  out.push(...criterionSections(items, lang, standard, pack, opts, shown));
  return out.join("\n");
}

/** The notes that hold for the whole run, not for one criterion: the capture inventory, the
 *  unrendered residue, the pack warning, the page ids — and, in the shared contract, the
 *  per-page citation rule. */
function runWideNotes(
  items: AdjudicationItem[],
  lang: Lang,
  pack: ReturnType<typeof loadPack> | undefined,
  opts: { cwd?: string; unrendered?: string[]; pages?: { id: string; name: string; url: string }[] },
  allPages = false,
): string[] {
  const s = T[lang];
  const out: string[] = [];
  // THE RENDERED PAGE, WHEN THERE IS ONE.
  //
  // A `needs-rendering` criterion used to arrive with one instruction — answer
  // `needs-rendered-dom`, let `scan` deal with it — and on an audit that has just ingested
  // thirty-five snapshots that is simply untrue: the rendered DOM is on disk, with its computed
  // styles, its boxes and its accessibility tree. Measured on a real run, 3.1, 7.3 and 12.9 came
  // back « needs a rendered DOM » while `.ultra11y/pages/` held the very captures that settle
  // them. No budget fixes that; the tool was telling the adjudicator to give up.
  //
  // Keyed on the harvest itself rather than on a flag: if an anchor points into a capture, the
  // capture is there. On a source-only audit the note stays silent, because there
  // `needs-rendered-dom` IS the correct answer and saying otherwise would invite a guess.
  // Keyed on the items in hand, so it is correct on a one-criterion brief too: the gate refuses
  // `needs-rendered-dom` exactly when THAT criterion's own evidence is capture-anchored, and this
  // is the same predicate. Before, the note only ever reached the combined document.
  //
  // And it names only the files that are THERE (#131): every brief used to promise an
  // `axtree.json` that no capture path writes, so the adjudicator went looking for a file that
  // does not exist. What a capture holds depends on its producer.
  if (items.some((it) => it.evidence.some((e) => isSnapshotFile(e.file)))) {
    out.push(
      `> ${s.renderedAvailable(
        captureFilesPresent(
          items.flatMap((it) => it.evidence.map((e) => e.file)),
          opts.cwd,
        ),
      )}`,
      "",
    );
  }
  // AND WHEN THERE IS NONE, SAY SO — with the ids, and with the command that closes them.
  //
  // The note above fires on what the harvest CONTAINS; this one on what the run never
  // produced (`unrenderedResidual`). They are mutually exclusive by construction, and the
  // silence between them was what let a $24.90 cascade spend three passes discovering that
  // nothing had been rendered. Opt-in on the caller's side so a brief rendered without an
  // audit in hand (a per-criterion sheet, a test) stays byte-identical.
  if (opts.unrendered?.length) {
    out.push(`> ${s.nothingRendered(opts.unrendered)}`, "");
  }
  // The pack warning belongs in EVERY brief, not only the combined one: `normativeRef` is
  // per-criterion, and a WCAG id looks so much like an RGAA one that the mistake is the default.
  if (pack) out.push(`> ${s.packIntro(pack.name)}`, "");
  // THE PAGE IDS, SAID ONCE (#197): a `pages` map is keyed by audited page id, and an
  // adjudicator guessing an id ("contact" vs "contact-us") is a refusal for a spelling. The
  // worklist JSON carries the same list in its header; this line is the readable form of it,
  // one line so it lands on every per-criterion brief without swelling each one.
  if (opts.pages?.length) out.push(`> ${s.pagesNote(opts.pages, allPages)}`, "");
  return out;
}

/** The decision protocols of the WCAG success criteria a pack criterion maps onto, each
 *  headed by `label(sc)` so the brief always says where the rule was borrowed from. */
function inheritedProtocolLines(protocols: InheritedProtocol[], s: (typeof T)[Lang], label: (sc: string) => string): string[] {
  const out: string[] = [];
  for (const p of protocols) {
    out.push(`> **${label(p.sc)}** — ${p.decide}`, "");
    if (p.na) out.push(`> **${s.na}** — ${p.na}`, "");
    if (p.questions.length) {
      out.push(`> ${s.questions}:`, "");
      for (const q of p.questions) out.push(`- ${q}`);
      out.push("");
    }
  }
  return out;
}

/** The sections of the criteria themselves: one `##` block per item. */
function criterionSections(
  items: AdjudicationItem[],
  lang: Lang,
  standard: StandardId,
  pack: ReturnType<typeof loadPack> | undefined,
  opts: { cwd?: string; web?: boolean; protocols?: boolean },
  shown: number,
): string[] {
  const s = T[lang];
  const out: string[] = [];
  for (const it of items) {
    out.push(`## ${pack ? `${pack.name} ` : ""}${it.criteriaId}${it.title ? ` — ${it.title}` : ""}  _(${it.automatability})_`);
    if (it.previousReview?.trim()) {
      out.push(
        "",
        lang === "fr"
          ? `> **Objection de la contre-expertise précédente — à revérifier, pas à appliquer** — la contre-expertise est un autre lecteur, pas un arbitre : son texte ci-dessous est une affirmation, qui peut être fausse. Revérifiez-la contre les définitions du référentiel et les évidences citées, et ne changez de verdict que si elles lui donnent raison. Objection : ${it.previousReview.trim()}`
          : `> **Objection from the previous adversarial review — re-check it, do not apply it** — the review is another reader, not a ruling: its text below is a claim, and it may be wrong. Re-check it against the standard's definitions and the cited evidence, and change the verdict only if they bear it out. Objection: ${it.previousReview.trim()}`,
        "",
      );
    }
    if (it.signals?.length) {
      out.push(
        "",
        lang === "fr"
          ? "> **Signaux automatiques à adjudicer** — ces constats sont non conclusifs : ils ne valent pas NC sans lecture du test RGAA et de ses alternatives/cas particuliers."
          : "> **Automatic signals to adjudicate** — these observations are non-conclusive: they are not NC until the standard test, alternatives and particular cases have been read.",
        "",
      );
      for (const signal of it.signals) {
        const refs = signal.tests.map((test) => `${it.criteriaId}.${test}`).join(", ");
        out.push(
          `- \`${signal.ruleId}\` → ${refs || it.criteriaId} — \`${signal.file}:${signal.line}\`${signal.selector ? ` (\`${signal.selector}\`)` : ""}: ${signal.message}`,
        );
        if (signal.snippet?.trim()) out.push(`  - \`${signal.snippet.trim().replace(/\s+/g, " ").slice(0, SNIPPET_SHOWN)}\``);
      }
      out.push("");
    }
    const pop = it.population;
    const popNote = pop
      ? ` — ${pop.classes} ${s.classes}, ${pop.occurrences} ${s.occurrences}${pop.pages ? `, ${pop.pages} ${s.pagesWord}` : ""}${it.evidenceComplete === false ? ` ⚠ ${s.incomplete}` : ""}`
      : "";
    out.push("", `> ${s.evidence} (${it.evidence.length}${it.evidenceTruncated ? ` / ${it.evidenceTruncated.total}` : ""})${popNote}:`, "");
    if (!it.evidence.length) out.push(s.none, "");
    else {
      for (const e of it.evidence) {
        // EVERY PAGE OF THE CLASS, AS `<id>:<line>` (#222). A class merged across pages is cited
        // page by page at its own capture, so the brief has to name each one — the old « on » list
        // stopped at four pages and the capped `alsoAt` at eight anchors, which on a 28-page run
        // hid most of the pages a page verdict needs. Uncapped, and compact: the capture path is
        // the same for every page (`.ultra11y/pages/<id>/dom.html`) and is stated once in the
        // contract. Anchors outside the captures (the source) keep the capped `alsoAt`.
        const onPages = [e.file, ...(e.alsoAt ?? [])]
          .map((a, i) => (i === 0 ? { file: a, line: String(e.line) } : { file: a.slice(0, a.lastIndexOf(":")), line: a.slice(a.lastIndexOf(":") + 1) }))
          .flatMap(({ file, line }) => {
            const page = pageOfDoc(file);
            return page !== undefined ? [`${page}:${line}`] : [];
          });
        const elsewhere = (e.alsoAt ?? []).filter((a) => pageOfDoc(a.slice(0, a.lastIndexOf(":"))) === undefined);
        const extra = [
          e.occurrences && e.occurrences > 1 ? `×${e.occurrences}` : "",
          onPages.length > 1 || (onPages.length === 1 && !isSnapshotFile(e.file))
            ? `${s.on} ${onPages.join(", ")}`
            : !onPages.length && e.pages?.length
              ? `${s.on} ${e.pages.slice(0, 4).join(", ")}${e.pages.length > 4 ? "…" : ""}`
              : "",
          elsewhere.length ? `${s.alsoAt} ${elsewhere.slice(0, shown).join(", ")}${elsewhere.length > shown ? "…" : ""}` : "",
        ]
          .filter(Boolean)
          .join(" ");
        out.push(`- \`${e.file}:${e.line}\` (\`${e.selector}\`)${extra ? ` [${extra}]` : ""}${e.note ? ` — ${e.note}` : ""}`);
        // THE SNIPPET, SHOWN AND NAMED.
        //
        // The contract asks a citation to carry one, and this brief used to end each line with
        // the harvester's NOTE — which for an image subject reads `<svg> alt="" aria-label=""
        // src=""`. That is markup-shaped, and it was the only markup-shaped string on the line.
        // Measured on a real run: the adjudicator copied it into 34 citations, each one a tag
        // glued to three empty attributes, and the fold refused every one — correctly, and
        // uselessly, because a citation that repeats a template proves nothing. The agent was
        // copying the only thing it had been given.
        //
        // Its own line, and labelled, so it cannot be read as more of the note. Bounded because
        // a rendered snapshot's markup can be long and this file is read by a model with a
        // context to spend.
        if (e.snippet?.trim()) {
          const snip = e.snippet.trim().replace(/\s+/g, " ").slice(0, SNIPPET_SHOWN);
          out.push(`  - ${s.snippetLabel} : \`${snip}${e.snippet.trim().length > SNIPPET_SHOWN ? "…" : ""}\``);
        }
      }
      out.push("");
    }
    // AN EXTERNAL VALIDATOR'S RESULT, WHEN ONE IS INSTALLED — beside the engine's document
    // checks, never in their place, and never as evidence (src/verapdf.ts). Absent veraPDF,
    // nothing is printed and the brief is what it always was.
    const pdfs = [...new Set(it.evidence.filter((e) => isPdfPath(e.file)).map((e) => e.file))];
    if (pdfs.length) out.push(...veraPdfBlock(pdfs, lang, opts.cwd));
    const crit = pack ? getCriterion(pack, it.criteriaId) : undefined;
    // THE DECISION RULE — the standard's own first, WCAG's only as a labelled fallback.
    //
    // `ADJUDICATION` is keyed by WCAG success criterion: 52 keys, all three-segment. A pack
    // criterion id has two, so this lookup could only ever miss under `--standard rgaa` —
    // and it did, on every RGAA criterion the audit handed over. The brief shipped
    // the numbered tests and no instrument for reading them.
    //
    // Under a pack the instrument is the standard's OWN méthodologie de test, rendered under
    // each test below: it says how THAT test is verified, in the referential's words. Only a
    // criterion that carries none falls back on the mapped SCs' protocols — and then it is
    // announced as inherited, because an SC routinely asks a broader question than the
    // criterion mapped onto it (RGAA 8.6 asks whether the page title is *relevant*; WCAG
    // 2.4.2 only that one exists). Same discipline as `resolveGuidance`, which never lets an
    // inherited example pass for the national standard's own doctrine.
    //
    // A criterion that DOES carry its methodology still gets the mapped SCs' protocols (#230),
    // further down: judgment.md promises every ADJUDICATE.md item its decision protocol, and the
    // questions (« what does the image CONTRIBUTE here? ») are how an auditor reaches a verdict
    // the methodology only states. Printed AFTER the standard's own text and labelled as a
    // complement it cannot override, never as the rule.
    const hasMethodology = !!crit?.methodology && Object.keys(crit.methodology).length > 0;
    const inherited = pack ? adjudicationForWcagRefs(crit?.wcag ?? [], lang) : [];
    if (pack) {
      if (!hasMethodology) out.push(...inheritedProtocolLines(inherited, s, s.inheritedDecide));
    } else {
      const protocol = ADJUDICATION[it.criteriaId];
      if (protocol) {
        out.push(`> **${s.decide}** — ${protocol.decide[lang]}`, "");
        if (protocol.na) out.push(`> **${s.na}** — ${protocol.na[lang]}`, "");
        if (protocol.questions.length) {
          out.push(`> ${s.questions}:`, "");
          for (const q of protocol.questions) out.push(`- ${q[lang]}`);
          out.push("");
        }
      }
    }
    // The references a NC on this criterion may legitimately cite. `verify --apply` rejects
    // a normativeRef that does not resolve, so what is proposed here MUST be what the gate
    // accepts — under a pack that is the criterion's own numbered tests, never a W3C
    // technique code (which the pack gate has always refused).
    if (pack) {
      const tests = crit?.tests ?? {};
      const openTests = new Set(it.testIds?.map((id) => id.slice(`${it.criteriaId}.`.length)) ?? []);
      const keys = Object.keys(tests).filter((key) => !openTests.size || openTests.has(key));
      // A DEFINITION IS READ BEFORE THE WORDING THAT USES IT. The glossary used to sit below
      // the tests, which is backwards for any criterion whose applicability turns on a defined
      // term — and RGAA 5.1 turns on nothing else: « tableau de données complexe » means one
      // whose headers are NOT confined to the first row and/or first column, and a cheap
      // adjudicator read that inside out and called a table complex for meeting the simple
      // case. The definition cannot be printed under the test that depends on it.
      out.push(...glossaryBlock(pack, crit, lang));
      out.push(...siblingBlock(pack, it.criteriaId, lang, s));
      if (keys.length) {
        // WHICH TESTS THE HARVEST ACTUALLY TOUCHES — additive, and only ever additive.
        //
        // RGAA 11.2 asks the same question six times over six labelling mechanisms; on a page
        // that labels every field with `<label>`, four of those tests are about markup that
        // exists nowhere in scope, and the brief used to present all six identically. The
        // marker is computed by intersecting the markup the TEST names (read off its own
        // wording) with the markup the HARVEST found (read off the parsed source) — both
        // facts, neither a judgement.
        //
        // It can only ADD attention. An unmarked test is never called inapplicable: the
        // legend says so outright, because the one unrecoverable error here would be an
        // adjudicator skipping a test that does apply and publishing a false conformity in a
        // legal deliverable. So a missed mechanism costs a marker, never a verdict.
        const found = new Set(it.markup ?? []);
        const touched = new Map<string, boolean>();
        for (const k of keys) {
          const wanted = testMarkupTokens(tests[k] ?? []);
          touched.set(k, wanted.length > 0 && wanted.some((tok) => found.has(tok)));
        }
        const anyTouched = [...touched.values()].some(Boolean);
        out.push(`> **${s.packTests(pack.name, it.criteriaId)}**`, "");
        if (anyTouched) out.push(`> ${s.touchedLegend}`, "");
        for (const k of keys) {
          const lines = tests[k] ?? [];
          // A RGAA test can carry sub-conditions ("… vérifie-t-il ces conditions ?" followed
          // by the list). Number the test once and indent its conditions, rather than
          // repeating the id and reading like N separate tests.
          const mark = anyTouched && touched.get(k) ? ` ⬤ _(${s.touched})_` : "";
          out.push(`- \`${it.criteriaId}.${k}\`${mark} ${plainTest(lines[0] ?? "")}`);
          for (const line of lines.slice(1)) out.push(`  - ${plainTest(line)}`);
          // AND HOW THAT TEST IS ACTUALLY RUN, in the standard's own words. The test states
          // what is required; this states the procedure — find these elements, check this of
          // each, and the test passes iff. It is the instrument a country-standard criterion
          // used to lack entirely, and it belongs under its own test rather than in a block
          // of its own: eight procedures listed apart from the eight tests they belong to is
          // a matching exercise nobody should have to do while ruling.
          const method = crit?.methodology?.[k];
          // ALWAYS WHOLE (#230). The procedure used to be cut at 900 characters, and at 260 for
          // a test the harvest did not touch — 72 cuts on one fixture, 11 in RGAA 1.1 alone, and
          // the sentence lost was the test's closing « si c'est le cas, le test est validé ».
          // A procedure is normative text: printed in part it states a rule the standard does
          // not, so it is printed in full, like the glossary (#182).
          if (method?.trim()) out.push(`  - _${s.methodology}_ : ${plainTest(method).replace(/\s+/g, " ").trim()}`);
        }
        out.push("");
      }
      if (crit?.technicalNote?.length) out.push(`> **${s.technicalNote}** — ${crit.technicalNote.map(plainTest).join(" ")}`, "");
      if (crit?.particularCases?.length) out.push(`> **${s.particularCases}** — ${crit.particularCases.map(plainTest).join(" ")}`, "");
      // THE RULING NOTES, right under the text they read (#183): the recurring cases where the
      // deciding sentence was in the brief and the verdict still took the broader reading.
      // Every note rests on quoted words of the pack itself (src/adjudication-rulings.ts).
      const rulings = packRulingNotes(pack.key, it.criteriaId, lang);
      if (rulings.length) {
        out.push(`> **${s.rulings(pack.name)}**`, "");
        for (const n of rulings) out.push(`- ${n}`);
        out.push("");
      }
      out.push(...packGuidanceBlock(standard, it.criteriaId, lang));
      out.push(...sourceBlock(s, pack.name, it.criteriaId, criterionUrl(pack, it.criteriaId), opts.web === true));
      // Labelled for the standard in play. The core's wording names W3C techniques, which is
      // exactly what the pack gate refuses — printing it over a list of RGAA test ids told
      // the adjudicator the ids were something they are not.
      if (keys.length) out.push(`> ${s.packRefs(pack.name)}: ${keys.map((k) => `\`${it.criteriaId}.${k}\``).join(", ")}`, "");
      // ITS OWN SECTION, LAST (#230): below everything the verdict rests on, under a heading of
      // its own, so it reads as what it is — a way into the review, never a rule beside the
      // standard's — and so its cost is tracked apart from the normative body
      // (tests/adjudicate-context-budget.test.ts).
      if (hasMethodology && inherited.length && opts.protocols !== false) {
        out.push(`### ${s.protocolSection}`, "", `> ${s.protocolLead(pack.name, it.criteriaId)}`, "");
        out.push(...inheritedProtocolLines(inherited, s, s.inheritedComplement));
      }
    } else {
      out.push(...sourceBlock(s, "WCAG", it.criteriaId, understanding(it.criteriaId), opts.web === true));
      const refs = techniquesFor(it.criteriaId);
      if (refs.length) {
        out.push(`> ${s.refs}: ${refs.slice(0, MAX_REFS).join(", ")}${refs.length > MAX_REFS ? ` … (\`criteria ${it.criteriaId}\`)` : ""}`, "");
      }
    }
  }
  return out;
}

export interface WriteAdjudicationResult {
  todoPath: string;
  mdPath: string;
  /** The verdicts-only file, for an adjudicator that cannot edit half a megabyte of JSON. */
  verdictsPath: string;
  /** One small Markdown brief per criterion, for one that cannot read it either. */
  itemsDir: string;
  /** The run-wide contract every brief in `itemsDir` points to, written once. */
  contractPath: string;
  count: number;
}

export function writeAdjudication(
  items: AdjudicationItem[],
  outDir: string,
  opts: {
    standard: StandardId;
    auditDate: string;
    lang?: Lang;
    unrendered?: string[];
    web?: boolean;
    pages?: { id: string; name: string; url: string }[];
    scope?: AdjudicationScope;
  },
): WriteAdjudicationResult {
  mkdirSync(outDir, { recursive: true });
  items = items.map(relativizeItem);
  const todoPath = join(outDir, "ADJUDICATE.todo.json");
  const mdPath = join(outDir, "ADJUDICATE.md");
  const file: AdjudicationFile = {
    tool: "ultra11y",
    kind: "adjudication",
    schemaVersion: SCHEMA_VERSION,
    standard: opts.standard,
    auditDate: opts.auditDate,
    contract: adjudicationContract(),
    // The audited pages (#197), so the filler knows which ids may key a `pages` map. Advisory
    // data: the fold validates `pages` keys against the audit itself, never against this list.
    ...(opts.pages?.length ? { pages: opts.pages } : {}),
    ...(opts.scope && Object.keys(opts.scope).length ? { scope: opts.scope } : {}),
    items,
  };
  writeFileSync(todoPath, JSON.stringify(file, null, 2) + "\n");
  writeFileSync(
    mdPath,
    formatAdjudication(items, opts.lang ?? "en", opts.standard, {
      ...(opts.unrendered?.length ? { unrendered: opts.unrendered } : {}),
      ...(opts.web ? { web: true } : {}),
      ...(opts.pages?.length ? { pages: opts.pages } : {}),
    }),
  );

  // THE SPLIT SURFACE, for an adjudicator that cannot shell out.
  //
  // The two documents above are sized for a session with a shell: 96 RGAA criteria carrying
  // 30 evidence anchors each come to ~540 KB of JSON and ~470 KB of Markdown, and the runbook
  // tells the reader to edit the JSON in place and then run the engine to fold it. That is
  // fine locally. In CI the adjudicator is handed Read/Grep/Glob/Edit/Write and nothing else,
  // and against those tools the same instructions are impossible: reading either document
  // swamps the context, editing 96 verdicts inside half a megabyte of JSON is 96 exact-match
  // edits, and every prescribed `node …` command is denied. Measured on a real run: 17
  // permission denials, 75 of 424 turns used, and a todo file that came back untouched — so
  // the fail-closed fold correctly discarded all 96 and every criterion stayed "to assess".
  //
  // So the same worklist is also written as one small file to WRITE and one small file per
  // criterion to READ. Additive on purpose: the two documents above keep their exact shape and
  // every existing caller, gate and test is untouched.
  const verdictsPath = join(outDir, "ADJUDICATE.verdicts.json");
  writeFileSync(verdictsPath, JSON.stringify({ ...file, items: slimAdjudicationItems(items) }, null, 2) + "\n");
  const itemsDir = join(outDir, "adjudicate");
  mkdirSync(itemsDir, { recursive: true });
  // The per-criterion brief gets its OWN slice of the unrendered residue. A criterion that needs
  // a browser nobody ran must say so on the sheet the adjudicator actually reads — otherwise the
  // one honest `needs-rendered-dom` in the run looks like a guess, and the run before it spent
  // three passes discovering by hand what this line states for free.
  const unrendered = new Set(opts.unrendered ?? []);
  // The run-wide rules, ONCE (#222): every brief below points here instead of repeating them.
  // The page ids are in it in full (#197) — the CI adjudicator reads only this file and the
  // briefs, so it is where it learns which ids may key a `pages` map.
  const contractPath = join(outDir, ADJUDICATION_CONTRACT_FILE);
  writeFileSync(contractPath, formatAdjudicationContract(items, opts.lang ?? "en", opts.standard, opts.pages?.length ? { pages: opts.pages } : {}));
  for (const it of items) {
    const mine = unrendered.has(it.criteriaId) ? [it.criteriaId] : [];
    writeFileSync(
      join(itemsDir, `${it.criteriaId}.md`),
      formatAdjudication([it], opts.lang ?? "en", opts.standard, {
        preamble: false,
        sharedContract: ADJUDICATION_CONTRACT_FILE,
        ...(mine.length ? { unrendered: mine } : {}),
        ...(opts.web ? { web: true } : {}),
      }),
    );
  }
  return { todoPath, mdPath, verdictsPath, itemsDir, contractPath, count: items.length };
}

/** Where `writeAdjudication` writes the run-wide contract, beside the worklist. */
export const ADJUDICATION_CONTRACT_FILE = "ADJUDICATE.contract.md";

/** The run-wide contract the per-criterion briefs point to: the verdict vocabulary, the citation
 *  and absence rules, the severity rubric, how to rule page by page, and the notes that hold for
 *  the whole run (capture inventory, pack warning, every audited page id). The same clauses a
 *  standalone brief (`preamble: false`) carries inline — said once instead of once per criterion. */
export function formatAdjudicationContract(
  items: AdjudicationItem[],
  lang: Lang = "en",
  standard: StandardId = CORE,
  opts: { cwd?: string; pages?: { id: string; name: string; url: string }[] } = {},
): string {
  const s = T[lang];
  const pack = isCore(standard) ? undefined : loadPack(standard);
  return [
    s.contractTitle,
    "",
    s.contractLead,
    "",
    ...s.verdicts,
    "",
    s.rule,
    "",
    s.absenceRule,
    "",
    `> ${severityRubricLine(lang)}`,
    "",
    s.perPage,
    "",
    ...runWideNotes(items, lang, pack, opts, true),
  ].join("\n");
}

/** The worklist with the evidence stripped: what an adjudicator has to WRITE, without the
 *  bulk it only has to READ. Every field the fold requires — verdict, justification, reason,
 *  findings, citations, recommendations — is kept, so a filled slim file carries a complete
 *  decision. The evidence comes back at fold time via `hydrateAdjudication`. */
/** Representatives pre-cited in the skeleton. Three is enough to show the shape and to stand
 *  for the population; the whole set is in the brief, and `occurrences` travels with each. */
const PREFILLED_CITATIONS = 3;

/** Characters of the snippet a pre-filled citation carries. Enough to identify the element to
 *  a reader of the diff; the grounding matches on the anchor, not on the length. */
const CITATION_SNIPPET_MAX = 120;

export function slimAdjudicationItems(items: AdjudicationItem[]): AdjudicationItem[] {
  return items.map((it) => {
    const { evidence: _evidence, evidenceTruncated: _truncated, ...rest } = it;
    // THE CITATIONS ARRIVE FILLED IN.
    //
    // This file is the only one a CI adjudicator writes, and it used to arrive with no evidence
    // and no citations: clearing a criterion meant authoring
    // `citations: [{file, line, selector, snippet}]` from scratch, by hand, cross-referencing a
    // separate brief, once per criterion. Measured on a real run: thirty criteria came back `C`
    // with a considered justification and no citations at all, and the fold refused every one
    // — « a C verdict must cite at least one of the N evidence item(s) it was shown ». The
    // agent had read the evidence. It had simply not copied an anchor into a second file.
    //
    // Pre-filling decides nothing. The verdict and the justification are still the agent's, and
    // a `C` still has to survive grounding, the coverage check and the complete-evidence rule.
    // What it removes is a transcription step that was costing correct verdicts — the same
    // failure, one level up, as an adjudicator retyping a snippet instead of copying it.
    //
    // `population` and `evidenceComplete` are kept for the same reason they always were: they
    // are two numbers, not bulk, and they tell the adjudicator how much of the subject it is
    // actually looking at.
    // MINIMAL, and that is not a detail: the first cut of this pre-filled the whole Evidence
    // object, `alsoAt` included — 167 sibling anchors on one criterion — and turned the file
    // the prompt calls "the small one to write" into 367 KB. Measured: the adjudicator stopped
    // after 22 turns of a 228 budget, filled nothing, and every criterion came back
    // `unadjudicated`. A citation only ever needs to say WHICH element; the population, the
    // siblings and the note belong to the brief, which is the file to READ.
    const citations = it.evidence.slice(0, PREFILLED_CITATIONS).map((e) => ({
      file: e.file,
      line: e.line,
      ...(e.selector ? { selector: e.selector } : {}),
      ...(e.snippet ? { snippet: e.snippet.slice(0, CITATION_SNIPPET_MAX) } : {}),
    }));
    return { ...rest, evidence: [], ...(citations.length ? { citations } : {}) } as AdjudicationItem;
  });
}

/** Put the evidence back on a slim adjudication, re-derived from the audit it was built from.
 *
 *  Safe because the worklist is a pure function of the audit: same audit, same harvesters, same
 *  anchors. This is what lets `verify --apply` accept a verdicts-only file WITHOUT relaxing a
 *  single check — the citation gate still matches each cited anchor against this criterion's
 *  own harvested evidence, exactly as it does for an inline worklist.
 *
 *  An item the re-derivation does not know is left alone: it is a surplus verdict, and the
 *  coverage check in `applyAdjudication` is what must reject it. */
export function hydrateAdjudication(adj: AdjudicationFile, audit: AuditResult, opts: { cwd?: string } = {}): void {
  const needs = adj.items.filter((it) => !it.evidence || it.evidence.length === 0);
  if (!needs.length) return;
  // Under the scope the worklist was written with — a scoped worklist's anchors are a scoped
  // harvest's, and re-deriving them over the whole repository would pick other representatives.
  const derived = new Map(
    buildAdjudicationWorklist(audit, { ...readAdjudicationScope(adj.scope), ...opts, standard: adj.standard }).map((it) => [it.criteriaId, it]),
  );
  for (const it of needs) {
    const full = derived.get(it.criteriaId);
    if (!full) continue;
    it.evidence = full.evidence;
    if (full.evidenceTruncated) it.evidenceTruncated = full.evidenceTruncated;
    if (full.markup?.length) it.markup = full.markup;
    // The completeness facts travel with the evidence: the `C` gate reads `evidenceComplete`,
    // and leaving it undefined on a re-hydrated item would let an incomplete reading clear a
    // criterion through the slim path that the inline path refuses.
    if (full.population) it.population = full.population;
    it.evidenceComplete = full.evidenceComplete;
  }
}
