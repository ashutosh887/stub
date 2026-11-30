import { GITHUB_URL } from "@/config/seo";

const BLOB = `${GITHUB_URL}/blob/main`;
const RESULTS = `${BLOB}/measurements/wa-review/RESULTS.md`;

export interface Source {
  label: string;
  href: string;
  code?: boolean;
}

const slug = (heading: string) =>
  heading
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .replace(/\s/g, "-");

export const results = (heading: string, label = "RESULTS.md"): Source => ({
  label,
  href: `${RESULTS}#${slug(heading)}`,
});

export const file = (path: string): Source => ({
  label: path,
  href: `${BLOB}/${path}`,
  code: true,
});

export interface Refusal {
  code: string;
  condition: string;
  refuses: string;
  short: string;
  statement: string;
  sources: Source[];
}

export const REFUSALS: Refusal[] = [
  {
    code: "23514",
    condition: "check_violation",
    refuses: "A balance below zero or above its cap",
    short:
      "Two CHECK constraints bound every budget. A script, a hotfix or the admin that skips the app's check gets the same refusal.",
    statement: "UPDATE accounts SET balance_micro = -1",
    sources: [file("db/schema.sql"), file("scripts/migrate.ts")],
  },
  {
    code: "42501",
    condition: "insufficient_privilege",
    refuses: "Rewriting the ledger or the schema",
    short:
      "The app connects as stub_app, a role that can add entries but cannot change or delete them, or create and drop tables.",
    statement: "DELETE FROM entries",
    sources: [file("db/app-role.sql"), file("infra/stub-app-role.yaml")],
  },
  {
    code: "40001",
    condition: "serialization_failure",
    refuses: "Two agents spending the same dollars",
    short:
      "Every spend updates one balance row. When two Regions race for it, Aurora DSQL commits one and Stub retries the other.",
    statement: "two writers, one balance",
    sources: [file("core/ledger.ts"), file("test/live/cross-region.test.ts")],
  },
];

export interface CompareRow {
  measure: string;
  before: string;
  after: string;
  sources?: Source[];
}

export const HEADLINE_ROWS: CompareRow[] = [
  {
    measure: "Ten writers skip the app's check and race a $3.00 budget",
    before: "-$7.00 in 20 of 20 runs",
    after: "$0.00 in 20 of 20 runs",
  },
  { measure: "Balance below zero, as admin", before: "accepted", after: "refused, 23514" },
  {
    measure: "Rewrite or delete a ledger entry, as the app's role",
    before: "accepted",
    after: "refused, 42501",
  },
  {
    measure: "App's credentials",
    before: "long-lived access key",
    after: "Vercel OIDC, 1-hour sessions",
  },
  {
    measure: "Well-Architected review, Security score",
    before: "1 of 5, 3 Critical findings",
    after: "3 of 5, 0 Critical findings",
  },
];

const THIRD_REVIEW = results("Third review, on the deployed app (30 Nov 2026, UTC)");

const STUB_APP = results("3b. What the database accepts from `stub_app`");

export const REVIEW_GROUPS: { id: string; title: string; intro: string; rows: CompareRow[] }[] = [
  {
    id: "review",
    title: "The review",
    intro:
      "The Well-Architected Review skill of Agent Toolkit, run three times on Security and Reliability. The third run read the deployed app.",
    rows: [
      {
        measure: "Security score",
        before: "1 of 5",
        after: "3 of 5",
        sources: [THIRD_REVIEW],
      },
      {
        measure: "Reliability score",
        before: "2 of 5",
        after: "3 of 5",
        sources: [THIRD_REVIEW],
      },
      {
        measure: "Critical findings",
        before: "3",
        after: "0",
        sources: [THIRD_REVIEW],
      },
      {
        measure: "An agent's own key approves its over-threshold spend",
        before: "accepted",
        after: "ignored, only the operator approves",
        sources: [
          file("test/invariant/agent-approval.test.ts"),
          results("Fixed after the third review: an agent can no longer approve its own spend"),
        ],
      },
    ],
  },
  {
    id: "ledger",
    title: "The budget",
    intro: "The database now refuses an overspend, whoever sends it.",
    rows: [
      {
        measure: "Ten writers skip the app's check and race a $3.00 budget on Aurora DSQL",
        before: "10 committed, -$7.00 in 20 of 20 runs",
        after: "3 committed, 7 refused 23514, $0.00 in 20 of 20 runs",
        sources: [
          file("lib/bypass-race.ts"),
          results("Before and after on Aurora DSQL itself (27 Nov 2026)"),
        ],
      },
      {
        measure: "Balance below zero, as the app's role",
        before: "accepted",
        after: "refused, 23514",
        sources: [file("db/schema.sql"), STUB_APP],
      },
      {
        measure: "Balance below zero, as admin",
        before: "accepted",
        after: "refused, 23514",
        sources: [file("db/schema.sql"), STUB_APP],
      },
      {
        measure: "Raise a budget above its cap, as the app's role",
        before: "accepted",
        after: "refused, 23514",
        sources: [
          file("db/schema.sql"),
          results("A second database invariant: no balance above its cap (26 Nov 2026)"),
        ],
      },
      {
        measure: "CHECK constraints on balance tables",
        before: "0",
        after: "3, all validated",
        sources: [file("scripts/migrate.ts"), results("Before and after")],
      },
    ],
  },
  {
    id: "access",
    title: "Access",
    intro: "The app runs with the least it needs, and nothing is stored that could leak.",
    rows: [
      {
        measure: "App's database role",
        before: "admin, owns every table",
        after: "stub_app, owns nothing",
        sources: [file("db/app-role.sql"), results("Before and after")],
      },
      {
        measure: "Rewrite or delete a ledger entry, as the app's role",
        before: "accepted",
        after: "refused, 42501",
        sources: [file("test/invariant/least-privilege.test.ts"), STUB_APP],
      },
      {
        measure: "Create or drop a table, as the app's role",
        before: "allowed, as owner",
        after: "refused, 42501",
        sources: [file("db/app-role.sql"), STUB_APP],
      },
      {
        measure: "Destructive DSQL actions the app's AWS principal may call",
        before: "6 of 6",
        after: "0 of 6",
        sources: [
          file("infra/stub-app-role.yaml"),
          results("3a. IAM simulation of the `stub-app` role, 09:23:10 UTC"),
        ],
      },
      {
        measure: "App's credentials",
        before: "long-lived access key",
        after: "Vercel OIDC, 1-hour sessions",
        sources: [file("infra/stub-app-role.yaml"), results("Before and after")],
      },
      {
        measure: "Unlisted principal connects as admin",
        before: "2 of 2 clusters",
        after: "0 of 2",
        sources: [
          file("infra/stub-clusters.yaml"),
          results("F09: only the app role and the operators may connect (SEC05-BP01, SEC03-BP01)"),
        ],
      },
      {
        measure: "Admin and export routes, without a credential",
        before: "200 on 4 of 4",
        after: "401 on 4 of 4",
        sources: [
          file("test/invariant/route-guard.test.ts"),
          results(
            "F02: every admin and export route is gated, and the token compare is constant time (SEC03-BP01, SEC01-BP06)",
          ),
        ],
      },
    ],
  },
  {
    id: "recovery",
    title: "Recovery",
    intro: "The ledger survives a deleted cluster, a bad write and a lost Region.",
    rows: [
      {
        measure: "Deletion protection",
        before: "0 of 2 clusters",
        after: "2 of 2",
        sources: [file("infra/stub-clusters.yaml"), results("Before and after")],
      },
      {
        measure: "Backup plans covering the ledger",
        before: "0",
        after: "2, daily at 05:00 UTC, 35-day retention",
        sources: [
          file("infra/stub-backup.yaml"),
          results(
            "F03: backups and a tested restore (REL09-BP02, REL09-BP03, REL09-BP05, REL13-BP02)",
          ),
        ],
      },
      {
        measure: "Restores tested",
        before: "0",
        after: "1, verified, 2 min 9 s",
        sources: [results("Restore drill")],
      },
      {
        measure: "Spend while the primary Region is unreachable",
        before: "fails after 3.0 s",
        after: "committed on us-east-2 in 7.59 s",
        sources: [
          file("db/failover.ts"),
          results(
            "F05: the app fails over to the peer Region on its own (REL10-BP01, REL13-BP01, REL13-BP05)",
          ),
        ],
      },
      {
        measure: "Production under an AWS FIS fault on the primary Region",
        before: "not tested",
        after: "serving from us-east-2 in 17.3 s",
        sources: [results("Failover drill, re-run after the fix (27 Nov 2026, 03:43 UTC)")],
      },
    ],
  },
  {
    id: "detection",
    title: "Detection and audit",
    intro: "Every change to the ledger and the account is recorded, and the alarms page someone.",
    rows: [
      {
        measure: "CloudTrail trails",
        before: "0",
        after: "1, multi-Region",
        sources: [file("infra/stub-audit.yaml")],
      },
      {
        measure: "GuardDuty detectors",
        before: "0",
        after: "2",
        sources: [file("infra/stub-detection.yaml")],
      },
      {
        measure: "CloudWatch alarms",
        before: "0",
        after: "4",
        sources: [
          file("infra/stub-detection.yaml"),
          results(
            "F04: audit trail, threat detection and alarms (SEC04-BP01, SEC04-BP02, REL06-BP01, REL06-BP03, REL11-BP06)",
          ),
        ],
      },
      {
        measure: "SQL audit log on the ledger's clusters",
        before: "off",
        after: "every DDL, role change and write, both Regions",
        sources: [file("infra/stub-clusters.yaml"), results("Audit logging: proof")],
      },
    ],
  },
  {
    id: "delivery",
    title: "Delivery",
    intro: "What is live is what is in the repo, and CI fails if a control is dropped.",
    rows: [
      {
        measure: "Required status checks on main",
        before: "none",
        after: "4",
        sources: [results("F25: `main` is protected (SEC11-BP08, REL08-BP01)")],
      },
      {
        measure: "Least-privilege guardrail test",
        before: "0 of 3 pass",
        after: "3 of 3 pass",
        sources: [file("test/invariant/least-privilege.test.ts"), results("3c. Repository checks")],
      },
      {
        measure: "Guardrail test over the templates",
        before: "none",
        after: "6 tests",
        sources: [
          file("test/invariant/infrastructure.test.ts"),
          results("F07: what is live is what is in the repo (SEC01-BP05, REL08-BP01)"),
        ],
      },
    ],
  },
];

export interface Feature {
  head: string;
  body: string;
  sources: Source[];
}

export const FEATURE_GROUPS: { id: string; title: string; intro: string; items: Feature[] }[] = [
  {
    id: "budgets",
    title: "Budgets and policy",
    intro: "Set one budget for the fleet and decide how it splits.",
    items: [
      {
        head: "Hierarchical budgets",
        body: "Split one company budget into teams and agents. A spend is bound by the tightest cap on its chain, and every ancestor balance moves in the same transaction.",
        sources: [file("core/ledger.ts")],
      },
      {
        head: "Policy engine",
        body: "Per-transaction and rolling-window caps, vendor allow and block lists, and approval above a threshold, all checked inside the spend transaction.",
        sources: [file("core/policy.ts")],
      },
      {
        head: "Velocity breaker",
        body: "Spend that accelerates past a limit freezes the account on its own, before a runaway loop drains the budget.",
        sources: [file("core/ledger.ts")],
      },
      {
        head: "Kill switch",
        body: "Freeze one agent or the whole fleet with one call. Frozen accounts are refused inside the transaction.",
        sources: [file("app/api/freeze/route.ts")],
      },
    ],
  },
  {
    id: "money",
    title: "Moving money",
    intro: "Pay each vendor once, whatever fails along the way.",
    items: [
      {
        head: "Exactly-once settlement",
        body: "Reserve the estimate, pay once outside the transaction, then settle the real cost and refund the difference. A sweeper reclaims holds left by a crash.",
        sources: [file("core/settlement.ts")],
      },
      {
        head: "Safe retries",
        body: "The SDK attaches an idempotency key to every spend and reserve, so a retried request resolves to the same ledger entry.",
        sources: [file("sdk/index.ts")],
      },
      {
        head: "LLM token metering",
        body: "Hold an estimate, run the call once, settle the real token cost. Reads OpenAI and Anthropic usage. You supply the rates.",
        sources: [file("sdk/llm.ts")],
      },
      {
        head: "Sharded balances",
        body: "Split a hot budget across shard rows for throughput, with the same policy checks and the same floor at zero on every shard.",
        sources: [file("core/sharded.ts")],
      },
    ],
  },
  {
    id: "record",
    title: "The record",
    intro: "A ledger finance can reconcile against, not a pile of logs.",
    items: [
      {
        head: "Double entry",
        body: "Every spend debits a budget and credits a vendor in one ACID transaction. Denials are recorded with their reason.",
        sources: [file("core/ledger.ts")],
      },
      {
        head: "Hash-chained entries",
        body: "Each entry carries the hash of the one before it, so an edited row breaks the chain. The console verifies it on demand.",
        sources: [file("core/hash.ts"), file("core/audit.ts")],
      },
      {
        head: "Journal export",
        body: "Download the ledger as accounting journal lines your finance team can import.",
        sources: [file("app/api/export/route.ts")],
      },
      {
        head: "Cost attribution",
        body: "Tag spend to a team, customer or feature with a cost center, and answer chargeback and showback questions.",
        sources: [file("app/attribution/page.tsx")],
      },
      {
        head: "Ask your ledger",
        body: "Plain-English questions become a parameterized query over the entries. The model never writes SQL, and a built-in parser answers when it is unavailable.",
        sources: [file("core/query.ts")],
      },
    ],
  },
];

export const CONSOLE_PAGES: { head: string; body: string }[] = [
  {
    head: "Overview",
    body: "Balances for every budget, the live ledger, denials, policies, agents and the kill switch.",
  },
  {
    head: "Incident replay",
    body: "Runs a known runaway pattern against a Stub budget, and every call past the cap is refused.",
  },
  {
    head: "Settlement",
    body: "Reserve, pay and settle step by step, and a retry that does not pay twice.",
  },
  {
    head: "Audit",
    body: "Verifies the hash chain and says where it breaks, and exports the journal.",
  },
  { head: "Attribution", body: "Spend by cost center, team and vendor for chargeback." },
];
