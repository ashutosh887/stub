import Image from "next/image";
import Link from "next/link";
import { FaGithub } from "react-icons/fa6";
import { MobileMenu } from "@/components/mobile-menu";
import { FOCUS } from "@/components/site-kit";
import { NAV_LINKS, type NavKey } from "@/config/nav";
import { GITHUB_URL } from "@/config/seo";

export function SiteNav({ current }: { current?: NavKey }) {
  return (
    <nav
      aria-label="Main"
      className="sticky top-0 z-40 border-b border-line bg-ink/90 backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            aria-label="Stub home"
            aria-current={current === "home" ? "page" : undefined}
            className={`flex shrink-0 items-center gap-2 rounded-md ${FOCUS}`}
          >
            <Image
              src="/logo.png"
              alt=""
              width={26}
              height={26}
              className="rounded-[5px]"
              priority
            />
            <span className="text-lg font-semibold tracking-[-0.02em] text-fg">Stub</span>
          </Link>
          <ul className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => (
              <li key={link.key}>
                <Link
                  href={link.href}
                  aria-current={current === link.key ? "page" : undefined}
                  className={`rounded-md px-3 py-2 text-[15px] transition-colors hover:text-fg ${FOCUS} ${
                    current === link.key ? "font-medium text-fg" : "text-fg-dim"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center gap-1">
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="Stub on GitHub"
            className={`hidden rounded-md p-2 text-fg-dim transition-colors hover:text-fg sm:inline-flex ${FOCUS}`}
          >
            <FaGithub className="h-5 w-5" />
          </a>
          <Link
            href="/dashboard"
            aria-current={current === "dashboard" ? "page" : undefined}
            className={`hidden rounded-md px-3 py-2 text-[15px] transition-colors hover:text-fg md:inline-flex ${FOCUS} ${
              current === "dashboard" ? "font-medium text-fg" : "text-fg-dim"
            }`}
          >
            Console
          </Link>
          <Link
            href="/proof"
            aria-current={current === "proof" ? "page" : undefined}
            className={`ml-1 inline-flex rounded-md bg-brand px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:bg-brand-bright ${FOCUS}`}
          >
            Try to break it
          </Link>
          <MobileMenu current={current} />
        </div>
      </div>
    </nav>
  );
}
