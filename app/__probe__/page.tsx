import { prisma } from '@/lib/prisma'
import { setHoneypotMarker } from '@/lib/redis'
import { logEvent } from '@/lib/risk'
import { headers } from 'next/headers'

export default async function HoneypotPage() {
  const headersList = await headers()
  const host = headersList.get('host') || 'localhost'
  const userAgent = headersList.get('user-agent') || ''
  const ip = headersList.get('cf-connecting-ip') || 
             headersList.get('x-forwarded-for')?.split(',')[0] || 
             '127.0.0.1'

  try {
    // Find tenant by domain
    const tenant = await prisma.domain.findFirst({
      where: { host: host },
      include: { tenant: true }
    })

    if (tenant) {
      // Log honeypot access
      await logEvent(
        tenant.tenantId,
        ip,
        userAgent,
        '/__probe__',
        'BLOCK',
        'honeypot_accessed'
      )

      // Mark IP for elevated risk
      await setHoneypotMarker(ip, 3600) // 1 hour
    }
  } catch (error) {
    console.error('Honeypot error:', error)
  }

  // Return a fake page that looks legitimate
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Page Not Found
          </h1>
          <p className="text-gray-600 mb-6">
            The page you're looking for doesn't exist or has been moved.
          </p>
          <a
            href="/"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            Go Home
          </a>
        </div>
      </div>
    </div>
  )
}
