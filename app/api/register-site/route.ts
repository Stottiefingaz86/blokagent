import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]/route'
import { supabase } from '@/lib/supabase'
import { generateApiKey } from '@/lib/utils'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { domain } = await request.json()

    if (!domain) {
      return NextResponse.json({ error: 'Domain is required' }, { status: 400 })
    }

    // Generate a unique API key for this site
    const apiKey = generateApiKey()

    // Create a new tenant (site) in the database
    const { data: tenant, error } = await supabase
      .from('tenants')
      .insert({
        user_email: session.user.email,
        domain: domain,
        api_key: apiKey,
        status: 'active',
        created_at: new Date().toISOString(),
        last_activity: new Date().toISOString(),
        total_requests: 0,
        blocked_requests: 0
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating tenant:', error)
      return NextResponse.json({ error: 'Failed to register site' }, { status: 500 })
    }

    return NextResponse.json({ 
      success: true, 
      site: {
        id: tenant.id,
        domain: tenant.domain,
        apiKey: tenant.api_key,
        status: tenant.status
      }
    })
  } catch (error) {
    console.error('Error in register-site API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
