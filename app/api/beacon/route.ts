import { NextRequest, NextResponse } from 'next/server'
import { recordEvent } from '../analytics/route'

export async function POST(request: NextRequest) {
  try {
    const { fingerprint, timestamp, url, referrer, sessionId } = await request.json()

    // Get client IP
    const clientIP = request.ip || 
                     request.headers.get('x-forwarded-for')?.split(',')[0] || 
                     request.headers.get('x-real-ip') || 
                     'unknown'

    // Analyze fingerprint for suspicious patterns
    const riskFactors = {
      userAgent: fingerprint.userAgent || '',
      language: fingerprint.language || '',
      platform: fingerprint.platform || '',
      cookieEnabled: fingerprint.cookieEnabled,
      hardwareConcurrency: fingerprint.hardwareConcurrency,
      maxTouchPoints: fingerprint.maxTouchPoints,
      onLine: fingerprint.onLine,
      vendor: fingerprint.vendor || '',
      canvas: fingerprint.canvas,
      webgl: fingerprint.webgl,
      audio: fingerprint.audio,
      screen: fingerprint.screen,
      timezone: fingerprint.timezone,
      plugins: fingerprint.plugins || [],
      mimeTypes: fingerprint.mimeTypes || []
    }

    // Check for suspicious patterns
    const suspiciousPatterns = []

    // Check for headless browser indicators
    if (!fingerprint.canvas || fingerprint.canvas.length < 100) {
      suspiciousPatterns.push('missing_canvas_fingerprint')
    }

    if (!fingerprint.webgl) {
      suspiciousPatterns.push('missing_webgl_fingerprint')
    }

    if (fingerprint.hardwareConcurrency === 1) {
      suspiciousPatterns.push('single_core_cpu')
    }

    if (fingerprint.maxTouchPoints === 0) {
      suspiciousPatterns.push('no_touch_support')
    }

    if (fingerprint.plugins.length === 0) {
      suspiciousPatterns.push('no_plugins')
    }

    // Check for automation tools
    const automationKeywords = [
      'headless', 'phantom', 'puppeteer', 'playwright', 'selenium',
      'webdriver', 'automation', 'bot', 'crawler', 'scraper'
    ]

    const userAgentLower = fingerprint.userAgent.toLowerCase()
    for (const keyword of automationKeywords) {
      if (userAgentLower.includes(keyword)) {
        suspiciousPatterns.push(`automation_keyword_${keyword}`)
      }
    }

    // Record beacon event
    recordEvent({
      ip: clientIP,
      userAgent: fingerprint.userAgent || 'unknown',
      action: suspiciousPatterns.length > 0 ? 'CHALLENGE' : 'PASS',
      reason: suspiciousPatterns.length > 0 ? suspiciousPatterns.join(', ') : 'Normal beacon',
      path: new URL(url).pathname
    })

    return NextResponse.json({
      success: true,
      timestamp: Date.now(),
      suspiciousPatterns: suspiciousPatterns.length > 0 ? suspiciousPatterns : null
    })

  } catch (error) {
    console.error('Beacon API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
