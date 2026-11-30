"use client";

import { useState } from "react";
import { FaCheck, FaRegCopy } from "react-icons/fa6";

export function CopyButton({ text, className = "" }: { text: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? "Copied" : "Copy to clipboard"}
      title={copied ? "Copied" : "Copy"}
      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-fg-mute transition-colors hover:bg-ink hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${className}`}
    >
      {copied ? (
        <FaCheck className="h-3.5 w-3.5 text-commit" />
      ) : (
        <FaRegCopy className="h-3.5 w-3.5" />
      )}
      <span aria-live="polite" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </button>
  );
}
