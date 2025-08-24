import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../auth/[...nextauth]/route'
import { supabase } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user's tenants (sites)
    const { data: tenants, error } = await supabase
      .from('tenants')
      .select('*')
      .eq('user_email', session.user.email)

    if (error) {
      console.error('Error fetching tenants:', error)
      return NextResponse.json({ error: 'Failed to fetch sites' }, { status: 500 })
    }

    // Transform tenants to sites format
    const sites = tenants?.map(tenant => ({
      id: tenant.id,
      domain: tenant.domain || 'Unknown',
      apiKey: tenant.api_key,
      status: tenant.status || 'active',
      createdAt: tenant.created_at,
      lastActivity: tenant.last_activity || tenant.created_at,
      totalRequests: tenant.total_requests || 0,
      blockedRequests: tenant.blocked_requests || 0
    })) || []

    return NextResponse.json({ sites })
  } catch (error) {
    console.error('Error in sites API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
