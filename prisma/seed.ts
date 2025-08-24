import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding AI Ninja database...')

  // Create demo user
  const user = await prisma.user.upsert({
    where: { email: 'demo@aininja.com' },
    update: {},
    create: {
      email: 'demo@aininja.com',
      name: 'Demo User',
    },
  })

  console.log('✅ Created demo user:', user.email)

  // Create demo tenant
  const tenant = await prisma.tenant.upsert({
    where: { siteKey: 'demo-site-key-12345' },
    update: {},
    create: {
      name: 'Demo Website',
      siteKey: 'demo-site-key-12345',
      plan: 'STARTER',
      protectPaths: '^/search,^/pricing,^/api/protected',
      vpnCheck: false,
      strictness: 50,
      userId: user.id,
    },
  })

  console.log('✅ Created demo tenant:', tenant.name)

  // Create demo domain
  const domain = await prisma.domain.upsert({
    where: { host: 'localhost' },
    update: {},
    create: {
      host: 'localhost',
      tenantId: tenant.id,
    },
  })

  console.log('✅ Created demo domain:', domain.host)

  // Create some sample events
  const sampleEvents = [
    {
      tenantId: tenant.id,
      ip: '192.168.1.100',
      ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      path: '/pricing',
      action: 'PASS',
      reason: 'valid_token',
    },
    {
      tenantId: tenant.id,
      ip: '10.0.0.50',
      ua: 'HeadlessChrome/91.0.4472.124',
      path: '/search',
      action: 'BLOCK',
      reason: 'headless_browser_detected',
    },
    {
      tenantId: tenant.id,
      ip: '172.16.0.25',
      ua: 'curl/7.68.0',
      path: '/api/protected/data',
      action: 'BLOCK',
      reason: 'non_browser_ua',
    },
    {
      tenantId: tenant.id,
      ip: '127.0.0.1',
      ua: 'Mozilla/5.0 (compatible; GPTBot/1.0)',
      path: '/__probe__',
      action: 'BLOCK',
      reason: 'honeypot_accessed',
    },
  ]

  for (const eventData of sampleEvents) {
    await prisma.event.create({
      data: eventData,
    })
  }

  console.log('✅ Created sample events')

  // Create allow/deny list entries
  const allowDenyEntries = [
    {
      tenantId: tenant.id,
      value: '66.249.*',
      kind: 'ALLOW',
    },
    {
      tenantId: tenant.id,
      value: '157.240.*',
      kind: 'ALLOW',
    },
    {
      tenantId: tenant.id,
      value: 'GPTBot',
      kind: 'DENY',
    },
    {
      tenantId: tenant.id,
      value: 'CCBot',
      kind: 'DENY',
    },
  ]

  for (const entry of allowDenyEntries) {
    await prisma.allowDeny.create({
      data: entry,
    })
  }

  console.log('✅ Created allow/deny list entries')

  console.log('🎉 Database seeded successfully!')
  console.log('')
  console.log('Demo credentials:')
  console.log('Email: demo@aininja.com')
  console.log('Site Key: demo-site-key-12345')
  console.log('Domain: localhost')
  console.log('')
  console.log('You can now:')
  console.log('1. Run: npm run dev')
  console.log('2. Visit: http://localhost:3000')
  console.log('3. Test the protection on /pricing and /api/protected/data')
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
