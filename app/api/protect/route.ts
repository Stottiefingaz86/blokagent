import { NextRequest, NextResponse } from 'next/server'
import { recordEvent } from '../analytics/route'

// Simple risk scoring function (same as middleware)
function calculateSimpleRiskScore(userAgent: string, ip: string): { score: number; reasons: string[] } {
  let score = 0
  const reasons: string[] = []

  // Check for common bot user agents
  const botPatterns = [
    'bot', 'crawler', 'spider', 'scraper', 'headless', 'phantom', 'puppeteer',
    'playwright', 'selenium', 'webdriver', 'curl', 'python', 'requests'
  ]

  const userAgentLower = userAgent.toLowerCase()
  for (const pattern of botPatterns) {
    if (userAgentLower.includes(pattern)) {
      score += 30
      reasons.push(`Bot pattern: ${pattern}`)
    }
  }

  // Check for missing user agent
  if (!userAgent || userAgent === 'unknown') {
    score += 20
    reasons.push('Missing user agent')
  }

  // Check for suspicious IP patterns
  if (ip === '127.0.0.1' || ip === 'localhost') {
    score += 10
    reasons.push('Local IP address')
  }

  return { score: Math.min(score, 100), reasons }
}

function getAction(score: number): 'PASS' | 'CHALLENGE' | 'BLOCK' {
  if (score >= 75) return 'BLOCK'
  if (score >= 50) return 'CHALLENGE'
  return 'PASS'
}

// In-memory rate limiting store (in production, use Redis)
const rateLimitStore = new Map<string, { count: number; resetTime: number; blocked: boolean }>()

// In-memory blocked IPs (in production, use Redis)
const blockedIPs = new Set<string>()

export async function POST(request: NextRequest) {
  try {
    const { url, method = 'GET', headers = {}, body } = await request.json()
    
    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 })
    }

    // Get client IP
    const clientIP = request.ip || 
                     request.headers.get('x-forwarded-for')?.split(',')[0] || 
                     request.headers.get('x-real-ip') || 
                     'unknown'

    // Check if IP is blocked
    if (blockedIPs.has(clientIP)) {
      return NextResponse.json({
        error: 'Access denied',
        reason: 'IP blocked',
        blocked: true
      }, { status: 403 })
    }

    // Rate limiting
    const rateLimitKey = `rate_limit:${clientIP}`
    const now = Date.now()
    const windowMs = 60 * 1000 // 1 minute
    const maxRequests = 50 // requests per minute

    const current = rateLimitStore.get(rateLimitKey)
    
    if (current && now < current.resetTime) {
      if (current.count >= maxRequests) {
        // Block IP for rate limit violation
        blockedIPs.add(clientIP)
        current.blocked = true
        
        recordEvent({
          ip: clientIP,
          userAgent: headers['user-agent'] || 'unknown',
          action: 'BLOCK',
          reason: 'Rate limit exceeded',
          path: new URL(url).pathname
        })
        
        return NextResponse.json({
          error: 'Rate limit exceeded',
          blocked: true,
          retryAfter: 3600
        }, { status: 429 })
      }
      current.count++
    } else {
      rateLimitStore.set(rateLimitKey, {
        count: 1,
        resetTime: now + windowMs,
        blocked: false
      })
    }

    // Risk analysis
    const userAgent = headers['user-agent'] || ''
    const riskResult = calculateSimpleRiskScore(userAgent, clientIP)
    const action = getAction(riskResult.score)
    
    // Debug logging
    console.log('Risk analysis:', {
      userAgent,
      clientIP,
      riskScore: riskResult.score,
      reasons: riskResult.reasons,
      action
    })

    // Handle different actions
    if (action === 'BLOCK') {
      // Block IP for high-risk requests
      blockedIPs.add(clientIP)
      
      recordEvent({
        ip: clientIP,
        userAgent: userAgent,
        action: 'BLOCK',
        reason: riskResult.reasons.join(', '),
        path: new URL(url).pathname
      })
      
      return NextResponse.json({
        error: 'Access denied',
        reason: 'High risk score',
        riskScore: riskResult.score,
        reasons: riskResult.reasons,
        blocked: true
      }, { status: 403 })
    }

    if (action === 'CHALLENGE') {
      recordEvent({
        ip: clientIP,
        userAgent: userAgent,
        action: 'CHALLENGE',
        reason: riskResult.reasons.join(', '),
        path: new URL(url).pathname
      })
      
      return NextResponse.json({
        error: 'Challenge required',
        reason: 'Medium risk score',
        riskScore: riskResult.score,
        reasons: riskResult.reasons,
        challenge: true
      }, { status: 200 })
    }

    // PASS - Allow the request
    recordEvent({
      ip: clientIP,
      userAgent: userAgent,
      action: 'PASS',
      reason: 'Low risk',
      path: new URL(url).pathname
    })

    // Make the actual request
    try {
      const fetchOptions: RequestInit = {
        method,
        headers: {
          'User-Agent': headers['user-agent'] || 'BlokAgent/1.0',
          'Accept': headers['accept'] || '*/*',
          'Accept-Language': headers['accept-language'] || 'en-US,en;q=0.9',
          ...headers
        }
      }

      if (body && method !== 'GET') {
        fetchOptions.body = body
      }

      const response = await fetch(url, fetchOptions)
      const responseText = await response.text()

      return NextResponse.json({
        success: true,
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries()),
        body: responseText,
        riskScore: riskResult.score,
        action: 'PASS'
      })

    } catch (fetchError) {
      return NextResponse.json({
        error: 'Failed to fetch URL',
        details: fetchError instanceof Error ? fetchError.message : 'Unknown error',
        riskScore: riskResult.score,
        action: 'PASS'
      }, { status: 500 })
    }

  } catch (error) {
    console.error('Protection API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Clean up expired rate limits
setInterval(() => {
  const now = Date.now()
  for (const [key, value] of rateLimitStore.entries()) {
    if (now > value.resetTime) {
      rateLimitStore.delete(key)
    }
  }
}, 60000) // Run every minute
