import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

// Lazy singletons — only initialized when first called (avoids build-time errors)
let _redis: Redis | null = null;
let _perWindowLimiter: Ratelimit | null = null;
let _perDayLimiter: Ratelimit | null = null;

function getRedis(): Redis {
  if (!_redis) {
    _redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    });
  }
  return _redis;
}

function getPerWindowLimiter(): Ratelimit {
  if (!_perWindowLimiter) {
    const requests = parseInt(process.env.RATE_LIMIT_REQUESTS ?? "5");
    const windowSeconds = parseInt(
      process.env.RATE_LIMIT_WINDOW_SECONDS ?? "600"
    );
    _perWindowLimiter = new Ratelimit({
      redis: getRedis(),
      limiter: Ratelimit.slidingWindow(requests, `${windowSeconds} s`),
      prefix: "br:window",
    });
  }
  return _perWindowLimiter;
}

function getPerDayLimiter(): Ratelimit {
  if (!_perDayLimiter) {
    const dailyMax = parseInt(process.env.RATE_LIMIT_DAILY_MAX ?? "20");
    _perDayLimiter = new Ratelimit({
      redis: getRedis(),
      limiter: Ratelimit.slidingWindow(dailyMax, "86400 s"),
      prefix: "br:daily",
    });
  }
  return _perDayLimiter;
}

export interface RateLimitResult {
  allowed: boolean;
  reason?: "window" | "daily";
  retryAfterSeconds?: number;
}

export async function checkRateLimit(ip: string): Promise<RateLimitResult> {
  const [windowResult, dailyResult] = await Promise.all([
    getPerWindowLimiter().limit(ip),
    getPerDayLimiter().limit(ip),
  ]);

  // @upstash/ratelimit does not throw when Redis is unreachable or rejects the
  // credentials: after its internal timeout it resolves `success: true` with
  // `reason: "timeout"`. Surface that as an error so the route logs it and fails
  // open visibly, instead of the limiter switching itself off in silence.
  if (windowResult.reason === "timeout" || dailyResult.reason === "timeout") {
    throw new Error("Rate limiter timed out: Redis did not answer");
  }

  if (!windowResult.success) {
    const retryAfter = windowResult.reset
      ? Math.ceil((windowResult.reset - Date.now()) / 1000)
      : undefined;
    return { allowed: false, reason: "window", retryAfterSeconds: retryAfter };
  }

  if (!dailyResult.success) {
    return { allowed: false, reason: "daily" };
  }

  return { allowed: true };
}
