import { beforeEach, describe, expect, it, vi } from "vitest";
import { resetRateLimits } from "@/lib/rate-limit";

const BUDGET = "3bfd0c1a-0000-4000-8000-000000000001";
const VENDOR = "3bfd0c1a-0000-4000-8000-000000000002";
const TOKEN = "correct-horse-battery-staple";

const calls = vi.hoisted(() => ({ approve: [] as unknown[] }));

vi.mock("@/lib/data", () => ({
  store: {},
  resolveApiKey: async (key: string) =>
    key === "stub_sk_agent" ? { agentId: "agent-1", accountId: BUDGET } : null,
}));

vi.mock("@/core/sharded", () => ({
  spendAuto: async (_store: unknown, request: { approve?: boolean }) => {
    calls.approve.push(request.approve);
    return { status: "committed" };
  },
}));

vi.mock("@/core/settlement", () => ({
  reserve: async (_store: unknown, request: { approve?: boolean }) => {
    calls.approve.push(request.approve);
    return { status: "held" };
  },
}));

vi.stubEnv("ADMIN_TOKEN", TOKEN);

const { POST: spend } = await import("@/app/api/spend/route");
const { POST: reserve } = await import("@/app/api/reserve/route");

function post(headers: Record<string, string>) {
  return new Request("http://localhost/api", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify({
      budgetAccountId: BUDGET,
      vendorAccountId: VENDOR,
      amountUsd: "500",
      approve: true,
    }),
  });
}

describe.each([
  ["spend", spend],
  ["reserve", reserve],
])("%s approval", (_name, handler) => {
  beforeEach(() => {
    calls.approve.length = 0;
    resetRateLimits();
  });

  it("ignores approve from an agent's own key", async () => {
    const res = await handler(post({ authorization: "Bearer stub_sk_agent" }) as never);
    expect(res.status).toBe(200);
    expect(calls.approve).toEqual([false]);
  });

  it("honours approve from the operator", async () => {
    const res = await handler(post({ cookie: `stub_admin=${TOKEN}` }) as never);
    expect(res.status).toBe(200);
    expect(calls.approve).toEqual([true]);
  });
});
