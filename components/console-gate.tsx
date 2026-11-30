import { AdminLogin } from "@/components/admin-login";
import { SiteFooter } from "@/components/site-footer";
import { CodeBlock, PrimaryLink, SecondaryLink, TextLink } from "@/components/site-kit";
import { SiteNav } from "@/components/site-nav";
import { CONSOLE_URL } from "@/config/nav";
import { GITHUB_URL } from "@/config/seo";

const LOCAL_RUN = `git clone ${GITHUB_URL} && cd stub
npm install && npm run db:up
echo 'DATABASE_URL=postgres://stub:stub@localhost:5432/stub' >> .env
npm run migrate && npm run seed && npm run seed:activity
npm run dev`;

export function ConsoleGate() {
  return (
    <>
      <SiteNav current="dashboard" />
      <main className="border-b border-line bg-surface">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 pt-14 pb-20 sm:px-6 sm:pt-20 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
          <div className="min-w-0">
            <h1 className="max-w-2xl text-4xl font-semibold leading-[1.1] tracking-[-0.02em] text-fg sm:text-5xl">
              This console belongs to the operator.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-fg-dim">
              It shows a live ledger&apos;s balances, entries and policies, and it can freeze agents
              and change budgets. So in production it opens only with the operator&apos;s token.
              Without one, there are three ways in.
            </p>

            <div className="mt-10 space-y-4">
              <section
                aria-labelledby="gate-sandbox"
                className="rounded-lg border border-fg bg-ink p-6 sm:p-8"
              >
                <h2 id="gate-sandbox" className="text-xl font-semibold text-fg">
                  Use the same console in the sandbox
                </h2>
                <p className="mt-2 max-w-xl leading-relaxed text-fg-dim">
                  Every page and button, on sample agents held in memory. Spend, trip a limit,
                  freeze an agent, run the drills. No sign-in, and nothing reaches the production
                  ledger.
                </p>
                <div className="mt-5">
                  <PrimaryLink href={CONSOLE_URL}>Open the sandbox console</PrimaryLink>
                </div>
              </section>

              <section
                aria-labelledby="gate-proof"
                className="rounded-lg border border-line bg-ink p-6 sm:p-8"
              >
                <h2 id="gate-proof" className="text-xl font-semibold text-fg">
                  Test the guarantee on production
                </h2>
                <p className="mt-2 max-w-xl leading-relaxed text-fg-dim">
                  Six statements try to overspend a budget or rewrite the ledger, sent as the
                  app&apos;s own database role. Aurora DSQL answers each one, and nothing persists.
                </p>
                <div className="mt-5">
                  <SecondaryLink href="/proof">Try to break it</SecondaryLink>
                </div>
              </section>

              <section
                aria-labelledby="gate-local"
                className="rounded-lg border border-line bg-ink p-6 sm:p-8"
              >
                <h2 id="gate-local" className="text-xl font-semibold text-fg">
                  Run the whole console yourself
                </h2>
                <p className="mt-2 max-w-xl leading-relaxed text-fg-dim">
                  On local Postgres the console opens without a token, with sample agents and the
                  same CHECK constraints as production. You need Docker and Node, not an AWS
                  account.
                </p>
                <div className="mt-5">
                  <CodeBlock caption="Then open http://localhost:3000/dashboard.">
                    {LOCAL_RUN}
                  </CodeBlock>
                </div>
                <p className="mt-4 text-[15px] text-fg-dim">
                  <TextLink href="/docs#deploy">The docs</TextLink> cover the Aurora DSQL path too.
                </p>
              </section>
            </div>
          </div>

          <aside className="lg:pt-2">
            <div className="rounded-lg border border-line bg-ink p-6 shadow-sm lg:sticky lg:top-24">
              <AdminLogin />
            </div>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
