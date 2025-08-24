import { NextRequest, NextResponse } from 'next/server'
import { recordEvent } from '../analytics/route'

export async function POST(request: NextRequest) {
  try {
    const { type, honeypot, timestamp, sessionId } = await request.json()

    // Get client IP
    const clientIP = request.ip || 
                     request.headers.get('x-forwarded-for')?.split(',')[0] || 
                     request.headers.get('x-real-ip') || 
                     'unknown'

    // Honeypot clicks are always suspicious
    const action = 'BLOCK'
    const reason = `Honeypot clicked: ${honeypot.href}`

    // Record honeypot event
    recordEvent({
      ip: clientIP,
      userAgent: request.headers.get('user-agent') || 'unknown',
      action: action,
      reason: reason,
      path: honeypot.href
    })

    // Log the honeypot click for immediate attention
    console.log(`🚨 HONEYPOT CLICKED: ${clientIP} clicked ${honeypot.href}`)

    return NextResponse.json({
      success: true,
      action: action,
      reason: reason,
      timestamp: Date.now(),
      honeypot: honeypot
    })

  } catch (error) {
    console.error('Honeypot API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
