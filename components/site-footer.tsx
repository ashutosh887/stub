import Link from "next/link";
import { BrandLockup } from "@/components/brand-mark";
import { ProductionStatus } from "@/components/production-status";
import { security } from "@/config";
import { FOOTER_COLUMNS } from "@/config/nav";
import sdkPackage from "@/sdk/package.json";

const LINK = "text-fg-dim transition-colors hover:text-fg";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 pt-14 pb-10 sm:px-6 md:grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,1fr))]">
        <div>
          <Link href="/" className="inline-flex items-center gap-2">
            <BrandLockup />
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-fg-dim">
            The general ledger for agent spend. One budget your agents can&apos;t break, enforced by
            Amazon Aurora DSQL.
          </p>
        </div>
        {FOOTER_COLUMNS.map((column) => (
          <div key={column.head}>
            <h2 className="text-sm font-semibold text-fg">{column.head}</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {column.links.map((link) => (
                <li key={link.key}>
                  {link.href.startsWith("http") ? (
                    <a href={link.href} target="_blank" rel="noreferrer" className={LINK}>
                      {link.label}
                    </a>
                  ) : (
                    <Link href={link.href} className={LINK}>
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-fg-mute sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>MIT licensed. Built with Next.js on Vercel.</p>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
            {security.sandbox ? <p>Sandbox: sample data in memory</p> : <ProductionStatus />}
            <p className="font-mono text-[13px]">trystub {sdkPackage.version}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
