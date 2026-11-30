import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

async function sandboxed() {
  vi.stubEnv("STUB_SANDBOX", "1");
  vi.stubEnv("DATABASE_URL", "postgres://stub:stub@db.example.com:5432/stub");
  vi.stubEnv("DSQL_ENDPOINT", "cluster.example.com");
  vi.resetModules();
  const client = await import("@/db/client");
  const { SandboxPool } = await import("@/db/sandbox");
  return { client, SandboxPool };
}

describe("sandbox mode", () => {
  it("never opens a connection to a database server", async () => {
    const { client, SandboxPool } = await sandboxed();
    expect(client.getPool()).toBeInstanceOf(SandboxPool);
    expect(client.createBurstPool(4)).toBeInstanceOf(SandboxPool);
    expect(() => client.createDriverPool()).toThrow(/sandbox/);
    expect(() => client.createAppPool()).toThrow(/sandbox/);
    expect(() => client.createAdminPool()).toThrow(/sandbox/);
  });

  it("refuses an overspend with the same CHECK as production", async () => {
    const { client } = await sandboxed();
    const pool = client.getPool();
    const { rows } = await pool.query<{ n: number }>(
      "SELECT count(*)::int AS n FROM accounts WHERE type = 'org'",
    );
    expect(rows[0].n).toBeGreaterThan(0);
    await expect(
      pool.query("UPDATE accounts SET balance_micro = -1 WHERE type = 'org'"),
    ).rejects.toMatchObject({ code: "23514" });
    await expect(
      pool.query(
        "UPDATE accounts SET balance_micro = cap_micro + 1 WHERE type = 'org' AND cap_micro IS NOT NULL",
      ),
    ).rejects.toMatchObject({ code: "23514" });
  }, 30_000);
});
