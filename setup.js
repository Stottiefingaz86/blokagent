#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

async function setup() {
  console.log('🚀 BlokAgent Setup Wizard\n');
  console.log('This will help you configure your environment variables.\n');

  const envPath = path.join(process.cwd(), '.env.local');
  let envContent = '';

  // NextAuth
  console.log('📋 NextAuth Configuration:');
  const nextAuthUrl = await question('NEXTAUTH_URL (default: http://localhost:3003): ') || 'http://localhost:3003';
  const nextAuthSecret = await question('NEXTAUTH_SECRET (generate a random string): ') || 'your-nextauth-secret-key-here';

  // Supabase
  console.log('\n🗄️ Supabase Configuration:');
  const supabaseUrl = await question('NEXT_PUBLIC_SUPABASE_URL: ');
  const supabaseAnonKey = await question('NEXT_PUBLIC_SUPABASE_ANON_KEY: ');
  const supabaseServiceKey = await question('SUPABASE_SERVICE_ROLE_KEY: ');

  // Redis
  console.log('\n⚡ Redis Configuration:');
  const redisUrl = await question('UPSTASH_REDIS_REST_URL: ');
  const redisToken = await question('UPSTASH_REDIS_REST_TOKEN: ');

  // Stripe
  console.log('\n💳 Stripe Configuration:');
  const stripeSecretKey = await question('STRIPE_SECRET_KEY: ');
  const stripePublishableKey = await question('STRIPE_PUBLISHABLE_KEY: ');
  const stripeWebhookSecret = await question('STRIPE_WEBHOOK_SECRET (optional): ') || '';

  // Email
  console.log('\n📧 Email Configuration:');
  const resendApiKey = await question('RESEND_API_KEY: ');

  // IP Intelligence
  console.log('\n🌍 IP Intelligence Configuration:');
  const ipapiKey = await question('IPAPI_KEY (optional): ') || '';

  // Build environment content
  envContent = `# NextAuth Configuration
NEXTAUTH_URL=${nextAuthUrl}
NEXTAUTH_SECRET=${nextAuthSecret}

# Database (Supabase)
NEXT_PUBLIC_SUPABASE_URL=${supabaseUrl}
NEXT_PUBLIC_SUPABASE_ANON_KEY=${supabaseAnonKey}
SUPABASE_SERVICE_ROLE_KEY=${supabaseServiceKey}

# Redis (Upstash)
UPSTASH_REDIS_REST_URL=${redisUrl}
UPSTASH_REDIS_REST_TOKEN=${redisToken}

# Stripe
STRIPE_SECRET_KEY=${stripeSecretKey}
STRIPE_PUBLISHABLE_KEY=${stripePublishableKey}
STRIPE_WEBHOOK_SECRET=${stripeWebhookSecret}

# Email (Resend)
RESEND_API_KEY=${resendApiKey}

# IP Intelligence (IPAPI)
IPAPI_KEY=${ipapiKey}

# Development
NODE_ENV=development
`;

  // Write to file
  fs.writeFileSync(envPath, envContent);

  console.log('\n✅ Environment file created successfully!');
  console.log(`📁 Location: ${envPath}`);
  
  console.log('\n📋 Next Steps:');
  console.log('1. Set up your Supabase database using database-schema.sql');
  console.log('2. Test your configuration: npm run dev');
  console.log('3. Deploy to Vercel with these environment variables');
  
  rl.close();
}

setup().catch(console.error);
