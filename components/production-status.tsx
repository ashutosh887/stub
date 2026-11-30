"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface Tally {
  runs: number;
  statements: number;
  refused: number;
  accepted: number;
}

export function ProductionStatus() {
  const [tally, setTally] = useState<Tally | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/proof", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((body: { tally: Tally | null } | null) => setTally(body?.tally ?? null))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  if (!tally || tally.statements === 0) return null;
  const clean = tally.accepted === 0;

  return (
    <Link href="/proof" className="inline-flex items-center gap-2 text-fg-dim hover:text-fg">
      <span
        aria-hidden="true"
        className={`h-2 w-2 rounded-full ${clean ? "bg-commit" : "bg-deny"}`}
      />
      Production ledger: {tally.refused.toLocaleString("en-US")} of{" "}
      {tally.statements.toLocaleString("en-US")} attack statements refused
    </Link>
  );
}
