import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyNinjaToken } from '@/lib/jwt'

export async function GET(request: NextRequest) {
  try {
    const host = request.headers.get('host') || 'localhost'
    const userAgent = request.headers.get('user-agent') || ''
    const path = '/api/protected/data'
    const pathPrefix = 'api'

    // Check for valid Ninja JWT token
    const ninjaToken = request.cookies.get('NINJA_TOKEN')?.value
    if (!ninjaToken) {
      return NextResponse.json(
        { error: 'Proof required' },
        { status: 403 }
      )
    }

    // Verify token
    const payload = verifyNinjaToken(ninjaToken, host, pathPrefix, userAgent)
    if (!payload) {
      return NextResponse.json(
        { error: 'Invalid proof' },
        { status: 403 }
      )
    }

    // Token is valid, return protected data
    const protectedData = {
      message: 'This is protected data from BlokAgent',
      timestamp: new Date().toISOString(),
      userAgent: userAgent,
      path: path,
      tokenIssuedAt: new Date(payload.iat * 1000).toISOString(),
      tokenExpiresAt: new Date(payload.exp * 1000).toISOString(),
    }

    return NextResponse.json(protectedData)

  } catch (error) {
    console.error('Protected data API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
