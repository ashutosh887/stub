"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { BUTTON, Notice } from "@/components/console-kit";

async function call(method: "POST" | "DELETE", body?: unknown) {
  const res = await fetch("/api/auth", {
    method,
    headers: body ? { "content-type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error ?? "request failed");
  }
}

export function GuestSignIn() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [pending, startTransition] = useTransition();

  async function enter() {
    setBusy(true);
    setError(null);
    try {
      await call("POST", { guest: true });
      startTransition(() => router.refresh());
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <button type="button" onClick={enter} disabled={busy || pending} className={BUTTON.primary}>
        {busy || pending ? "Opening…" : "Continue as guest"}
      </button>
      {error && <Notice tone="deny">{error}</Notice>}
    </div>
  );
}

export function GuestSignOut() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      onClick={async () => {
        await call("DELETE").catch(() => {});
        startTransition(() => router.refresh());
      }}
      disabled={pending}
      className="text-fg underline decoration-line-bright underline-offset-4 hover:decoration-fg"
    >
      Leave guest view
    </button>
  );
}
