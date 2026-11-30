import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { PoolClient, QueryResult, QueryResultRow } from "pg";
import type { PGlite } from "@electric-sql/pglite";
import type { Connectable } from "./failover";

const TABLES_WITH_TIME = ["accounts", "entries", "denials", "reservations", "policies", "agents"];
const SAMPLE_SPAN_MS = 5 * 86_400_000;

function file(name: string): string {
  return readFileSync(join(process.cwd(), "db", name), "utf8");
}

function schema(): string {
  return file("schema.sql")
    .split("\n")
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n")
    .replace(/CREATE\s+INDEX\s+ASYNC/gi, "CREATE INDEX")
    .replace(/\bNOT\s+VALID\b/gi, "");
}

async function boot(): Promise<PGlite> {
  const { PGlite } = await import("@electric-sql/pglite");
  const db = await PGlite.create();
  await db.exec(schema());
  await db.exec(file("sandbox-seed.sql"));
  const { rows } = await db.query<{ first: Date | null; latest: Date | null }>(
    "SELECT min(created_at) AS first, max(created_at) AS latest FROM entries",
  );
  const first = rows[0]?.first;
  const latest = rows[0]?.latest;
  if (first && latest) {
    const seededSpanMs = new Date(latest).getTime() - new Date(first).getTime();
    const stretch = seededSpanMs > 0 ? SAMPLE_SPAN_MS / seededSpanMs : 1;
    const end = new Date(Date.now() - 5 * 60_000);
    for (const table of TABLES_WITH_TIME) {
      await db.query(
        `UPDATE ${table} SET created_at = $1::timestamptz - ($2::timestamptz - created_at) * $3::float8`,
        [end, latest, stretch],
      );
    }
  }
  return db;
}

function toResult<R extends QueryResultRow>(res: {
  rows: unknown[];
  affectedRows?: number;
  fields: { name: string; dataTypeID: number }[];
}): QueryResult<R> {
  return {
    rows: res.rows as R[],
    rowCount: res.affectedRows ?? res.rows.length,
    command: "",
    oid: 0,
    fields: res.fields.map((f) => ({
      name: f.name,
      dataTypeID: f.dataTypeID,
      tableID: 0,
      columnID: 0,
      dataTypeSize: 0,
      dataTypeModifier: 0,
      format: "text",
    })),
  };
}

export class SandboxPool implements Connectable {
  private db: Promise<PGlite> | undefined;
  private queue: Promise<void> = Promise.resolve();

  private open(): Promise<PGlite> {
    this.db ??= boot();
    return this.db;
  }

  private async lock(): Promise<() => void> {
    let unlock!: () => void;
    const next = new Promise<void>((resolve) => (unlock = resolve));
    const previous = this.queue;
    this.queue = previous.then(() => next);
    await previous;
    return unlock;
  }

  private async run<R extends QueryResultRow>(text: string, params?: unknown[]) {
    const db = await this.open();
    return toResult<R>(await db.query(text, params as unknown[]));
  }

  async query<R extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[],
  ): Promise<QueryResult<R>> {
    const unlock = await this.lock();
    try {
      return await this.run<R>(text, params);
    } finally {
      unlock();
    }
  }

  async connect(): Promise<PoolClient> {
    const unlock = await this.lock();
    let released = false;
    const client = {
      query: <R extends QueryResultRow>(text: string, params?: unknown[]) =>
        this.run<R>(text, params),
      release: () => {
        if (released) return;
        released = true;
        unlock();
      },
      on: () => client,
      off: () => client,
    };
    return client as unknown as PoolClient;
  }

  async end(): Promise<void> {}
}
