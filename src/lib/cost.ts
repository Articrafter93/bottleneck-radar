// Per-run cost computation
// Pricing constants — review when upgrading models (contract R5)
// Source: https://www.anthropic.com/pricing (as of 2026-06-03)

interface ModelPricing {
  inputPerMToken: number;   // USD per million input tokens
  outputPerMToken: number;  // USD per million output tokens
  cacheReadPerMToken: number; // USD per million cache-read tokens
}

const PRICING: Record<string, ModelPricing> = {
  "claude-sonnet-4-6": {
    inputPerMToken: 3.0,
    outputPerMToken: 15.0,
    cacheReadPerMToken: 0.3,
  },
  "claude-opus-4-7": {
    inputPerMToken: 15.0,
    outputPerMToken: 75.0,
    cacheReadPerMToken: 1.5,
  },
  "claude-opus-4-8": {
    inputPerMToken: 15.0,
    outputPerMToken: 75.0,
    cacheReadPerMToken: 1.5,
  },
};

const FALLBACK_PRICING: ModelPricing = {
  inputPerMToken: 15.0,
  outputPerMToken: 75.0,
  cacheReadPerMToken: 1.5,
};

export function computeRunCost(
  tokensInput: number,
  tokensOutput: number,
  tokensCacheRead: number,
  model: string
): number {
  const pricing = PRICING[model] ?? FALLBACK_PRICING;

  const cost =
    (tokensInput / 1_000_000) * pricing.inputPerMToken +
    (tokensOutput / 1_000_000) * pricing.outputPerMToken +
    (tokensCacheRead / 1_000_000) * pricing.cacheReadPerMToken;

  return Math.round(cost * 1_000_000) / 1_000_000; // 6 decimal places
}

export function exceedsPerRunCeiling(costUsd: number): boolean {
  const ceiling = parseFloat(process.env.MAX_COST_PER_RUN_USD ?? "0.10");
  return costUsd > ceiling;
}
