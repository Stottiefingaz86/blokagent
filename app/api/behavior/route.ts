import { NextRequest, NextResponse } from 'next/server'
import { recordEvent } from '../analytics/route'

export async function POST(request: NextRequest) {
  try {
    const { type, data, timestamp, sessionId } = await request.json()

    // Get client IP
    const clientIP = request.ip || 
                     request.headers.get('x-forwarded-for')?.split(',')[0] || 
                     request.headers.get('x-real-ip') || 
                     'unknown'

    // Analyze behavior patterns
    let action = 'PASS'
    let reason = 'Normal behavior'

    switch (type) {
      case 'rapid_clicking':
        if (data.clicks > 20) {
          action = 'BLOCK'
          reason = 'Excessive clicking detected'
        } else if (data.clicks > 10) {
          action = 'CHALLENGE'
          reason = 'Suspicious clicking pattern'
        }
        break

      case 'automated_scrolling':
        if (data.events > 100) {
          action = 'BLOCK'
          reason = 'Automated scrolling detected'
        } else if (data.events > 50) {
          action = 'CHALLENGE'
          reason = 'Suspicious scrolling pattern'
        }
        break

      case 'form_filling_speed':
        if (data.duration < 1000) { // Less than 1 second
          action = 'CHALLENGE'
          reason = 'Unusually fast form filling'
        }
        break

      case 'mouse_movement_patterns':
        if (data.pattern === 'linear' || data.pattern === 'grid') {
          action = 'CHALLENGE'
          reason = 'Automated mouse movement pattern'
        }
        break

      default:
        action = 'PASS'
        reason = 'Unknown behavior type'
    }

    // Record behavior event
    recordEvent({
      ip: clientIP,
      userAgent: request.headers.get('user-agent') || 'unknown',
      action: action,
      reason: reason,
      path: '/api/behavior'
    })

    return NextResponse.json({
      success: true,
      action: action,
      reason: reason,
      timestamp: Date.now()
    })

  } catch (error) {
    console.error('Behavior API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
