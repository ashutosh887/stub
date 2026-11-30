import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

async function load() {
  vi.stubEnv("DATABASE_URL", "postgres://stub:stub@db.example.com:5432/stub");
  vi.resetModules();
  const client = await import("@/db/client");
  const guest = await import("@/db/guest");
  const { SandboxPool } = await import("@/db/sandbox");
  return { client, guest, SandboxPool };
}

describe("guest requests", () => {
  it("never open a connection to a database server", async () => {
    const { client, guest, SandboxPool } = await load();
    await guest.runAsGuest(async () => {
      expect(client.getPool()).toBeInstanceOf(SandboxPool);
      expect(await client.poolForRequest()).toBeInstanceOf(SandboxPool);
      expect(client.createBurstPool(4)).toBeInstanceOf(SandboxPool);
      expect(() => client.createDriverPool()).toThrow(/guest/);
      expect(() => client.createAppPool()).toThrow(/guest/);
      expect(() => client.createAdminPool()).toThrow(/guest/);
    });
    await guest.runAsCaller(async () => {
      expect(await client.poolForRequest()).not.toBeInstanceOf(SandboxPool);
    });
  });

  it("hit the same CHECK constraints as production", async () => {
    const { client, guest } = await load();
    await guest.runAsGuest(async () => {
      const { rows } = await client.query<{ n: number }>(
        "SELECT count(*)::int AS n FROM accounts WHERE type = 'org'",
      );
      expect(rows[0].n).toBeGreaterThan(0);
      await expect(
        client.query("UPDATE accounts SET balance_micro = -1 WHERE type = 'org'"),
      ).rejects.toMatchObject({ code: "23514" });
      await expect(
        client.query(
          "UPDATE accounts SET balance_micro = cap_micro + 1 WHERE type = 'org' AND cap_micro IS NOT NULL",
        ),
      ).rejects.toMatchObject({ code: "23514" });
    });
  }, 30_000);
});
