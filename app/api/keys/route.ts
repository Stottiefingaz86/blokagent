import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { randomBytes } from 'crypto'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession()
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        tenants: {
          include: {
            domains: true
          }
        }
      }
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    return NextResponse.json({
      tenants: user.tenants.map(tenant => ({
        id: tenant.id,
        name: tenant.name,
        plan: tenant.plan,
        apiKey: tenant.apiKey,
        domains: tenant.domains
      }))
    })

  } catch (error) {
    console.error('API keys error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession()
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { tenantId } = await request.json()

    if (!tenantId) {
      return NextResponse.json({ error: 'Tenant ID is required' }, { status: 400 })
    }

    // Verify user owns this tenant
    const tenant = await prisma.tenant.findFirst({
      where: {
        id: tenantId,
        userId: session.user.id
      }
    })

    if (!tenant) {
      return NextResponse.json({ error: 'Tenant not found' }, { status: 404 })
    }

    // Generate new API key
    const apiKey = `blok_${randomBytes(32).toString('hex')}`

    // Update tenant with new API key
    const updatedTenant = await prisma.tenant.update({
      where: { id: tenantId },
      data: { apiKey }
    })

    return NextResponse.json({
      apiKey: updatedTenant.apiKey
    })

  } catch (error) {
    console.error('Generate API key error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
