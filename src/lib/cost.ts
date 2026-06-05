// Per-run cost computation.
// The active provider (Groq, gpt-oss free tier) reports usage tokens but bills
// at zero on the free tier. We still compute a token-based estimate so the audit
// row carries a defensible cost figure and the per-run ceiling stays meaningful
// if the deployment ever moves to a paid route.

interface ModelPricing {
  inputPerMToken: number;   // USD per million input tokens
  outputPerMToken: number;  // USD per million output tokens
  cacheReadPerMToken: number; // USD per million cache-read tokens
}

const PRICING: Record<string, ModelPricing> = {
  // Groq free-tier gpt-oss routes — zero billed cost.
  "openai/gpt-oss-20b": {
    inputPerMToken: 0,
    outputPerMToken: 0,
    cacheReadPerMToken: 0,
  },
  "openai/gpt-oss-120b": {
    inputPerMToken: 0,
    outputPerMToken: 0,
    cacheReadPerMToken: 0,
  },
};

const FALLBACK_PRICING: ModelPricing = {
  inputPerMToken: 1.0,
  outputPerMToken: 3.0,
  cacheReadPerMToken: 1.0,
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
