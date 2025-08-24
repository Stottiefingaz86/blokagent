import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

// Client for browser usage
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Admin client for server-side operations
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

// Database types
export interface User {
  id: string
  email: string
  created_at: string
  updated_at: string
}

export interface Tenant {
  id: string
  user_id: string
  name: string
  domain: string
  api_key: string
  plan: string
  protection_level: number
  created_at: string
  updated_at: string
}

export interface Event {
  id: string
  tenant_id: string
  action: 'PASS' | 'CHALLENGE' | 'BLOCK'
  reason: string
  ip: string
  user_agent: string
  path: string
  risk_score: number
  metadata: any
  created_at: string
}

// Database functions
export async function createUser(email: string, password: string): Promise<User | null> {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  })
  
  if (error) {
    console.error('Error creating user:', error)
    return null
  }
  
  return data.user
}

export async function createTenant(userId: string, name: string, domain: string): Promise<Tenant | null> {
  const apiKey = generateApiKey()
  
  const { data, error } = await supabaseAdmin
    .from('tenants')
    .insert({
      user_id: userId,
      name,
      domain,
      api_key: apiKey,
      plan: 'starter',
      protection_level: 50
    })
    .select()
    .single()
  
  if (error) {
    console.error('Error creating tenant:', error)
    return null
  }
  
  return data
}

export async function getTenantByApiKey(apiKey: string): Promise<Tenant | null> {
  const { data, error } = await supabaseAdmin
    .from('tenants')
    .select('*')
    .eq('api_key', apiKey)
    .single()
  
  if (error) {
    console.error('Error getting tenant:', error)
    return null
  }
  
  return data
}

export async function logEvent(event: Omit<Event, 'id' | 'created_at'>): Promise<void> {
  const { error } = await supabaseAdmin
    .from('events')
    .insert(event)
  
  if (error) {
    console.error('Error logging event:', error)
  }
}

export async function getEvents(tenantId: string, limit: number = 100): Promise<Event[]> {
  const { data, error } = await supabaseAdmin
    .from('events')
    .select('*')
    .eq('tenant_id', tenantId)
    .order('created_at', { ascending: false })
    .limit(limit)
  
  if (error) {
    console.error('Error getting events:', error)
    return []
  }
  
  return data || []
}

export async function getAnalytics(tenantId: string, days: number = 7) {
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - days)
  
  const { data, error } = await supabaseAdmin
    .from('events')
    .select('action, created_at')
    .eq('tenant_id', tenantId)
    .gte('created_at', startDate.toISOString())
  
  if (error) {
    console.error('Error getting analytics:', error)
    return { total: 0, blocked: 0, challenged: 0, allowed: 0 }
  }
  
  const total = data?.length || 0
  const blocked = data?.filter(e => e.action === 'BLOCK').length || 0
  const challenged = data?.filter(e => e.action === 'CHALLENGE').length || 0
  const allowed = data?.filter(e => e.action === 'PASS').length || 0
  
  return { total, blocked, challenged, allowed }
}

function generateApiKey(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let result = ''
  for (let i = 0; i < 32; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}
