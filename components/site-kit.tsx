import Link from "next/link";
import { CopyButton } from "@/components/copy-button";
import { GITHUB_URL } from "@/config/seo";

export interface Citation {
  label: string;
  href: string;
  code?: boolean;
}

export const repoFile = (path: string, label = path): Citation => ({
  label,
  href: `${GITHUB_URL}/blob/main/${path}`,
  code: true,
});

export const RESULTS_URL = `${GITHUB_URL}/blob/main/measurements/wa-review/RESULTS.md`;

export const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-ink";

const BUTTON_BASE = `inline-flex items-center justify-center rounded-md px-4 py-2.5 text-[15px] font-medium transition-colors ${FOCUS}`;

function isExternal(href: string) {
  return href.startsWith("http");
}

function AnyLink({
  href,
  className,
  children,
}: {
  href: string;
  className: string;
  children: React.ReactNode;
}) {
  if (isExternal(href)) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

export function PrimaryLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <AnyLink href={href} className={`${BUTTON_BASE} bg-brand text-ink hover:bg-brand-bright`}>
      {children}
    </AnyLink>
  );
}

export function SecondaryLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <AnyLink
      href={href}
      className={`${BUTTON_BASE} border border-line-bright bg-ink text-fg hover:border-fg-mute hover:bg-surface`}
    >
      {children}
    </AnyLink>
  );
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <AnyLink
      href={href}
      className="font-medium text-fg underline decoration-brand-dim decoration-1 underline-offset-4 transition-colors hover:decoration-fg"
    >
      {children}
    </AnyLink>
  );
}

export function Stamp({
  code,
  label = "Refused",
  className = "",
}: {
  code: string;
  label?: string;
  className?: string;
}) {
  return (
    <span className={`stamp text-deny ${className}`}>
      {label && <span className="font-sans text-[0.9em]">{label}</span>}
      {code}
    </span>
  );
}

export function PageHeader({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 pt-14 pb-12 sm:px-6 sm:pt-20 sm:pb-16">
        <h1 className="max-w-3xl font-display text-4xl font-semibold leading-[1.1] text-fg sm:text-5xl">
          {title}
        </h1>
        {intro && <div className="mt-5 max-w-2xl text-lg leading-relaxed text-fg-dim">{intro}</div>}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </header>
  );
}

export function Section({
  id,
  title,
  intro,
  sources = [],
  muted = false,
  children,
}: {
  id?: string;
  title: string;
  intro?: React.ReactNode;
  sources?: Citation[];
  muted?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className={`scroll-mt-20 border-b border-line last:border-b-0 ${muted ? "bg-surface" : ""}`}
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <h2 className="max-w-3xl font-display text-[1.75rem] font-semibold leading-tight text-fg sm:text-[2rem]">
          {title}
        </h2>
        {intro && (
          <div className="mt-4 max-w-2xl text-[17px] leading-relaxed text-fg-dim">{intro}</div>
        )}
        {children && <div className="mt-10">{children}</div>}
        {sources.length > 0 && <Sources items={sources} className="mt-8" />}
      </div>
    </section>
  );
}

export function Sources({ items, className = "" }: { items: Citation[]; className?: string }) {
  return (
    <p
      className={`flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm text-fg-mute ${className}`}
    >
      <span>Source</span>
      {items.map((item) => (
        <AnyLink
          key={item.href}
          href={item.href}
          className={`break-all text-fg-dim underline decoration-line-bright underline-offset-4 transition-colors hover:text-fg hover:decoration-fg-mute ${item.code ? "font-mono text-[13px]" : ""}`}
        >
          {item.label}
        </AnyLink>
      ))}
    </p>
  );
}

export function CodeBlock({
  children,
  caption,
  title,
}: {
  children: string;
  caption?: React.ReactNode;
  title?: string;
}) {
  return (
    <figure className="min-w-0">
      <div className="relative overflow-hidden rounded-md border border-line bg-surface">
        {title && (
          <div className="border-b border-line px-4 py-2 pr-12 font-mono text-xs text-fg-mute">
            {title}
          </div>
        )}
        <pre className="overflow-x-auto py-3.5 pl-4 pr-12 font-mono text-[13px] leading-[1.7] text-fg">
          <code>{children}</code>
        </pre>
        <CopyButton text={children} className="absolute right-1.5 top-1.5" />
      </div>
      {caption && <figcaption className="mt-2.5 text-sm text-fg-mute">{caption}</figcaption>}
    </figure>
  );
}

export function Mono({ children }: { children: React.ReactNode }) {
  return (
    <code className="rounded bg-surface-2 px-1 py-0.5 font-mono text-[0.86em] text-fg">
      {children}
    </code>
  );
}

export function NumberedStep({
  n,
  head,
  children,
}: {
  n: number;
  head: string;
  children: React.ReactNode;
}) {
  return (
    <li className="grid grid-cols-[2rem_minmax(0,1fr)] gap-3">
      <span className="flex h-7 w-7 items-center justify-center rounded-full border border-line-bright font-mono text-[13px] text-fg-dim">
        {n}
      </span>
      <div>
        <h3 className="font-semibold text-fg">{head}</h3>
        <p className="mt-1 leading-relaxed text-fg-dim">{children}</p>
      </div>
    </li>
  );
}

export function CompareTable({
  head,
  rows,
}: {
  head: [string, string, string];
  rows: { measure: string; before: string; after: string; sources?: Citation[] }[];
}) {
  return (
    <div className="overflow-hidden rounded-md border border-line">
      <div className="hidden grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1.2fr)] gap-6 border-b border-line bg-surface px-5 py-3 text-sm font-medium text-fg-dim md:grid">
        <span>{head[0]}</span>
        <span>{head[1]}</span>
        <span>{head[2]}</span>
      </div>
      <ul className="divide-y divide-line">
        {rows.map((row) => (
          <li
            key={row.measure}
            className="grid gap-1.5 px-5 py-4 text-[15px] md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1.2fr)] md:gap-6"
          >
            <div className="min-w-0">
              <div className="font-medium text-fg md:font-normal">{row.measure}</div>
              {row.sources && row.sources.length > 0 && (
                <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
                  {row.sources.map((s) => (
                    <AnyLink
                      key={s.href}
                      href={s.href}
                      className="break-all font-mono text-xs text-fg-mute underline decoration-line-bright underline-offset-4 hover:text-fg"
                    >
                      {s.label}
                    </AnyLink>
                  ))}
                </div>
              )}
            </div>
            <div className="min-w-0 text-fg-mute">
              <span className="mr-2 text-xs md:hidden">{head[1]}</span>
              <span className="[font-variant-numeric:tabular-nums]">{row.before}</span>
            </div>
            <div className="min-w-0 font-medium text-commit">
              <span className="mr-2 text-xs font-normal text-fg-mute md:hidden">{head[2]}</span>
              <span className="[font-variant-numeric:tabular-nums]">{row.after}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
