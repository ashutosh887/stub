"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FOCUS } from "@/components/site-kit";
import { CONSOLE_URL, NAV_LINKS, type NavKey } from "@/config/nav";
import { GITHUB_URL } from "@/config/seo";

const MORE: { key: NavKey | "github"; href: string; label: string }[] = [
  { key: "dashboard", href: CONSOLE_URL, label: "Console" },
  { key: "github", href: GITHUB_URL, label: "GitHub" },
];

export function MobileMenu({ current }: { current?: NavKey }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
        className={`ml-1 inline-flex h-10 w-10 items-center justify-center rounded-md text-fg ${FOCUS}`}
      >
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
          {open ? (
            <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.6" />
          ) : (
            <path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="1.6" />
          )}
        </svg>
      </button>
      {open && (
        <div
          id="mobile-menu"
          className="absolute inset-x-0 top-16 border-b border-line bg-ink px-4 pb-6 shadow-sm"
        >
          <ul className="divide-y divide-line">
            {[...NAV_LINKS, ...MORE].map((link) => {
              const external = link.href.startsWith("http");
              const className = `block py-3.5 text-base ${current === link.key ? "font-medium text-fg" : "text-fg-dim"}`;
              return (
                <li key={link.key}>
                  {external ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className={className}
                      onClick={() => setOpen(false)}
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      href={link.href}
                      aria-current={current === link.key ? "page" : undefined}
                      className={className}
                      onClick={() => setOpen(false)}
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
