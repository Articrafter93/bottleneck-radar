import { describe, it, expect } from "vitest";
import { computeRunCost, exceedsPerRunCeiling } from "@/lib/cost";

describe("computeRunCost", () => {
  it("returns zero cost for the Groq free-tier gpt-oss route", () => {
    const cost = computeRunCost(1000, 200, 0, "openai/gpt-oss-20b");
    expect(cost).toBe(0);
  });

  it("returns zero cost for the larger gpt-oss-120b route", () => {
    const cost = computeRunCost(1000, 200, 0, "openai/gpt-oss-120b");
    expect(cost).toBe(0);
  });

  it("falls back to conservative pricing for unknown models", () => {
    // 1000 input tokens, 200 output tokens, 0 cache reads at fallback pricing
    const cost = computeRunCost(1000, 200, 0, "unknown-model-xyz");
    expect(cost).toBeCloseTo(0.0016, 5);
  });

  it("includes cache-read tokens in the fallback estimate", () => {
    const withoutCache = computeRunCost(200, 200, 0, "unknown-model-xyz");
    const withCache = computeRunCost(200, 200, 800, "unknown-model-xyz");
    expect(withCache).toBeGreaterThan(withoutCache);
  });
});

describe("exceedsPerRunCeiling", () => {
  it("returns false for low cost", () => {
    expect(exceedsPerRunCeiling(0.005)).toBe(false);
  });

  it("returns true when cost exceeds default ceiling", () => {
    expect(exceedsPerRunCeiling(0.5)).toBe(true);
  });
});
