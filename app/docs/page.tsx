import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { CodeBlock, Mono, TextLink } from "@/components/site-kit";
import { FAQS, FAQ_SCHEMA, GITHUB_URL, NPM_URL } from "@/config/seo";

export const dynamic = "force-static";

export const metadata = {
  title: "Docs",
  description:
    "Install the trystub SDK, guard a paid call, pay exactly once, meter LLM tokens, run Stub on local Postgres or Aurora DSQL, and add the database guardrail to CI.",
  alternates: { canonical: "/docs" },
};

const BLOB = `${GITHUB_URL}/blob/main`;

const TOC: { group: string; items: { id: string; title: string }[] }[] = [
  {
    group: "SDK",
    items: [
      { id: "install", title: "Install" },
      { id: "guard", title: "Guard a paid call" },
      { id: "exactly-once", title: "Pay exactly once" },
      { id: "llm", title: "Meter LLM tokens" },
      { id: "retries", title: "Retries and timeouts" },
      { id: "operator", title: "Operator calls" },
      { id: "api", title: "API reference" },
    ],
  },
  {
    group: "Server",
    items: [
      { id: "run-locally", title: "Run it locally" },
      { id: "deploy", title: "Deploy on Aurora DSQL" },
      { id: "guardrail", title: "Guardrail in CI" },
    ],
  },
  { group: "Help", items: [{ id: "faq", title: "Questions" }] },
];

const API = [
  ["new StubClient(options)", "apiKey, baseUrl, fetch, timeoutMs, maxRetries, retryDelayMs"],
  ["stub.guard(input)", "true only if the spend committed"],
  ["stub.spend(input)", "a single debit, with its result"],
  ["stub.reserve(input)", "hold funds against every cap"],
  ["stub.settle(reservationId, actualUsd?)", "book the real cost, refund the rest"],
  ["stub.release(reservationId)", "return a hold"],
  ["stub.sweep()", "operator only: reclaim expired holds"],
  ["stub.provisionShards(accountId, shards?)", "operator only: shard a hot budget"],
];

function DocSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-24 border-t border-line pt-10 first:border-t-0 first:pt-0"
    >
      <h2 className="text-2xl font-semibold tracking-[-0.02em] text-fg">{title}</h2>
      <div className="mt-4 space-y-5 text-[16px] leading-relaxed text-fg-dim">{children}</div>
    </section>
  );
}

export default function Docs() {
  return (
    <>
      <SiteNav current="docs" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_SCHEMA) }}
      />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 pt-12 pb-20 sm:px-6 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-14 lg:pt-16">
        <aside className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
          <nav aria-label="Docs" className="text-sm">
            {TOC.map((group) => (
              <div key={group.group} className="mb-6">
                <p className="font-semibold text-fg">{group.group}</p>
                <ul className="mt-2 space-y-1 border-l border-line">
                  {group.items.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className="-ml-px block border-l border-transparent py-1 pl-3 text-fg-dim transition-colors hover:border-fg-mute hover:text-fg"
                      >
                        {item.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 max-w-3xl">
          <h1 className="text-4xl font-semibold leading-tight tracking-[-0.02em] text-fg">Docs</h1>
          <p className="mt-4 text-lg leading-relaxed text-fg-dim">
            The <TextLink href={NPM_URL}>trystub</TextLink> SDK talks to a Stub server, and the
            server&apos;s database has the final word on every spend. Start with the SDK, or run the
            whole server on your laptop first.
          </p>

          <div className="mt-12 space-y-12">
            <DocSection id="install" title="Install">
              <p>No dependencies. TypeScript, ESM and CommonJS, runs anywhere fetch exists.</p>
              <CodeBlock>npm install trystub</CodeBlock>
            </DocSection>

            <DocSection id="guard" title="Guard a paid call">
              <p>
                <Mono>guard()</Mono> asks the ledger for the money and returns true only if the
                spend committed. Do the paid thing after it, never before.
              </p>
              <CodeBlock title="agent.ts">{`import { StubClient } from "trystub";

const stub = new StubClient({
  apiKey: process.env.STUB_API_KEY,
  baseUrl: process.env.STUB_URL,
});

const allowed = await stub.guard({
  vendorAccountId,
  amountUsd: 0.02,
  intent: "fetch market data",
});

if (allowed) await doThePaidThing();`}</CodeBlock>
              <p>
                A scoped API key pins spends to one budget account. A denial is recorded in the
                ledger with its reason, such as <Mono>cap_exceeded</Mono> or{" "}
                <Mono>vendor_blocked</Mono>.
              </p>
            </DocSection>

            <DocSection id="exactly-once" title="Pay exactly once">
              <p>
                When the payment can&apos;t be taken back, reserve first, pay once, then settle the
                real cost. <Mono>payThroughStub</Mono> runs <Mono>pay()</Mono> exactly once, settles
                for the actual amount and refunds the difference. If the hold is denied it throws{" "}
                <Mono>BudgetDeniedError</Mono> and never pays. If <Mono>pay()</Mono> throws, the
                hold is released.
              </p>
              <CodeBlock title="x402.ts">{`import { payThroughStub } from "trystub/x402";

const data = await payThroughStub(stub, vendorAccountId, {
  status: 402,
  priceUsd: 0.04,
  intent: "fetch market data",
  costCenter: "Marketing",
  pay: async () => {
    const res = await fetchPaidResource();
    return { result: res.body, actualUsd: res.chargedUsd };
  },
});`}</CodeBlock>
            </DocSection>

            <DocSection id="llm" title="Meter LLM tokens">
              <p>
                <Mono>meterLLM</Mono> holds an estimate, runs the call once, then settles the real
                token cost. It reads OpenAI and Anthropic usage, including cached input. You supply
                the rates, because a price table inside a package goes stale.
              </p>
              <CodeBlock title="llm.ts">{`import { meterLLM, estimateUsd } from "trystub/llm";

const pricing = { inputPerMTok: 3, outputPerMTok: 15 };

const response = await meterLLM(
  stub,
  {
    vendorAccountId,
    pricing,
    estimatedUsd: estimateUsd(promptTokens, maxOutputTokens, pricing),
  },
  () => callTheModel(),
);`}</CodeBlock>
            </DocSection>

            <DocSection id="retries" title="Retries and timeouts">
              <p>
                Every call has a timeout and bounded retries on network errors, 429 and 5xx. The
                client attaches an idempotency key to each spend and reserve, so a retry of a
                committed request lands on the same ledger entry. Denials and other 4xx answers are
                never retried.
              </p>
              <CodeBlock>{`new StubClient({
  baseUrl,
  apiKey,
  timeoutMs: 10_000,
  maxRetries: 2,
  retryDelayMs: 200,
});`}</CodeBlock>
            </DocSection>

            <DocSection id="operator" title="Operator calls">
              <p>
                Two calls are for whoever runs the server. Construct the client with the
                server&apos;s <Mono>ADMIN_TOKEN</Mono> as <Mono>apiKey</Mono>, never an agent&apos;s
                key.
              </p>
              <CodeBlock>{`const admin = new StubClient({
  apiKey: process.env.STUB_ADMIN_TOKEN,
  baseUrl: process.env.STUB_URL,
});

await admin.sweep();
await admin.provisionShards(accountId);`}</CodeBlock>
            </DocSection>

            <DocSection id="api" title="API reference">
              <dl className="divide-y divide-line overflow-hidden rounded-md border border-line">
                {API.map(([call, what]) => (
                  <div key={call} className="grid gap-1 px-4 py-3 sm:grid-cols-2 sm:gap-4">
                    <dt className="break-words font-mono text-[13px] text-fg">{call}</dt>
                    <dd className="text-[15px] text-fg-dim">{what}</dd>
                  </div>
                ))}
              </dl>
              <p>
                <Mono>input</Mono> takes <Mono>vendorAccountId</Mono>, <Mono>amountUsd</Mono>, and
                optionally <Mono>intent</Mono>, <Mono>costCenter</Mono>, <Mono>idempotencyKey</Mono>
                , <Mono>budgetAccountId</Mono> and <Mono>receipt</Mono>. The full reference is in
                the <TextLink href={`${BLOB}/sdk/README.md`}>SDK README</TextLink>.
              </p>
            </DocSection>

            <DocSection id="run-locally" title="Run it locally">
              <p>
                No AWS account needed. On local Postgres the console opens without a token, with
                sample agents, and the same CHECK constraints refuse an overspend. Transactions run
                at <Mono>SERIALIZABLE</Mono>, so you hit the same 40001 conflicts as Aurora DSQL.
                You need Docker and Node.
              </p>
              <CodeBlock caption="Then open http://localhost:3000/dashboard.">{`git clone ${GITHUB_URL} && cd stub
npm install && npm run db:up
echo 'DATABASE_URL=postgres://stub:stub@localhost:5432/stub' >> .env
npm run migrate && npm run seed && npm run seed:activity
npm run dev`}</CodeBlock>
              <p>To watch ten agents race one budget and the database refuse the overspend:</p>
              <CodeBlock>{`npm run test:local
npm run race:bypass`}</CodeBlock>
            </DocSection>

            <DocSection id="deploy" title="Deploy on Aurora DSQL">
              <p>
                Stub runs as a standard Next.js app and holds no AWS keys. Leave{" "}
                <Mono>DATABASE_URL</Mono> unset and set the <Mono>DSQL_*</Mono> variables instead.
                Then create the schema, the <Mono>stub_app</Mono> role and the sample data:
              </p>
              <CodeBlock>{`cp .env.example .env
npm run check:db
npm run migrate && npm run db:app-role && npm run seed`}</CodeBlock>
              <p>
                In production each function assumes the IAM role in{" "}
                <Mono>infra/stub-app-role.yaml</Mono> through Vercel OIDC and connects as{" "}
                <Mono>stub_app</Mono>. Set <Mono>ADMIN_TOKEN</Mono> for the console. Without it,
                every admin route answers 401. Add <Mono>DSQL_ENDPOINT_PEER</Mono> for automatic
                failover to the peer Region. The full steps are in the{" "}
                <TextLink href={`${GITHUB_URL}#deployment`}>README</TextLink>.
              </p>
            </DocSection>

            <DocSection id="guardrail" title="Guardrail in CI">
              <p>
                The same refusals run as a GitHub Action against your own Postgres or Aurora DSQL.
                It connects as your app role, sends statements that role must never be allowed to
                run, and fails the build if the database accepts any of them.
              </p>
              <CodeBlock title=".github/workflows/ci.yml">{`- uses: ashutosh887/stub/.github/actions/db-guardrail@main
  with:
    database-url: postgres://app_user@localhost:5432/app
    password: ci-only
    probes: guardrail/probes.json`}</CodeBlock>
              <p>
                Each probe is <Mono>{`{ "id", "sql", "expect" }`}</Mono>, where <Mono>expect</Mono>{" "}
                is the SQLSTATE the database must return. See the{" "}
                <TextLink href={`${GITHUB_URL}/tree/main/.github/actions/db-guardrail`}>
                  action&apos;s README
                </TextLink>{" "}
                for Aurora DSQL tokens.
              </p>
            </DocSection>

            <DocSection id="faq" title="Questions">
              <div className="divide-y divide-line overflow-hidden rounded-md border border-line">
                {FAQS.map((faq) => (
                  <details key={faq.question} className="group">
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-6 px-5 py-4 font-medium text-fg hover:bg-surface [&::-webkit-details-marker]:hidden">
                      {faq.question}
                      <span
                        aria-hidden
                        className="mt-0.5 shrink-0 font-mono text-fg-mute group-open:hidden"
                      >
                        +
                      </span>
                      <span
                        aria-hidden
                        className="mt-0.5 hidden shrink-0 font-mono text-fg-mute group-open:inline"
                      >
                        -
                      </span>
                    </summary>
                    <p className="px-5 pb-5 text-[15px] leading-relaxed text-fg-dim">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </DocSection>
          </div>
        </main>
      </div>
      <SiteFooter />
    </>
  );
}
