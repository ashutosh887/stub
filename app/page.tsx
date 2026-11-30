import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CopyButton } from "@/components/copy-button";
import { RaceStatement } from "@/components/race-statement";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import {
  CodeBlock,
  CompareTable,
  PrimaryLink,
  RESULTS_URL,
  SecondaryLink,
  Section,
  TextLink,
} from "@/components/site-kit";
import { HEADLINE_ROWS, REFUSALS } from "@/config/content";
import consoleShot from "@/public/console.webp";

export const dynamic = "force-static";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const INCIDENT_URL = "https://www.theregister.com/2020/12/10/google_cloud_over_run/";

const PROBLEMS = [
  {
    head: "Limits stop at the session",
    body: "Agent wallets cap each session. Every session stays in bounds while the fleet total runs over.",
  },
  {
    head: "Retries can pay twice",
    body: "A transaction that retries can resend a payment that already went out. The log shows one charge and the vendor got two.",
  },
  {
    head: "Logs are not a ledger",
    body: "When finance asks what the agents spent and on what, application logs are no answer. There is nothing to reconcile against.",
  },
];

const CTA_BUTTON =
  "inline-flex items-center justify-center rounded-md px-4 py-2.5 text-[15px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-brand";

export default function Home() {
  return (
    <>
      <SiteNav current="home" />

      <main>
        <header className="border-b border-line">
          <div className="mx-auto grid max-w-6xl gap-12 px-4 pt-14 pb-16 sm:px-6 sm:pt-20 sm:pb-20 lg:grid-cols-[minmax(0,1fr)_25rem] lg:items-center lg:gap-16">
            <div className="min-w-0">
              <p className="text-[15px] font-medium text-commit">
                The general ledger for AI agent spend
              </p>
              <h1 className="mt-4 font-display text-[2.6rem] font-semibold leading-[1.05] text-fg sm:text-6xl">
                One budget your agents can&apos;t break.
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-fg-dim">
                Stub puts every paid API call, x402 payment and LLM token your agents spend against
                one budget. Amazon Aurora DSQL refuses any write that would overdraw it, whichever
                code path sends it.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <PrimaryLink href="/proof">Try to break it</PrimaryLink>
                <SecondaryLink href="/dashboard">Open the console</SecondaryLink>
              </div>
              <div className="mt-6 inline-flex items-center gap-2 rounded-md border border-line bg-surface py-1 pl-3.5 pr-1 font-mono text-sm text-fg-dim">
                <span>npm install trystub</span>
                <CopyButton text="npm install trystub" />
              </div>
            </div>
            <RaceStatement />
          </div>
        </header>

        <Section
          title="Three answers from the database."
          intro="Each guarantee is a rule in Aurora DSQL, and each refusal comes back as a standard Postgres SQLSTATE. No application code can switch one off."
        >
          <ul className="grid gap-4 md:grid-cols-3">
            {REFUSALS.map((refusal) => (
              <li key={refusal.code} className="rounded-lg border border-line p-6">
                <p className="font-mono text-2xl font-medium text-deny">{refusal.code}</p>
                <h3 className="mt-3 font-semibold text-fg">{refusal.refuses}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-fg-dim">{refusal.short}</p>
              </li>
            ))}
          </ul>
          <p className="mt-8">
            <TextLink href="/how-it-works">Read how it works</TextLink>
          </p>
        </Section>

        <Section
          muted
          title="A budget alert is not a budget."
          intro={
            <>
              One team set a $7 budget alert and woke up to a bill of about $72,000. A runaway job
              had recursed across hundreds of parallel workers overnight, and the alert only
              reported it. <TextLink href={INCIDENT_URL}>The Register, December 2020</TextLink>
            </>
          }
        >
          <ul className="grid gap-8 md:grid-cols-3">
            {PROBLEMS.map((problem) => (
              <li key={problem.head}>
                <h3 className="font-semibold text-fg">{problem.head}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-fg-dim">{problem.body}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section
          title="One screen for the whole fleet's money."
          intro="Budgets for every team and agent, the journal as it posts, every refusal with its reason, and the controls to freeze or cap any of them. Continue as a guest to press every button on sample data, kept apart from the live ledger."
        >
          <a
            href="/dashboard"
            className="group block overflow-hidden rounded-lg border border-line-bright bg-ink shadow-[0_1px_2px_rgba(15,23,41,0.06),0_12px_32px_-12px_rgba(15,23,41,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-4"
          >
            <span className="flex items-center gap-3 border-b border-line bg-surface px-4 py-2.5">
              <span className="flex gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-line-bright" />
                <span className="h-2.5 w-2.5 rounded-full bg-line-bright" />
                <span className="h-2.5 w-2.5 rounded-full bg-line-bright" />
              </span>
              <span className="font-mono text-[13px] text-fg-mute group-hover:text-fg">
                trystub.vercel.app/dashboard
              </span>
            </span>
            <Image
              src={consoleShot}
              alt="The Stub console: the Northwind AI org budget with $475.88 left to spend of $500.00, two recent refusals, and a freeze-all-spending control."
              sizes="(min-width: 1152px) 1104px, 100vw"
              className="block h-auto w-full"
              priority={false}
            />
          </a>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
            <PrimaryLink href="/dashboard">Open the console</PrimaryLink>
            <p className="text-[15px] text-fg-dim">
              Continue as a guest, or sign in with the operator&apos;s token.
            </p>
          </div>
        </Section>

        <Section
          muted
          title="Reviewed against AWS Well-Architected."
          intro={
            <>
              The Well-Architected Review skill of Agent Toolkit found the budget check lived only
              in application code, and the app connected to the database as admin. Both are fixed
              and measured on the live clusters. Every number is copied from{" "}
              <TextLink href={RESULTS_URL}>RESULTS.md</TextLink>.
            </>
          }
        >
          <CompareTable head={["Measure", "Before", "After"]} rows={HEADLINE_ROWS} />
          <p className="mt-8">
            <TextLink href="/security">See the full security review</TextLink>
          </p>
        </Section>

        <Section
          title="Three lines in front of any paid call."
          intro="The SDK asks the ledger before money moves. The agent pays only after the spend commits."
        >
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-14">
            <CodeBlock title="agent.ts">{`import { StubClient } from "trystub";

const stub = new StubClient({
  apiKey: process.env.STUB_API_KEY,
});

if (await stub.guard({ vendorAccountId, amountUsd: 0.02 })) {
  await doThePaidThing();
}`}</CodeBlock>
            <ul className="space-y-5 text-[15px] leading-relaxed text-fg-dim">
              <li>
                <span className="font-semibold text-fg">No dependencies.</span> TypeScript, ESM and
                CommonJS, runs anywhere fetch exists.
              </li>
              <li>
                <span className="font-semibold text-fg">Safe retries.</span> Every spend carries an
                idempotency key, so a retry lands on the same ledger entry.
              </li>
              <li>
                <span className="font-semibold text-fg">LLM tokens too.</span> Hold an estimate, run
                the call once, settle the real token cost.
              </li>
              <li>
                <TextLink href="/docs">Get started in the docs</TextLink>
              </li>
            </ul>
          </div>
        </Section>

        <section className="bg-brand">
          <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-16 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-display text-[1.75rem] font-semibold leading-tight text-ink sm:text-[2rem]">
                See the database refuse it yourself.
              </h2>
              <p className="mt-3 max-w-xl text-[17px] leading-relaxed text-brand-dim">
                One button sends six statements to production as the app&apos;s own role. Or open
                the console as a guest and press every button.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
              <Link href="/proof" className={`${CTA_BUTTON} bg-ink text-fg hover:bg-surface`}>
                Try to break it
              </Link>
              <Link
                href="/dashboard"
                className={`${CTA_BUTTON} border border-brand-dim text-ink hover:border-ink`}
              >
                Open the console
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
