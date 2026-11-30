import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { PageHeader, PrimaryLink, SecondaryLink, Section, TextLink } from "@/components/site-kit";
import { CONSOLE_PAGES, FEATURE_GROUPS } from "@/config/content";
import { CONSOLE_URL } from "@/config/nav";

export const dynamic = "force-static";

export const metadata = {
  title: "Features",
  description:
    "What Stub does for a fleet of AI agents: hierarchical budgets and policy, exactly-once settlement, LLM token metering, a hash-chained double-entry ledger, cost attribution and an operator console.",
  alternates: { canonical: "/features" },
};

export default function Features() {
  return (
    <>
      <SiteNav current="features" />
      <main>
        <PageHeader
          title="Everything a fleet's spend needs, in one ledger."
          intro="Budgets and policy decide whether a spend may happen. Settlement makes sure it is paid once. The ledger keeps a record finance can reconcile against."
        />

        {FEATURE_GROUPS.map((group, i) => (
          <Section
            key={group.id}
            id={group.id}
            title={group.title}
            intro={group.intro}
            muted={i % 2 === 1}
          >
            <ul className="grid gap-x-10 gap-y-9 md:grid-cols-2">
              {group.items.map((item) => (
                <li key={item.head} className="border-t border-line pt-5">
                  <h3 className="font-semibold text-fg">{item.head}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-fg-dim">{item.body}</p>
                  <p className="mt-3 flex flex-wrap gap-x-3">
                    {item.sources.map((source) => (
                      <a
                        key={source.href}
                        href={source.href}
                        target="_blank"
                        rel="noreferrer"
                        className="font-mono text-xs text-fg-mute underline decoration-line-bright underline-offset-4 transition-colors hover:text-fg"
                      >
                        {source.label}
                      </a>
                    ))}
                  </p>
                </li>
              ))}
            </ul>
          </Section>
        ))}

        <Section
          id="console"
          muted={FEATURE_GROUPS.length % 2 === 1}
          title="The operator console"
          intro={
            <>
              Five pages over the ledger. The sandbox opens them to anyone, on sample data held in
              memory. In production they open only with the operator&apos;s token.
            </>
          }
        >
          <ul className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {CONSOLE_PAGES.map((page) => (
              <li key={page.head} className="bg-ink p-6">
                <h3 className="font-semibold text-fg">{page.head}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-fg-dim">{page.body}</p>
              </li>
            ))}
            <li className="flex flex-col justify-center gap-3 bg-ink p-6">
              <PrimaryLink href={CONSOLE_URL}>Open the sandbox console</PrimaryLink>
              <SecondaryLink href="/docs#run-locally">Run it locally</SecondaryLink>
              <SecondaryLink href="/dashboard">Operator sign-in</SecondaryLink>
            </li>
          </ul>
        </Section>

        <Section
          title="Not built yet"
          intro={
            <>
              Stripe and AP2 adapters, Slack, email and webhook alerts, role-based access,
              multi-tenancy and a streaming change feed are on the roadmap, not in the product. The{" "}
              <TextLink href="/how-it-works">design</TextLink> shows what ships today.
            </>
          }
        />
      </main>
      <SiteFooter />
    </>
  );
}
