import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'

export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user's tenants
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { tenants: true }
    })

    if (!user || user.tenants.length === 0) {
      return NextResponse.json({ error: 'No tenants found' }, { status: 404 })
    }

    const tenantIds = user.tenants.map(t => t.id)

    // Get query parameters
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '100')
    const offset = parseInt(searchParams.get('offset') || '0')
    const action = searchParams.get('action')
    const path = searchParams.get('path')

    // Build where clause
    const where: any = {
      tenantId: { in: tenantIds }
    }

    if (action) {
      where.action = action
    }

    if (path) {
      where.path = { contains: path }
    }

    // Get recent events
    const events = await prisma.event.findMany({
      where,
      orderBy: { ts: 'desc' },
      take: limit,
      skip: offset,
      select: {
        id: true,
        ts: true,
        ip: true,
        ua: true,
        path: true,
        action: true,
        reason: true,
        tenant: {
          select: {
            name: true
          }
        }
      }
    })

    // Get statistics for last 24 hours
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)
    
    const stats = await prisma.event.groupBy({
      by: ['action'],
      where: {
        tenantId: { in: tenantIds },
        ts: { gte: twentyFourHoursAgo }
      },
      _count: {
        action: true
      }
    })

    // Calculate totals
    const totalRequests = stats.reduce((sum, stat) => sum + stat._count.action, 0)
    const challenged = stats.find(s => s.action === 'CHALLENGE')?._count.action || 0
    const blocked = stats.find(s => s.action === 'BLOCK')?._count.action || 0
    const passed = stats.find(s => s.action === 'PASS')?._count.action || 0

    // Mask IPs for privacy
    const maskedEvents = events.map(event => ({
      ...event,
      ip: maskIP(event.ip || ''),
      ua: event.ua ? event.ua.substring(0, 50) + (event.ua.length > 50 ? '...' : '') : '',
    }))

    return NextResponse.json({
      events: maskedEvents,
      stats: {
        total: totalRequests,
        challenged,
        blocked,
        passed,
        challengeRate: totalRequests > 0 ? (challenged / totalRequests * 100).toFixed(1) : '0',
        blockRate: totalRequests > 0 ? (blocked / totalRequests * 100).toFixed(1) : '0',
      }
    })

  } catch (error) {
    console.error('Events API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

function maskIP(ip: string): string {
  if (!ip) return ''
  
  const parts = ip.split('.')
  if (parts.length === 4) {
    return `${parts[0]}.${parts[1]}.*.*`
  }
  
  return ip
}
