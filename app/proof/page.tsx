import { ProofRunner } from "@/components/proof-runner";
import { RaceChart } from "@/components/race-chart";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { CodeBlock, PageHeader, SecondaryLink } from "@/components/site-kit";
import { GITHUB_URL } from "@/config/seo";
import { RACE, RACE_FILES, dollars, driverName, inWords, raceSentences } from "@/lib/race";

export const dynamic = "force-static";

export const metadata = {
  title: "Proof: the database refuses the overspend",
  description:
    "Send the statements that would overspend a budget or rewrite the ledger, as the app's own database role, and read the SQLSTATE Aurora DSQL returns.",
  alternates: { canonical: "/proof" },
};

const BLOB = `${GITHUB_URL}/blob/main`;

export default function Proof() {
  return (
    <>
      <SiteNav current="proof" />

      <main>
        <PageHeader
          title="The database, not the code, refuses the overspend."
          intro="Two CHECK constraints keep every budget between zero and its cap, and the app's role can't rewrite the ledger or change the schema. Press the button and read what production answers."
        />

        <div className="mx-auto mt-12 max-w-6xl px-4 sm:px-6">
          <ProofRunner />
        </div>

        <div className="mt-16">
          <RaceFigure />
        </div>

        <section className="mx-auto mt-16 max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <p className="max-w-2xl leading-relaxed text-fg-dim">
              These checks came out of an AWS Well-Architected review. Every before and after
              number, from the database role to backups and Region failover, is on the security
              review page.
            </p>
            <SecondaryLink href="/security">Read the security review</SecondaryLink>
          </div>
        </section>

        <section className="mx-auto mt-20 mb-20 max-w-6xl px-4 sm:px-6">
          <h2 className="text-2xl font-semibold tracking-[-0.02em] text-fg">
            Reproduce it yourself
          </h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-fg-dim">
            The guardrail tests run offline, with no database. Against Aurora DSQL, map an IAM role
            to the app&apos;s database role and run the probe script, which prints the SQLSTATE for
            each statement it sends. On local Postgres, the local test suite sends the six
            statements above as stub_app, and CI runs it on every push to main and every pull
            request.
          </p>
          <div className="mt-6">
            <CodeBlock>{`npm test
npm run migrate && npm run db:app-role
npm run db:app-role -- grant <iam-role-arn>
DSQL_USER=stub_app npx tsx scripts/wa-probe.ts`}</CodeBlock>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

function RaceFigure() {
  const sentences = raceSentences();
  const writers = inWords(RACE.writers);
  return (
    <section aria-labelledby="race" className="mx-auto max-w-6xl px-4 sm:px-6">
      <figure className="rounded-lg border border-line bg-ink p-5 sm:p-7">
        <h2 id="race" className="text-2xl font-semibold tracking-[-0.02em] text-fg">
          {writers[0].toUpperCase() + writers.slice(1)} writers, one {dollars(RACE.startUsd)} budget
        </h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-fg-dim">
          Each writer spends {dollars(RACE.amountUsd)} with a raw UPDATE that skips the app&apos;s
          check, the way a script or a hotfix would. {sentences.before} {sentences.after}
        </p>
        <div className="mt-8">
          <RaceChart race={RACE} />
        </div>
        <figcaption className="mt-5 max-w-2xl text-[13px] leading-relaxed text-fg-mute">
          Measured on {driverName(RACE.driver)}, connected as {RACE.connectedAs.join(" and ")}
          {RACE.connectedAs.join() === "admin" ? ", the role the old app used" : ""},{" "}
          {RACE.before.runs} runs before and {RACE.after.runs} after. The only change between them
          is the schema. Each run&apos;s per-writer timeline is in{" "}
          <a
            href={`${BLOB}/${RACE_FILES.before}`}
            target="_blank"
            rel="noreferrer"
            className="font-mono text-fg-dim transition-colors hover:text-brand"
          >
            dsql-race-before.json
          </a>{" "}
          and{" "}
          <a
            href={`${BLOB}/${RACE_FILES.after}`}
            target="_blank"
            rel="noreferrer"
            className="font-mono text-fg-dim transition-colors hover:text-brand"
          >
            dsql-race-after.json
          </a>
          .
        </figcaption>
      </figure>
    </section>
  );
}
