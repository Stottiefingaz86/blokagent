import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { recordEvent } from './lib/store'

// In-memory stores for rate limiting and IP blocking
const rateLimitStore = new Map<string, { count: number; resetTime: number }>()
const blockedIPs = new Set<string>()
const challengeTokens = new Map<string, { token: string; expires: number }>()

// Cleanup old entries every 5 minutes
setInterval(() => {
  const now = Date.now()
  for (const [key, value] of rateLimitStore.entries()) {
    if (value.resetTime < now) {
      rateLimitStore.delete(key)
    }
  }
  for (const [token, value] of challengeTokens.entries()) {
    if (value.expires < now) {
      challengeTokens.delete(token)
    }
  }
}, 5 * 60 * 1000)

function calculateSimpleRiskScore(userAgent: string, clientIP: string): { score: number; reasons: string[] } {
  let score = 0
  const reasons: string[] = []

  // Bot patterns - more specific to avoid false positives
  const botPatterns = [
    'bot', 'crawler', 'spider', 'scraper', 'python-requests', 'curl', 'wget',
    'gptbot', 'ccbot', 'claude', 'perplexity', 'anthropic', 'openai',
    'puppeteer', 'playwright', 'selenium', 'headless', 'phantomjs'
  ]

  for (const pattern of botPatterns) {
    if (userAgent.toLowerCase().includes(pattern)) {
      score += 30
      reasons.push(`Bot pattern detected: ${pattern}`)
    }
  }

  // Missing or suspicious user agent
  if (!userAgent || userAgent === '') {
    score += 50
    reasons.push('Missing user agent')
  }

  // Local/datacenter IPs - only for development
  if (clientIP === '127.0.0.1' || clientIP === '::1' || clientIP.startsWith('192.168.') || clientIP.startsWith('10.')) {
    score += 10 // Reduced from 20 to be less aggressive
    reasons.push('Local/datacenter IP')
  }

  return { score, reasons }
}

function getAction(riskScore: number): 'BLOCK' | 'CHALLENGE' | 'PASS' {
  if (riskScore >= 80) return 'BLOCK'
  if (riskScore >= 50) return 'CHALLENGE'
  return 'PASS'
}

export function middleware(request: NextRequest) {
  const clientIP = request.ip || request.headers.get('x-forwarded-for') || 'unknown'
  const userAgent = request.headers.get('user-agent') || ''
  const url = request.nextUrl.toString()

  // Skip auth and API routes
  if (request.nextUrl.pathname.startsWith('/auth') || request.nextUrl.pathname.startsWith('/api')) {
    return NextResponse.next()
  }

  // Check if IP is blocked
  if (blockedIPs.has(clientIP)) {
    recordEvent('BLOCK', { clientIP, userAgent, url, reason: 'IP blocked' })
    return new NextResponse('Access Denied', { status: 403 })
  }

  // Rate limiting
  const rateLimitKey = `${clientIP}:${Math.floor(Date.now() / 60000)}`
  const currentLimit = rateLimitStore.get(rateLimitKey) || { count: 0, resetTime: Date.now() + 60000 }
  
  if (currentLimit.count > 100) { // 100 requests per minute
    blockedIPs.add(clientIP)
    recordEvent('BLOCK', { clientIP, userAgent, url, reason: 'Rate limit exceeded' })
    return new NextResponse('Rate Limit Exceeded', { status: 429 })
  }

  rateLimitStore.set(rateLimitKey, { count: currentLimit.count + 1, resetTime: currentLimit.resetTime })

  // Calculate risk score
  const { score, reasons } = calculateSimpleRiskScore(userAgent, clientIP)
  const action = getAction(score)

  // Handle different actions
  if (action === 'BLOCK') {
    blockedIPs.add(clientIP)
    recordEvent('BLOCK', { clientIP, userAgent, url, score, reasons })
    return new NextResponse('Access Denied', { status: 403 })
  }

  if (action === 'CHALLENGE') {
    const challengeToken = Math.random().toString(36).substring(2)
    challengeTokens.set(challengeToken, { token: challengeToken, expires: Date.now() + 300000 }) // 5 minutes
    
    recordEvent('CHALLENGE', { clientIP, userAgent, url, score, reasons })
    
    const response = NextResponse.redirect(new URL(`/challenge?token=${challengeToken}`, request.url))
    response.cookies.set('blokagent_challenge', challengeToken, { httpOnly: true, maxAge: 300 })
    return response
  }

  // PASS - allow the request
  recordEvent('PASS', { clientIP, userAgent, url, score, reasons })
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|challenge|robots.txt|ai.txt).*)'],
}
