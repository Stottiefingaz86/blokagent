import { prisma } from './prisma'

export interface RiskFactors {
  userAgent: string
  acceptHeader: string
  acceptLanguage: string
  cfConnectingIp?: string
  xForwardedFor?: string
  path: string
  hasSessionCookie: boolean
  ip: string
}

export interface RiskResult {
  score: number
  reasons: string[]
}

export function calculateRiskScore(factors: RiskFactors, strictness: number = 50): RiskResult {
  let score = 0
  const reasons: string[] = []
  const ua = factors.userAgent.toLowerCase()

  // 1. AI CRAWLER DETECTION (HIGH PRIORITY - BLOCK)
  if (ua.includes('gptbot') || ua.includes('chatgpt') || ua.includes('openai')) {
    score += 85
    reasons.push('ai_crawler_detected')
  }
  
  if (ua.includes('ccbot') || ua.includes('commoncrawl')) {
    score += 80
    reasons.push('ai_crawler_detected')
  }

  if (ua.includes('anthropic') || ua.includes('claude')) {
    score += 85
    reasons.push('ai_crawler_detected')
  }

  // 2. HEADLESS BROWSER DETECTION (HIGH PRIORITY - BLOCK)
  if (ua.includes('headless') || ua.includes('puppeteer') || ua.includes('playwright')) {
    score += 75
    reasons.push('headless_browser_detected')
  }

  // Puppeteer specific patterns
  if (ua.includes('chrome/') && (ua.includes('headless') || ua.includes('puppeteer'))) {
    score += 80
    reasons.push('puppeteer_detected')
  }

  // Playwright specific patterns
  if (ua.includes('chrome/') && ua.includes('playwright')) {
    score += 80
    reasons.push('playwright_detected')
  }

  // Selenium patterns
  if (ua.includes('selenium') || ua.includes('webdriver')) {
    score += 75
    reasons.push('selenium_detected')
  }

  // 3. PROGRAMMATIC REQUEST DETECTION (HIGH PRIORITY - BLOCK)
  if (ua.includes('curl') || ua.includes('wget') || ua.includes('python')) {
    score += 70
    reasons.push('non_browser_ua')
  }

  if (ua.includes('requests') || ua.includes('urllib') || ua.includes('httpx')) {
    score += 70
    reasons.push('python_http_library')
  }

  if (ua.includes('axios') || ua.includes('fetch') || ua.includes('http')) {
    score += 65
    reasons.push('programmatic_request')
  }

  // 4. BOT/SPIDER DETECTION (MEDIUM-HIGH PRIORITY)
  if (ua.includes('bot') || ua.includes('crawler') || ua.includes('spider')) {
    score += 60
    reasons.push('bot_ua_detected')
  }

  // 5. MISSING BROWSER HEADERS (MEDIUM PRIORITY)
  if (!factors.acceptHeader.includes('text/html') && !factors.acceptHeader.includes('*/*')) {
    score += 30
    reasons.push('missing_html_accept')
  }

  if (!factors.acceptLanguage.includes('en') && !factors.acceptLanguage.includes('*')) {
    score += 20
    reasons.push('missing_language_header')
  }

  // 6. FIRST VISIT DETECTION (LOW PRIORITY)
  if (!factors.hasSessionCookie) {
    score += 10
    reasons.push('first_visit')
  }

  // 7. PROTECTED PATH DETECTION (MEDIUM PRIORITY)
  const protectedPaths = ['/admin', '/api', '/dashboard', '/login', '/wp-admin']
  if (protectedPaths.some(path => factors.path.startsWith(path))) {
    score += 25
    reasons.push('protected_path')
  }

  // 8. DATACENTER IP DETECTION (MEDIUM PRIORITY)
  // This would integrate with IP intelligence service
  if (factors.ip.startsWith('192.168.') || factors.ip.startsWith('10.') || factors.ip.startsWith('172.')) {
    score += 15
    reasons.push('private_ip')
  }

  // 9. VPN/PROXY DETECTION (MEDIUM PRIORITY)
  if (factors.cfConnectingIp && factors.cfConnectingIp !== factors.ip) {
    score += 20
    reasons.push('proxy_detected')
  }

  // 10. RATE LIMITING FACTORS (HIGH PRIORITY)
  // This would be handled by Redis rate limiting, but we can add risk for suspicious patterns
  if (factors.path.includes('scrape') || factors.path.includes('crawl')) {
    score += 40
    reasons.push('scraping_indicators')
  }

  // 11. LEGITIMATE BROWSER DETECTION (REDUCE RISK)
  const legitimateBrowsers = [
    'chrome', 'firefox', 'safari', 'edge', 'opera', 'brave'
  ]
  
  const isLegitimateBrowser = legitimateBrowsers.some(browser => ua.includes(browser))
  if (isLegitimateBrowser && !ua.includes('headless')) {
    score -= 20
    reasons.push('legitimate_browser')
  }

  // 12. SEARCH ENGINE DETECTION (CONFIGURABLE)
  const searchEngines = [
    'googlebot', 'bingbot', 'slurp', 'duckduckbot', 'baiduspider'
  ]
  
  const isSearchEngine = searchEngines.some(engine => ua.includes(engine))
  if (isSearchEngine) {
    // Search engines get lower risk but can still be challenged
    score = Math.min(score, 45)
    reasons.push('search_engine_bot')
  }

  // 13. SOCIAL MEDIA BOT DETECTION (CONFIGURABLE)
  const socialBots = [
    'facebookexternalhit', 'twitterbot', 'linkedinbot', 'whatsapp'
  ]
  
  const isSocialBot = socialBots.some(bot => ua.includes(bot))
  if (isSocialBot) {
    // Social bots get lower risk
    score = Math.min(score, 40)
    reasons.push('social_media_bot')
  }

  // Apply strictness multiplier
  score = Math.round(score * (strictness / 50))

  // Ensure score is within bounds
  score = Math.max(0, Math.min(100, score))

  return {
    score,
    reasons
  }
}

export function getAction(riskScore: number): 'PASS' | 'CHALLENGE' | 'BLOCK' {
  if (riskScore >= 75) return 'BLOCK'
  if (riskScore >= 50) return 'CHALLENGE'
  return 'PASS'
}

function isProtectedPath(path: string): boolean {
  const protectedPatterns = [
    /^\/search/,
    /^\/pricing/,
    /^\/api\/protected/,
    /^\/admin/,
    /^\/dashboard/,
  ]
  
  return protectedPatterns.some(pattern => pattern.test(path))
}

function isDatacenterIP(ip: string): boolean {
  // Simple heuristic - in production you'd use IP intelligence service
  // For now, check for common datacenter ranges
  const datacenterRanges = [
    /^10\./, // Private
    /^172\.(1[6-9]|2[0-9]|3[0-1])\./, // Private
    /^192\.168\./, // Private
    /^169\.254\./, // Link-local
  ]
  
  return datacenterRanges.some(range => range.test(ip))
}

export async function checkAllowDenyLists(
  tenantId: string,
  ip: string,
  userAgent: string
): Promise<{ allowed: boolean; reason?: string }> {
  // Check allowlist first
  const allowlist = await prisma.allowDeny.findMany({
    where: { tenantId, kind: 'ALLOW' }
  })

  for (const item of allowlist) {
    if (matchesPattern(ip, userAgent, item.value)) {
      return { allowed: true, reason: 'allowlist_match' }
    }
  }

  // Check denylist
  const denylist = await prisma.allowDeny.findMany({
    where: { tenantId, kind: 'DENY' }
  })

  for (const item of denylist) {
    if (matchesPattern(ip, userAgent, item.value)) {
      return { allowed: false, reason: 'denylist_match' }
    }
  }

  return { allowed: true }
}

function matchesPattern(ip: string, userAgent: string, pattern: string): boolean {
  // Simple pattern matching - could be enhanced with regex support
  if (pattern.includes('*')) {
    const regex = new RegExp(pattern.replace(/\*/g, '.*'), 'i')
    return regex.test(ip) || regex.test(userAgent)
  }
  
  return ip.includes(pattern) || userAgent.toLowerCase().includes(pattern.toLowerCase())
}

export async function logEvent(
  tenantId: string,
  ip: string,
  userAgent: string,
  path: string,
  action: string,
  reason: string
): Promise<void> {
  try {
    await prisma.event.create({
      data: {
        tenantId,
        ip,
        ua: userAgent,
        path,
        action,
        reason: reason || 'unknown',
      }
    })
  } catch (error) {
    console.error('Failed to log event:', error)
  }
}
