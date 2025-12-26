import { Redis } from "@upstash/redis"

// Initialize Redis client with Upstash credentials
export const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

// Rate limiting helper using Redis
export async function checkRateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
): Promise<{ allowed: boolean; remaining: number; resetAt: number }> {
  const now = Date.now()
  const windowStart = now - windowSeconds * 1000

  // Use Redis pipeline for atomic operations
  const pipeline = redis.pipeline()

  // Remove old entries outside the time window
  pipeline.zremrangebyscore(key, 0, windowStart)

  // Count current entries
  pipeline.zcard(key)

  // Add current request
  pipeline.zadd(key, { score: now, member: `${now}-${Math.random()}` })

  // Set expiration
  pipeline.expire(key, windowSeconds)

  const results = await pipeline.exec()
  const currentCount = (results[1] as number) || 0

  const allowed = currentCount < limit
  const remaining = Math.max(0, limit - currentCount - 1)
  const resetAt = now + windowSeconds * 1000

  return { allowed, remaining, resetAt }
}

// Atomic stock decrement using Redis
export async function decrementStock(productId: string): Promise<boolean> {
  const key = `stock:${productId}`
  // Simplified atomic decrement for higher performance under load
  const newValue = await redis.decr(key)

  if (newValue < 0) {
    // Revert if it went negative (out of stock)
    await redis.incr(key)
    return false
  }

  return true
}

// Set initial stock in Redis
export async function setStock(productId: string, quantity: number): Promise<void> {
  await redis.set(`stock:${productId}`, quantity)
}

// Get current stock from Redis
export async function getStock(productId: string): Promise<number> {
  const stock = await redis.get<number>(`stock:${productId}`)
  return stock || 0
}
