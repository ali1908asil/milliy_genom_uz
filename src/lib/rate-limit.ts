// Oddiy in-memory token bucket rate limiter (per-process).
// Eslatma: Vercel serverless muhitida har bir instance o'z xotirasiga ega —
// bu bazaviy himoya. Katta trafik uchun Redis (Upstash) ga o'tkazish tavsiya etiladi.

interface Bucket {
  tokens: number;
  last: number;
}

const buckets = new Map<string, Bucket>();

export interface RateLimitOptions {
  /** Maksimal token soni (burst sig'imi) */
  capacity: number;
  /** Sekundiga to'ldiriladigan token soni */
  refillPerSec: number;
}

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSec: number;
}

/**
 * Token bucket tekshiruvi.
 * @param key - cheklov kaliti, masalan `ai:{userId}` yoki `auth:{ip}`
 */
export function checkRateLimit(
  key: string,
  opts: RateLimitOptions
): RateLimitResult {
  const now = Date.now();
  const bucket = buckets.get(key) ?? { tokens: opts.capacity, last: now };
  const elapsedSec = (now - bucket.last) / 1000;
  bucket.tokens = Math.min(
    opts.capacity,
    bucket.tokens + elapsedSec * opts.refillPerSec
  );
  bucket.last = now;

  if (bucket.tokens >= 1) {
    bucket.tokens -= 1;
    buckets.set(key, bucket);
    return { allowed: true, retryAfterSec: 0 };
  }

  buckets.set(key, bucket);
  return {
    allowed: false,
    retryAfterSec: Math.ceil((1 - bucket.tokens) / opts.refillPerSec),
  };
}
