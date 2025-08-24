import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { generateApiKey } from '@/lib/utils'

export async function POST(request: NextRequest) {
  try {
    const { email, password, plan } = await request.json()

    if (!email || !password || !plan) {
      return NextResponse.json(
        { error: 'Email, password, and plan are required' },
        { status: 400 }
      )
    }

    // Create user with Supabase Auth (using admin client to bypass email confirmation)
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        plan: plan
      }
    })

    if (authError) {
      console.error('Supabase auth error:', authError)
      return NextResponse.json(
        { error: authError.message },
        { status: 400 }
      )
    }

    if (!authData.user) {
      return NextResponse.json(
        { error: 'Failed to create user' },
        { status: 500 }
      )
    }

    // For now, skip tenant creation and Stripe integration
    // This allows users to sign up and access the dashboard immediately
    // The database schema can be set up later

    return NextResponse.json({
      success: true,
      userId: authData.user.id,
      message: 'Account created successfully! You can now sign in.'
    })

  } catch (error) {
    console.error('Signup error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
