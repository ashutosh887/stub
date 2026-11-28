import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import {
  CodeBlock,
  Mono,
  NumberedStep,
  PageHeader,
  PrimaryLink,
  SecondaryLink,
  Section,
  Sources,
  repoFile,
} from "@/components/site-kit";
import { REFUSALS } from "@/config/content";

export const dynamic = "force-static";

export const metadata = {
  title: "How it works",
  description:
    "How Stub keeps one budget for a fleet of AI agents: a double-entry ledger on Aurora DSQL, CHECK constraints that refuse a balance below zero or above its cap, and a database role that cannot rewrite the ledger.",
  alternates: { canonical: "/how-it-works" },
};

const REFUSAL_DETAIL: Record<string, React.ReactNode> = {
  "23514": (
    <>
      Accounts carry <Mono>CHECK (balance_micro &gt;= 0)</Mono> and{" "}
      <Mono>CHECK (cap_micro IS NULL OR balance_micro &lt;= cap_micro)</Mono>. The database refuses
      a write that breaks either one, whoever sends it: the app, a migration script, a hotfix that
      forgot the check, or the admin. If a refusal reaches Stub&apos;s own spend path, it is
      recorded as a denial with reason <Mono>db_refused</Mono>. Aurora DSQL adds a constraint to a
      live table as <Mono>NOT VALID</Mono> and validates it in the background, so there was no
      downtime.
    </>
  ),
  "42501": (
    <>
      The app connects as <Mono>stub_app</Mono>, never as admin. That role can append entries and
      move balances. It cannot update or delete an entry, create or drop a table, or create an
      account. It signs in through Vercel OIDC with one-hour sessions and an IAM role allowed only{" "}
      <Mono>dsql:DbConnect</Mono>, so no AWS key is stored anywhere.
    </>
  ),
  "40001": (
    <>
      Every spend updates the same balance row, so two agents spending the same dollars collide.
      Aurora DSQL&apos;s optimistic concurrency control commits one and returns 40001 to the other,
      in the same Region or across two. Stub retries the loser against the fresh balance, or records
      a denial. Concurrency control decides the order of the writes. The CHECK decides whether each
      one is affordable.
    </>
  ),
};

const TABLES = [
  {
    name: "accounts",
    body: "Budgets from org to team to agent, and vendors. Each has a balance, an optional cap and an optional velocity limit.",
  },
  {
    name: "entries",
    body: "Append-only double-entry lines with a JSON receipt, attribution columns and the hash of the previous entry.",
  },
  {
    name: "reservations",
    body: "Holds for payments that can't be undone, moving from held to settled or released exactly once.",
  },
  {
    name: "policies",
    body: "Per-transaction and rolling-window caps, vendor lists and approval thresholds, checked on every spend.",
  },
];

const DATABASES = [
  {
    name: "Aurora DSQL",
    writers: "every Region",
    outcome: "one commits, the other gets 40001",
    tone: "text-commit font-medium",
  },
  {
    name: "Aurora PostgreSQL Global",
    writers: "one Region",
    outcome: "all writes go through one primary Region",
    tone: "text-fg-dim",
  },
  {
    name: "DynamoDB global tables",
    writers: "every Region",
    outcome: "both commit, last writer wins, budget overspent",
    tone: "text-deny",
  },
];

export default function HowItWorks() {
  return (
    <>
      <SiteNav current="how" />
      <main>
        <PageHeader
          title="How a spend moves through Stub."
          intro="Each spend is one database transaction. The money moves only after it commits, and three rules in the database keep the budget and its record whole."
        />

        <Section
          id="spend"
          title="The life of a spend"
          sources={[
            repoFile("sdk/index.ts"),
            repoFile("core/ledger.ts"),
            repoFile("core/policy.ts"),
          ]}
        >
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14">
            <ol className="space-y-7">
              <NumberedStep n={1} head="The agent asks first">
                The SDK puts <Mono>guard()</Mono> in front of any paid call.
              </NumberedStep>
              <NumberedStep n={2} head="Policy runs inside the transaction">
                Caps up the hierarchy, vendor rules, approval thresholds, the velocity breaker and
                the kill switch are checked in the same transaction as the write.
              </NumberedStep>
              <NumberedStep n={3} head="Double entry, one commit">
                The agent&apos;s budget is debited, the vendor is credited, and every ancestor
                balance moves with them.
              </NumberedStep>
              <NumberedStep n={4} head="Pay, or record the refusal">
                On commit the agent pays. On refusal it gets a denial, and the ledger keeps a denial
                entry with the reason.
              </NumberedStep>
            </ol>
            <CodeBlock title="agent.ts">{`import { StubClient } from "trystub";

const stub = new StubClient({
  apiKey: process.env.STUB_API_KEY,
});

const allowed = await stub.guard({
  vendorAccountId,
  amountUsd: 0.02,
  intent: "fetch market data",
});

if (allowed) await doThePaidThing();`}</CodeBlock>
          </div>
        </Section>

        <Section
          id="refusals"
          muted
          title="Three refusals from the database"
          intro="Each guarantee is enforced by Aurora DSQL and answered with a standard Postgres SQLSTATE."
        >
          <div className="space-y-4">
            {REFUSALS.map((refusal) => (
              <article
                key={refusal.code}
                className="grid gap-x-10 gap-y-4 rounded-lg border border-line bg-ink p-6 sm:p-8 md:grid-cols-[11rem_minmax(0,1fr)]"
              >
                <div>
                  <p className="font-mono text-3xl font-medium text-deny">{refusal.code}</p>
                  <p className="mt-1 font-mono text-xs text-fg-mute">{refusal.condition}</p>
                </div>
                <div className="min-w-0">
                  <h3 className="text-xl font-semibold text-fg">{refusal.refuses}</h3>
                  <p className="mt-3 max-w-2xl leading-relaxed text-fg-dim">
                    {REFUSAL_DETAIL[refusal.code]}
                  </p>
                  <Sources items={refusal.sources} className="mt-5" />
                </div>
              </article>
            ))}
          </div>
        </Section>

        <Section
          id="data-model"
          title="The data model"
          intro="Four tables do the work. The schema uses no triggers and no foreign keys, so it runs unchanged on Aurora DSQL and on Postgres."
          sources={[repoFile("db/schema.sql")]}
        >
          <dl className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2">
            {TABLES.map((table) => (
              <div key={table.name} className="bg-ink p-6">
                <dt className="font-mono text-[15px] font-medium text-fg">{table.name}</dt>
                <dd className="mt-2 text-[15px] leading-relaxed text-fg-dim">{table.body}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section
          id="why-dsql"
          muted
          title="Why Aurora DSQL"
          intro="One budget across two Regions needs both Regions to write the same balance and agree on the result. That takes active-active, strongly consistent replication, and on AWS only Aurora DSQL offers it."
          sources={[repoFile("db/client.ts"), repoFile("db/failover.ts")]}
        >
          <div className="overflow-hidden rounded-lg border border-line bg-ink">
            <div className="hidden grid-cols-[minmax(0,1fr)_minmax(0,0.7fr)_minmax(0,1.5fr)] gap-6 border-b border-line bg-surface px-5 py-3 text-sm font-medium text-fg-dim sm:grid">
              <span>Database</span>
              <span>Writes in</span>
              <span>Two Regions spend the last dollar</span>
            </div>
            <ul className="divide-y divide-line">
              {DATABASES.map((row) => (
                <li
                  key={row.name}
                  className="grid gap-1 px-5 py-4 text-[15px] sm:grid-cols-[minmax(0,1fr)_minmax(0,0.7fr)_minmax(0,1.5fr)] sm:gap-6"
                >
                  <span className="font-medium text-fg">{row.name}</span>
                  <span className="text-fg-dim">
                    <span className="sm:hidden">Writes in </span>
                    {row.writers}
                  </span>
                  <span className={row.tone}>{row.outcome}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-6 max-w-2xl leading-relaxed text-fg-dim">
            If the primary Region stops answering, the app opens its next connection on the peer and
            keeps spending against the same balance. It moves back when the primary answers again.
            Either Region is correct, because both see the same ledger.
          </p>
        </Section>

        <Section title="See it hold">
          <div className="-mt-4 flex flex-col gap-3 sm:flex-row">
            <PrimaryLink href="/proof">Try to break it</PrimaryLink>
            <SecondaryLink href="/security">Read the security review</SecondaryLink>
          </div>
        </Section>
      </main>
      <SiteFooter />
    </>
  );
}
