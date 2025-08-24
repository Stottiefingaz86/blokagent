import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../auth/[...nextauth]/route'
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
})

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // For now, return mock billing info
    // In a real implementation, you'd fetch this from Stripe using the user's customer ID
    const billing = {
      email: session.user.email,
      name: session.user.name || 'Unknown',
      cardLast4: '4242',
      cardBrand: 'visa',
      nextBillingDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days from now
    }

    return NextResponse.json({ billing })
  } catch (error) {
    console.error('Error in billing API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
