import { Redis } from '@upstash/redis'

// Initialize Redis client
export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
})

// Rate limiting functions
export async function incrementRateLimit(key: string, windowMs: number = 60000): Promise<number> {
  const now = Date.now()
  const windowKey = `${key}:${Math.floor(now / windowMs)}`
  
  const result = await redis.incr(windowKey)
  await redis.expire(windowKey, windowMs / 1000)
  
  return result
}

export async function getRateLimit(key: string, windowMs: number = 60000): Promise<number> {
  const now = Date.now()
  const windowKey = `${key}:${Math.floor(now / windowMs)}`
  
  const result = await redis.get(windowKey)
  return result ? Number(result) : 0
}

// IP blocking functions
export async function blockIP(ip: string, duration: number = 3600): Promise<void> {
  await redis.setex(`blocked_ip:${ip}`, duration, '1')
}

export async function isIPBlocked(ip: string): Promise<boolean> {
  const result = await redis.get(`blocked_ip:${ip}`)
  return result !== null
}

// Challenge token functions
export async function storeChallengeToken(token: string, data: any, expiresIn: number = 300): Promise<void> {
  await redis.setex(`challenge:${token}`, expiresIn, JSON.stringify(data))
}

export async function getChallengeToken(token: string): Promise<any | null> {
  const result = await redis.get(`challenge:${token}`)
  return result ? JSON.parse(result) : null
}

export async function deleteChallengeToken(token: string): Promise<void> {
  await redis.del(`challenge:${token}`)
}

// Analytics functions
export async function incrementAnalytics(metric: string): Promise<number> {
  const key = `analytics:${metric}:${new Date().toISOString().split('T')[0]}`
  return await redis.incr(key)
}

export async function getAnalytics(metric: string, days: number = 7): Promise<number[]> {
  const results = []
  for (let i = 0; i < days; i++) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    const key = `analytics:${metric}:${date.toISOString().split('T')[0]}`
    const value = await redis.get(key)
    results.unshift(value ? Number(value) : 0)
  }
  return results
}
