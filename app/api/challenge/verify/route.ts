import { NextRequest, NextResponse } from 'next/server'
import { getChallengeToken, deleteChallengeToken } from '@/lib/redis'

export async function POST(request: NextRequest) {
  try {
    const { token, challengeType, completed } = await request.json()

    if (!token) {
      return NextResponse.json({ error: 'Token required' }, { status: 400 })
    }

    // Get challenge data from Redis
    const challengeData = await getChallengeToken(token)
    
    if (!challengeData) {
      return NextResponse.json({ error: 'Invalid or expired token' }, { status: 400 })
    }

    if (!completed) {
      return NextResponse.json({ error: 'Challenge not completed' }, { status: 400 })
    }

    // Challenge completed successfully
    await deleteChallengeToken(token)

    // Generate access token (in production, use JWT)
    const accessToken = generateAccessToken(challengeData.data)

    // Set access token cookie
    const response = NextResponse.json({
      success: true,
      message: 'Challenge completed successfully',
      originalUrl: challengeData.data.path || '/'
    })

    response.cookies.set('BLOKAGENT_ACCESS', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 // 24 hours
    })

    return response

  } catch (error) {
    console.error('Challenge verification error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

function generateAccessToken(data: any): string {
  // In production, use proper JWT signing
  const payload = {
    ip: data.ip,
    userAgent: data.userAgent,
    path: data.path,
    issuedAt: Date.now(),
    expiresAt: Date.now() + (24 * 60 * 60 * 1000) // 24 hours
  }
  
  return Buffer.from(JSON.stringify(payload)).toString('base64')
}
