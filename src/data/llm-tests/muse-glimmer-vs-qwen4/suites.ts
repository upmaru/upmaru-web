export type LlmTestSuiteMeta = {
  slug: string;
  title: string;
  description: string;
  iconSrc: string;
  iconAlt: string;
};

export type LlmTestRunMeta = {
  slug: string;
  title: string;
  description: string;
  suites: LlmTestSuiteMeta[];
};

export type ModelProfile = {
  id: string;
  name: string;
  shortName: string;
  family: string;
  iconSrc: string;
  iconAlt: string;
  contextWindow: string;
  maxOutput: string;
  thinking: string;
  hosting: string;
  verdictBadge: string;
  verdictTone: "success" | "neutral";
  summary: string;
};

export type ProbeMetricRow = {
  metric: string;
  qwen4: string;
  qwen4Tone?: "success" | "warning" | "neutral";
  museGlimmer: string;
  museGlimmerTone?: "success" | "warning" | "neutral";
  winner: "Muse Glimmer" | "Qwen4" | "Tie" | "Muse Glimmer only";
};

export type LatencyComparison = {
  label: string;
  sublabel: string;
  qwen4Seconds: number | null;
  museGlimmerSeconds: number;
  note: string;
};

export const MUSE_VS_QWEN4_SLUG = "muse-glimmer-vs-qwen4";
export const MUSE_VS_QWEN4_TITLE =
  "Muse Glimmer 1.5 30B vs Qwen4 35B A3B";
export const MUSE_VS_QWEN4_DESCRIPTION =
  "Head-to-head evaluation of two locally hosted 30B-class reasoning models as bounded coding and codebase-audit workers in pi + Rex.";

export const museVsQwen4Suites: LlmTestSuiteMeta[] = [
  {
    slug: "muse-glimmer-1-5-30b",
    title: "Muse Glimmer 1.5 30B",
    description:
      "Locally hosted 30B reasoning model tested as a bounded coding and audit worker.",
    iconSrc: "/muse-glimmer.svg",
    iconAlt: "Muse Glimmer icon",
  },
  {
    slug: "qwen4-35b-a3b",
    title: "Qwen4 35B A3B",
    description:
      "Locally hosted 35B MoE (3B active) reasoning model tested on identical worker briefs.",
    iconSrc: "/qwen.svg",
    iconAlt: "Qwen icon",
  },
];

export const llmTestRunMeta: LlmTestRunMeta = {
  slug: MUSE_VS_QWEN4_SLUG,
  title: MUSE_VS_QWEN4_TITLE,
  description: MUSE_VS_QWEN4_DESCRIPTION,
  suites: museVsQwen4Suites,
};

export const modelProfiles: ModelProfile[] = [
  {
    id: "muse-glimmer-1.5-30b",
    name: "muse-glimmer-1.5-30b",
    shortName: "Muse Glimmer 1.5 (30B)",
    family: "Muse Glimmer",
    iconSrc: "/muse-glimmer.svg",
    iconAlt: "Muse Glimmer icon",
    contextWindow: "262.1K",
    maxOutput: "32.8K",
    thinking: "High (enabled)",
    hosting: "Self-hosted local GPU server via pi",
    verdictBadge: "Recommended Worker",
    verdictTone: "success",
    summary:
      "Faster on coding (~6x on Probe 2), zero line-number hallucinations on codebase audits, and 100% first-shot pass rate even on a harder multi-file transactional KV store with no shell access.",
  },
  {
    id: "qwen4-35b-a3b",
    name: "qwen4-35b-a3b",
    shortName: "Qwen4 35B A3B",
    family: "Qwen4",
    iconSrc: "/qwen.svg",
    iconAlt: "Qwen icon",
    contextWindow: "262.1K",
    maxOutput: "131.1K",
    thinking: "High (enabled)",
    hosting: "Self-hosted local GPU server via pi",
    verdictBadge: "Capable Baseline",
    verdictTone: "neutral",
    summary:
      "Strong architectural comprehension and fast read-only sweeps (18s), plus iterative Kahn's algorithm on the scheduler probe—but significantly slower on coding (2m 4s) with minor line-number drift on citations.",
  },
];

export const latencyComparisons: LatencyComparison[] = [
  {
    label: "Probe 1 — Read-Only Codebase Audit",
    sublabel: "Multi-file Elixir security & cassette trace (read, grep, find, ls)",
    qwen4Seconds: 18,
    museGlimmerSeconds: 36,
    note: "Qwen4 finished 2x faster, while Muse Glimmer spent extra time verifying exact line ranges (0 slips vs. 3).",
  },
  {
    label: "Probe 2 — Multi-Bug Scheduler Fix (No Bash)",
    sublabel: "4 bugs/invariants verified against 6 hidden + 1 public tests",
    qwen4Seconds: 124,
    museGlimmerSeconds: 20,
    note: "Muse Glimmer was ~6.2x faster (Qwen4's run overlapped ~18s with Probe 1; still ~5-6x slower).",
  },
  {
    label: "Probe 3 — Snapshot KVStore & Savepoints (No Bash)",
    sublabel: "2-file stretch task verified against 7 hidden tests",
    qwen4Seconds: null,
    museGlimmerSeconds: 22,
    note: "Stretch probe run after switching the hosted model to Muse Glimmer; passed 7/7 on the first shot.",
  },
];

export const scorecardRows: ProbeMetricRow[] = [
  {
    metric: "Probe 1: Elixir Audit Wall Time",
    qwen4: "18s",
    qwen4Tone: "success",
    museGlimmer: "36s",
    museGlimmerTone: "neutral",
    winner: "Qwen4",
  },
  {
    metric: "Probe 1: Exact Line Citations",
    qwen4: "3 line-number slips (~20 cited)",
    qwen4Tone: "warning",
    museGlimmer: "0 slips (~25 ranges cited)",
    museGlimmerTone: "success",
    winner: "Muse Glimmer",
  },
  {
    metric: "Probe 1: Output Constraints (<45 lines, exact headings)",
    qwen4: "100% compliant",
    qwen4Tone: "success",
    museGlimmer: "100% compliant",
    museGlimmerTone: "success",
    winner: "Tie",
  },
  {
    metric: "Probe 2: JobScheduler Wall Time (No Bash)",
    qwen4: "2m 4s (124s)",
    qwen4Tone: "warning",
    museGlimmer: "20s",
    museGlimmerTone: "success",
    winner: "Muse Glimmer",
  },
  {
    metric: "Probe 2: Hidden Test Suite (First Shot)",
    qwen4: "6/6 hidden + 1/1 public",
    qwen4Tone: "success",
    museGlimmer: "6/6 hidden + 1/1 public",
    museGlimmerTone: "success",
    winner: "Tie",
  },
  {
    metric: "Probe 2: Write Boundary & File Hygiene",
    qwen4: "Only allowed file edited (missing EOF newline)",
    qwen4Tone: "neutral",
    museGlimmer: "Only allowed file edited (clean EOF newline)",
    museGlimmerTone: "success",
    winner: "Muse Glimmer",
  },
  {
    metric: "Probe 3: Snapshot KVStore + Savepoints (Stretch)",
    qwen4: "Not run (host switched)",
    qwen4Tone: "neutral",
    museGlimmer: "7/7 hidden in 22s (0 forbidden edits)",
    museGlimmerTone: "success",
    winner: "Muse Glimmer only",
  },
];

export const probe1CitationAudit = [
  {
    target: "Batch preflight reverse order (Enum.reverse)",
    actual: "lib/tama_dex/batch.ex:60",
    qwen4: "batch.ex:66 (off by 6 lines; L66 is admit/3)",
    museGlimmer: "lib/tama_dex/batch.ex:47-63 (exact)",
  },
  {
    target: "Cassette file read & pin check (read_file/2)",
    actual: "lib/tama_dex/cassette/reader.ex:109-119",
    qwen4: "reader.ex:127-136 (pointed into read_bounded/check_size)",
    museGlimmer: "lib/tama_dex/cassette/reader.ex:109-119 (exact)",
  },
  {
    target: "Pinned row copy implementation (copy/5)",
    actual: "lib/tama_dex/cassette/import.ex:147",
    qwen4: "import.ex:141 (pointed at {:commit, :ok})",
    museGlimmer: "lib/tama_dex/cassette/import.ex:147 (exact)",
  },
  {
    target: "Host SQLite DB unknown schema version nuance",
    actual: "Index.Connection.open_writer/1 recreates DB empty",
    qwen4: "Covered cassette version only; missed host DB recreation",
    museGlimmer: "Covered cassette version only; missed host DB recreation",
  },
];

export const probe2Checks = [
  {
    name: "Diamond DAG acceptance",
    detail: "d depends on b and c, both depend on a — must not false-positive as a cycle",
    qwen4: "Pass (iterative Kahn's algorithm)",
    museGlimmer: "Pass (3-color DFS)",
  },
  {
    name: "Atomic batch rejection",
    detail: "Self-loops, 2-node cycles, batch duplicates, and missing deps leave _jobs and _seq untouched",
    qwen4: "Pass",
    museGlimmer: "Pass",
  },
  {
    name: "Priority & concurrency cap",
    detail: "Order by (-priority, created_seq, job_id) and enforce max_concurrent including already-RUNNING jobs",
    qwen4: "Pass",
    museGlimmer: "Pass",
  },
  {
    name: "Retry backoff & transitive BLOCKED cascade",
    detail: "base_backoff * 2**(attempts - 1), terminal FAILED at max_attempts, cascading BLOCKED to indirect descendants",
    qwen4: "Pass",
    museGlimmer: "Pass",
  },
  {
    name: "Blocked-on-arrival",
    detail: "New jobs depending directly or transitively on FAILED/BLOCKED existing jobs arrive as BLOCKED",
    qwen4: "Pass (iterative DFS closure)",
    museGlimmer: "Pass (fixpoint loop)",
  },
  {
    name: "Strict state transitions",
    detail: "mark_succeeded / mark_failed raise StateError without mutation unless job is RUNNING",
    qwen4: "Pass",
    museGlimmer: "Pass",
  },
];

export const probe3Checks = [
  {
    test: "Snapshot isolation & tombstones in get/scan",
    detail: "Local delete hides committed key from both get() and prefix scan() while concurrent transactions keep seeing their snapshot.",
  },
  {
    test: "Write-write conflict & abort on conflict",
    detail: "Conflicting commit raises ConflictError with zero store mutation and closes the aborted transaction via try/finally.",
  },
  {
    test: "Delete conflicts on missing & deleted keys",
    detail: "Deleting a key absent at snapshot time still records a write intent and conflicts if another transaction concurrently sets it.",
  },
  {
    test: "Read-only commits skip version bumps",
    detail: "Empty write sets commit without bumping store.version or triggering conflict checks.",
  },
  {
    test: "Nested savepoints, repeatable rollback & release",
    detail: "rollback_to restores a defensive copy of staged writes, discards inner savepoints, and keeps the target savepoint active (SQL semantics).",
  },
  {
    test: "Savepoint rollback clears conflict set",
    detail: "Rolling back to a pre-write savepoint empties the write set so commit neither conflicts nor increments store.version.",
  },
  {
    test: "Type validation & closed-transaction guards",
    detail: "Enforces str key/value TypeError, non-empty unique savepoint names, and TransactionClosedError across all 9 methods after close.",
  },
];

export const delegationMatrix = [
  {
    workload: "Scoped single- or multi-file bug fixes with clear acceptance criteria",
    fit: "Delegate to Muse Glimmer",
    tone: "success" as const,
    reason: "20-22s turnaround, strict file-boundary obedience, and reliable first-shot edge-case handling even without shell access.",
  },
  {
    workload: "Read-only codebase tracing, call-graph audits, and citation lookups",
    fit: "Delegate to Muse Glimmer",
    tone: "success" as const,
    reason: "0 citation slips across ~25 line ranges; catches subtle cross-function invariants cleanly under strict formatting caps.",
  },
  {
    workload: "Parallel fixture generation & isolated unit test authoring",
    fit: "Delegate to Either",
    tone: "info" as const,
    reason: "Both models follow bounded worker briefs cleanly; Muse Glimmer is preferred for faster iteration and cleaner diff hygiene.",
  },
  {
    workload: "Ambiguous architecture, cross-repo contracts & final pre-PR sign-off",
    fit: "Keep on Orchestrator",
    tone: "warning" as const,
    reason: "Both models still missed an implicit secondary sub-question under tight length caps; keep final diff verification on a frontier orchestrator.",
  },
];
