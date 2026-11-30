import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import {
  CompareTable,
  Mono,
  PageHeader,
  PrimaryLink,
  RESULTS_URL,
  SecondaryLink,
  Section,
  TextLink,
} from "@/components/site-kit";
import { REVIEW_GROUPS, file } from "@/config/content";
import { GITHUB_URL, REVIEW_POST_URL, VIDEO_URL } from "@/config/seo";

export const dynamic = "force-static";

export const metadata = {
  title: "Security review",
  description:
    "What the Well-Architected Review skill of Agent Toolkit found in Stub, what changed, and every before and after number measured on the live Aurora DSQL clusters.",
  alternates: { canonical: "/security" },
};

const CHANGES: { head: string; body: React.ReactNode }[] = [
  {
    head: "The database enforces the budget",
    body: (
      <>
        Every balance carries <Mono>CHECK (balance_micro &gt;= 0)</Mono>, and accounts also carry a
        cap check, so a bug can&apos;t mint budget either. Each was added as <Mono>NOT VALID</Mono>{" "}
        and validated in the background, with no downtime.
      </>
    ),
  },
  {
    head: "A least-privilege database role",
    body: (
      <>
        The app connects as <Mono>stub_app</Mono>. It can add entries and move balances, but not
        change or delete an entry, create an account or touch the schema.
      </>
    ),
  },
  {
    head: "No stored AWS keys",
    body: "The app assumes an IAM role through Vercel OIDC, gets one-hour credentials, and may only call dsql:DbConnect.",
  },
  {
    head: "A refusal becomes a record",
    body: (
      <>
        A 23514 that reaches the app is stored as a denial with reason <Mono>db_refused</Mono>, so
        it shows in the audit trail.
      </>
    ),
  },
  {
    head: "CI attacks a real database",
    body: "Every push starts Postgres 17, connects as stub_app, sends the six statements from the proof page and runs the ten-writer race. It fails if any statement is accepted.",
  },
];

const OPERATIONS = [
  {
    head: "Infrastructure as code",
    body: "Clusters, backups, the audit trail, detection and the failure drill are CloudFormation stacks with termination protection, deployed from main.",
    href: `${GITHUB_URL}/tree/main/infra`,
    label: "infra/",
  },
  {
    head: "Incident response",
    body: "One playbook per alarm and rule, the freeze criteria, and recovery with the measured restore and failover times.",
    href: file("docs/incident-response.md").href,
    label: "incident-response.md",
  },
  {
    head: "Data classification",
    body: "Every table, column, export and log classed Public, Internal or Confidential, with retention and where it flows.",
    href: file("docs/data-classification.md").href,
    label: "data-classification.md",
  },
];

export default function Security() {
  return (
    <>
      <SiteNav current="security" />
      <main>
        <PageHeader
          title="Security review"
          intro={
            <>
              The Well-Architected Review skill of Agent Toolkit, run from Claude Code against the
              code and the live AWS account, rated SEC03-BP01 Critical: Stub&apos;s budget check
              lived only in application code, and the app connected to the database as admin. This
              page lists what changed and every number measured afterwards. Each one is copied from{" "}
              <TextLink href={RESULTS_URL}>RESULTS.md</TextLink>, and Kiro checked them against the
              write-up and the review reports.{" "}
              <TextLink href={VIDEO_URL}>Watch the 90-second video</TextLink> for the before and
              after, or read{" "}
              <TextLink href={REVIEW_POST_URL}>the write-up on AWS Builder Center</TextLink>.
            </>
          }
        >
          <nav aria-label="On this page" className="flex flex-wrap gap-2 text-sm">
            {[
              { id: "finding", title: "The finding" },
              { id: "changes", title: "What changed" },
              ...REVIEW_GROUPS,
              { id: "operations", title: "Operations" },
            ].map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="rounded-full border border-line-bright bg-ink px-3 py-1 text-fg-dim transition-colors hover:border-fg-mute hover:text-fg"
              >
                {item.title}
              </a>
            ))}
          </nav>
        </PageHeader>

        <Section id="finding" title="The finding: SEC03-BP01">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14">
            <div className="space-y-4 text-[17px] leading-relaxed text-fg-dim">
              <p>
                The review rated it Critical. Its evidence: the balance check lived only in{" "}
                <Mono>core/ledger.ts</Mono>, the app connected as <Mono>admin</Mono>, and the
                app&apos;s AWS identity was an IAM user with a long-lived key that could call 6 of 6
                destructive actions on the clusters.
              </p>
              <p>
                So a write that skipped the check, from a script, a hotfix or a new route, would
                commit. Measured on Aurora DSQL, ten such writers took a $3.00 budget to -$7.00 in
                20 runs out of 20. Concurrency control put the writes in order. Nothing decided
                whether they were affordable.
              </p>
            </div>
            <blockquote className="self-start rounded-lg border border-line bg-surface p-6 sm:p-8">
              <p className="text-sm font-medium text-fg-mute">SEC03-BP01</p>
              <p className="mt-3 text-lg leading-relaxed text-fg">
                Each of your workload components or services runs under a distinct identity scoped
                to the permissions its function requires.
              </p>
            </blockquote>
          </div>
        </Section>

        <Section id="changes" muted title="What changed">
          <ol className="grid gap-x-10 gap-y-8 md:grid-cols-2">
            {CHANGES.map((change, i) => (
              <li key={change.head} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-line-bright bg-ink font-mono text-[13px] text-fg-dim">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-semibold text-fg">{change.head}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-fg-dim">{change.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </Section>

        {REVIEW_GROUPS.map((group) => (
          <Section key={group.id} id={group.id} title={group.title} intro={group.intro}>
            <CompareTable head={["Measure", "Before", "After"]} rows={group.rows} />
          </Section>
        ))}

        <Section
          id="operations"
          muted
          title="Operations"
          intro="The controls above are written down, deployed from the repo and checked in CI."
        >
          <ul className="grid gap-4 md:grid-cols-3">
            {OPERATIONS.map((item) => (
              <li
                key={item.head}
                className="flex flex-col rounded-lg border border-line bg-ink p-6"
              >
                <h3 className="font-semibold text-fg">{item.head}</h3>
                <p className="mt-2 flex-1 text-[15px] leading-relaxed text-fg-dim">{item.body}</p>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 font-mono text-[13px] text-fg-dim underline decoration-line-bright underline-offset-4 hover:text-fg"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <PrimaryLink href="/proof">Test the database yourself</PrimaryLink>
            <SecondaryLink href={VIDEO_URL}>Watch the video</SecondaryLink>
            <SecondaryLink href={REVIEW_POST_URL}>Read the write-up</SecondaryLink>
            <SecondaryLink href={RESULTS_URL}>Read RESULTS.md</SecondaryLink>
          </div>
        </Section>
      </main>
      <SiteFooter />
    </>
  );
}
