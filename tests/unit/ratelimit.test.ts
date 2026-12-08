import { beforeEach, describe, expect, it, vi } from "vitest";

const limit = vi.fn();

vi.mock("@upstash/redis", () => ({ Redis: class {} }));
vi.mock("@upstash/ratelimit", () => ({
  Ratelimit: class {
    static slidingWindow() {
      return {};
    }
    limit = limit;
  },
}));

import { checkRateLimit } from "@/lib/ratelimit";

const ok = { success: true, limit: 5, remaining: 4, reset: Date.now() + 60_000 };

describe("checkRateLimit", () => {
  beforeEach(() => {
    limit.mockReset();
  });

  it("allows a request under both limits", async () => {
    limit.mockResolvedValue(ok);
    await expect(checkRateLimit("203.0.113.7")).resolves.toEqual({ allowed: true });
  });

  it("blocks with a retry hint when the short window is exhausted", async () => {
    limit
      .mockResolvedValueOnce({ ...ok, success: false, remaining: 0 })
      .mockResolvedValueOnce(ok);
    const result = await checkRateLimit("203.0.113.7");
    expect(result.allowed).toBe(false);
    expect(result.reason).toBe("window");
    expect(result.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("blocks when the daily ceiling is reached", async () => {
    limit
      .mockResolvedValueOnce(ok)
      .mockResolvedValueOnce({ ...ok, success: false, remaining: 0 });
    await expect(checkRateLimit("203.0.113.7")).resolves.toEqual({
      allowed: false,
      reason: "daily",
    });
  });

  it("throws instead of silently allowing when Redis times out", async () => {
    limit
      .mockResolvedValueOnce({ ...ok, remaining: 0, reason: "timeout" })
      .mockResolvedValueOnce(ok);
    await expect(checkRateLimit("203.0.113.7")).rejects.toThrow(/timed out/);
  });

  it("throws when only the daily limiter times out", async () => {
    limit
      .mockResolvedValueOnce(ok)
      .mockResolvedValueOnce({ ...ok, remaining: 0, reason: "timeout" });
    await expect(checkRateLimit("203.0.113.7")).rejects.toThrow(/timed out/);
  });
});
