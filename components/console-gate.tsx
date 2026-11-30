import { AdminLogin } from "@/components/admin-login";
import { GuestSignIn } from "@/components/guest-access";
import { SiteFooter } from "@/components/site-footer";
import { CodeBlock, Mono, SecondaryLink, TextLink } from "@/components/site-kit";
import { SiteNav } from "@/components/site-nav";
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
        <div className="mx-auto max-w-3xl px-4 pt-14 pb-20 sm:px-6 sm:pt-20">
          <h1 className="text-4xl font-semibold leading-[1.1] tracking-[-0.02em] text-fg sm:text-5xl">
            Try the console as a guest
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-fg-dim">
            Every page and button of the operator console, on sample agents. Spend, trip a limit,
            freeze an agent, run the drills. Guests get a sample ledger kept apart from the live
            one, so nothing you press reaches it. No sign-up and no token.
          </p>
          <div className="mt-8 w-fit">
            <GuestSignIn />
          </div>

          <h2 className="mt-16 text-sm font-semibold uppercase tracking-wide text-fg-dim">
            Other ways to check it
          </h2>
          <div className="mt-4 space-y-4">
            <section
              aria-labelledby="gate-proof"
              className="rounded-lg border border-line bg-ink p-6 sm:p-8"
            >
              <h3 id="gate-proof" className="text-xl font-semibold text-fg">
                Test the guarantee on production
              </h3>
              <p className="mt-2 leading-relaxed text-fg-dim">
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
              <h3 id="gate-local" className="text-xl font-semibold text-fg">
                Run the whole console yourself
              </h3>
              <p className="mt-2 leading-relaxed text-fg-dim">
                On local Postgres the console opens without a token, with sample agents and the same
                CHECK constraints as production. You need Docker and Node, not an AWS account.
              </p>
              <div className="mt-5">
                <CodeBlock caption="Then open http://localhost:3000/dashboard.">
                  {LOCAL_RUN}
                </CodeBlock>
              </div>
            </section>
          </div>

          <section aria-labelledby="gate-operator" className="mt-16 border-t border-line pt-10">
            <h2 id="gate-operator" className="text-xl font-semibold text-fg">
              Operator sign-in
            </h2>
            <p className="mt-2 leading-relaxed text-fg-dim">
              For the person who runs a Stub server. The token is the <Mono>ADMIN_TOKEN</Mono> you
              set when you deploy your own, as in{" "}
              <TextLink href="/docs#deploy">Deploy on Aurora DSQL</TextLink>. This server&apos;s
              token stays with its operator, because it can move real budgets.
            </p>
            <div className="mt-6 max-w-sm">
              <AdminLogin />
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
