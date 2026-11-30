import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { security } from "@/config";
import { SITE_URL } from "@/config/seo";

export type AppTab = "overview" | "incident" | "settlement" | "audit" | "attribution";

const TABS: Array<{ key: AppTab; label: string; href: string }> = [
  { key: "overview", label: "Overview", href: "/dashboard" },
  { key: "incident", label: "Incident replay", href: "/incident" },
  { key: "settlement", label: "Settlement", href: "/settlement" },
  { key: "audit", label: "Audit", href: "/audit" },
  { key: "attribution", label: "Attribution", href: "/attribution" },
];

export function AppTabs({ current }: { current: AppTab }) {
  return (
    <nav
      aria-label="Console"
      className="sticky top-14 z-30 border-b border-line bg-ink/90 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 [scrollbar-width:none] sm:gap-2 sm:px-6">
        {TABS.map((t) => {
          const active = current === t.key;
          return (
            <Link
              key={t.key}
              href={t.href}
              aria-current={active ? "page" : undefined}
              className={`-mb-px shrink-0 whitespace-nowrap border-b-2 px-2 py-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand sm:px-3 ${
                active
                  ? "border-brand text-fg"
                  : "border-transparent text-fg-dim hover:border-line-bright hover:text-fg"
              }`}
            >
              {t.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function ConsoleShell({ tab, children }: { tab: AppTab; children: React.ReactNode }) {
  return (
    <>
      <SiteNav current="dashboard" />
      <AppTabs current={tab} />
      {security.sandbox && <SandboxBar />}
      <main className="pb-16">{children}</main>
    </>
  );
}

function SandboxBar() {
  return (
    <div className="border-b border-line bg-surface">
      <p className="mx-auto max-w-6xl px-4 py-2.5 text-sm leading-relaxed text-fg-dim sm:px-6">
        <span className="font-medium text-fg">Sandbox.</span> Sample data in memory, so try
        anything: spend, freeze, add a policy, run the drills. It resets when the server restarts.
        Production opens this console only with the operator&apos;s token.{" "}
        <a
          href={`${SITE_URL}/proof`}
          className="text-fg underline decoration-line-bright underline-offset-4 hover:decoration-fg"
        >
          Try to break the live database
        </a>
      </p>
    </div>
  );
}
