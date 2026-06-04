import { describe, it, expect } from "vitest";
import { computeRunCost, exceedsPerRunCeiling } from "@/lib/cost";

describe("computeRunCost", () => {
  it("computes cost for Sonnet with no cache reads", () => {
    // 1000 input tokens, 200 output tokens, 0 cache reads
    const cost = computeRunCost(1000, 200, 0, "claude-sonnet-4-6");
    // 0.001M * $3 + 0.0002M * $15 = 0.003 + 0.003 = 0.006
    expect(cost).toBeCloseTo(0.006, 5);
  });

  it("reduces cost when cache tokens are present", () => {
    const withoutCache = computeRunCost(1000, 200, 0, "claude-sonnet-4-6");
    const withCache = computeRunCost(200, 200, 800, "claude-sonnet-4-6");
    expect(withCache).toBeLessThan(withoutCache);
  });

  it("falls back to conservative pricing for unknown models", () => {
    const cost = computeRunCost(1000, 200, 0, "unknown-model-xyz");
    // Should use fallback (Opus pricing = higher cost)
    const sonnetCost = computeRunCost(1000, 200, 0, "claude-sonnet-4-6");
    expect(cost).toBeGreaterThan(sonnetCost);
  });
});

describe("exceedsPerRunCeiling", () => {
  it("returns false for low cost", () => {
    expect(exceedsPerRunCeiling(0.005)).toBe(false);
  });

  it("returns true when cost exceeds default ceiling", () => {
    expect(exceedsPerRunCeiling(0.50)).toBe(true);
  });
});
