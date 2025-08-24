import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyProofIntegrity, isProofFresh, signNinjaToken } from '@/lib/jwt'
import { incrementRateLimit } from '@/lib/redis'
import { logEvent } from '@/lib/risk'

export async function POST(request: NextRequest) {
  try {
    const host = request.headers.get('host') || 'localhost'
    const userAgent = request.headers.get('user-agent') || ''
    const ip = request.headers.get('cf-connecting-ip') || 
               request.headers.get('x-forwarded-for')?.split(',')[0] || 
               request.ip || 
               '127.0.0.1'

    // Rate limit this endpoint
    const rateLimitKey = `proof:${ip}`
    const rateLimit = await incrementRateLimit(rateLimitKey, 60, 10) // 10 requests per minute
    if (rateLimit.exceeded) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429 }
      )
    }

    // Find tenant by domain
    const tenant = await prisma.domain.findFirst({
      where: { host: host },
      include: { tenant: true }
    })

    if (!tenant) {
      return NextResponse.json(
        { error: 'Domain not found' },
        { status: 404 }
      )
    }

    // Parse request body
    const body = await request.json()
    const { path, t, s, h } = body

    // Validate proof integrity
    if (!verifyProofIntegrity({ path, t, s, h })) {
      await logEvent(tenant.tenantId, ip, userAgent, path, 'BLOCK', 'proof_integrity_failed')
      return NextResponse.json(
        { error: 'Invalid proof' },
        { status: 400 }
      )
    }

    // Check proof freshness
    if (!isProofFresh(t, 15)) { // 15 seconds max age
      await logEvent(tenant.tenantId, ip, userAgent, path, 'BLOCK', 'proof_stale')
      return NextResponse.json(
        { error: 'Proof too old' },
        { status: 400 }
      )
    }

    // Additional client risk assessment could go here
    // For now, we'll accept the proof if it passes integrity and freshness checks

    // Create JWT token
    const pathPrefix = path.split('/')[1] || ''
    const token = signNinjaToken(host, pathPrefix, userAgent)

    // Create response
    const response = NextResponse.json({ ok: true })

    // Set JWT cookie
    response.cookies.set('NINJA_TOKEN', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 300, // 5 minutes
      path: '/',
    })

    // Set session cookie for basic tracking
    const sessionId = Math.random().toString(36).substring(2, 15)
    response.cookies.set('sid', sessionId, {
      httpOnly: false, // Accessible to JS for basic tracking
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 3600, // 1 hour
      path: '/',
    })

    // Log successful proof
    await logEvent(tenant.tenantId, ip, userAgent, path, 'PASS', 'proof_accepted')

    return response

  } catch (error) {
    console.error('Proof API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
