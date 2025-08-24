import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]/route'

export async function GET() {
  // Get the current user's session
  const session = await getServerSession(authOptions)
  
  console.log('Analytics API - Session:', {
    userId: session?.user?.id,
    email: session?.user?.email,
    hasSession: !!session
  })
  
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // For now, return demo data for the specific user
  // In a real implementation, this would fetch from a database
  const userId = session.user.id
  
  // For new users, show empty state
  // In a real implementation, this would check if the user has any sites registered
  const isNewUser = true // This should be determined by checking if user has any sites
  
  if (isNewUser) {
    return NextResponse.json({
      stats: {
        totalRequests: 0,
        blocked: 0,
        challenged: 0,
        passed: 0,
        blockedPercentage: 0,
        challengedPercentage: 0
      },
      topIPs: [],
      topUAs: [],
      botSources: [],
      recentEvents: [],
      isNewUser: true
    })
  }
  
  // Generate user-specific demo data based on user ID (only for users with sites)
  const userHash = userId.split('').reduce((a, b) => {
    a = ((a << 5) - a) + b.charCodeAt(0)
    return a & a
  }, 0)
  
  const baseRequests = 100 + (userHash % 900) // 100-1000 requests
  const baseBlocked = 20 + (userHash % 80) // 20-100 blocked
  const baseChallenged = 10 + (userHash % 40) // 10-50 challenged
  const basePassed = baseRequests - baseBlocked - baseChallenged
  
  const demoData = {
    stats: {
      totalRequests: baseRequests,
      blocked: baseBlocked,
      challenged: baseChallenged,
      passed: basePassed,
      blockedPercentage: Math.round((baseBlocked / baseRequests) * 100),
      challengedPercentage: Math.round((baseChallenged / baseRequests) * 100)
    },
    topIPs: [
      { ip: '192.168.1.1', count: 45 },
      { ip: '10.0.0.1', count: 32 },
      { ip: '172.16.0.1', count: 28 }
    ],
    topUAs: [
      { ua: 'Mozilla/5.0 (compatible; Googlebot/2.1)', count: 67 },
      { ua: 'Mozilla/5.0 (compatible; Bingbot/2.0)', count: 34 },
      { ua: 'Python-requests/2.28.1', count: 23 }
    ],
    botSources: [
      { source: 'Googlebot', count: 67 },
      { source: 'Bingbot', count: 34 },
      { source: 'Python Scraper', count: 23 },
      { source: 'Headless Browser', count: 18 }
    ],
    recentEvents: [
      {
        id: '1',
        type: 'BLOCK',
        timestamp: new Date().toISOString(),
        clientIP: '192.168.1.1',
        userAgent: 'Mozilla/5.0 (compatible; Googlebot/2.1)',
        reasons: ['Bot pattern detected: Googlebot']
      },
      {
        id: '2',
        type: 'CHALLENGE',
        timestamp: new Date(Date.now() - 60000).toISOString(),
        clientIP: '10.0.0.1',
        userAgent: 'Python-requests/2.28.1',
        reasons: ['Suspicious behavior detected']
      }
    ]
  }
  
  return NextResponse.json(demoData)
}


