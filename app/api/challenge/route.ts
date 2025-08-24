import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '@/lib/jwt'
import { prisma } from '@/lib/prisma'
import { redis } from '@/lib/redis'

export async function POST(request: NextRequest) {
  try {
    const { token, proof } = await request.json()

    if (!token || !proof) {
      return NextResponse.json(
        { error: 'Token and proof are required' },
        { status: 400 }
      )
    }

    // Verify the challenge token
    const tokenData = await verifyToken(token)
    if (!tokenData) {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      )
    }

    // Verify the client proof
    const isValidProof = await verifyClientProof(proof, tokenData)
    if (!isValidProof) {
      return NextResponse.json(
        { error: 'Invalid proof' },
        { status: 400 }
      )
    }

    // Generate access token
    const accessToken = await createAccessToken(tokenData)

    return NextResponse.json({
      success: true,
      accessToken,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString() // 30 minutes
    })

  } catch (error) {
    console.error('Challenge verification error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

async function verifyClientProof(proof: any, tokenData: any): Promise<boolean> {
  try {
    // Basic proof verification - in production this would be more sophisticated
    const expectedProof = {
      timestamp: Date.now(),
      userAgent: tokenData.userAgent,
      ip: tokenData.ip,
      // Add more verification logic here
    }

    // For now, just check if proof exists and has required fields
    return proof && proof.timestamp && proof.userAgent === tokenData.userAgent
  } catch (error) {
    console.error('Proof verification error:', error)
    return false
  }
}

async function createAccessToken(tokenData: any): Promise<string> {
  // Create a short-lived access token for the verified client
  const accessToken = `access_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  
  // Store in Redis for quick verification
  await redis.setex(`access:${accessToken}`, 1800, JSON.stringify(tokenData)) // 30 minutes
  
  return accessToken
}
