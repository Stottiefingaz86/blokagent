# 🚀 BlokAgent Setup Guide

This guide will help you set up all the required services for BlokAgent to work in production.

## 📋 **Required Services**

### **1. Supabase (Database)**

1. **Create Supabase Account**
   - Go to [supabase.com](https://supabase.com)
   - Sign up and create a new project

2. **Get Your Credentials**
   - Go to Settings → API
   - Copy your project URL and anon key
   - Go to Settings → API → Service Role Key (for admin operations)

3. **Create Database Tables**
   ```sql
   -- Users table (handled by Supabase Auth)
   -- No need to create manually

   -- Tenants table
   CREATE TABLE tenants (
     id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
     name TEXT NOT NULL,
     domain TEXT NOT NULL UNIQUE,
     api_key TEXT NOT NULL UNIQUE,
     plan TEXT DEFAULT 'starter',
     protection_level INTEGER DEFAULT 50,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );

   -- Events table
   CREATE TABLE events (
     id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
     action TEXT NOT NULL CHECK (action IN ('PASS', 'CHALLENGE', 'BLOCK')),
     reason TEXT NOT NULL,
     ip TEXT NOT NULL,
     user_agent TEXT,
     path TEXT,
     risk_score INTEGER,
     metadata JSONB,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );

   -- Enable Row Level Security
   ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
   ALTER TABLE events ENABLE ROW LEVEL SECURITY;

   -- Create policies
   CREATE POLICY "Users can view own tenants" ON tenants
     FOR SELECT USING (auth.uid() = user_id);

   CREATE POLICY "Users can insert own tenants" ON tenants
     FOR INSERT WITH CHECK (auth.uid() = user_id);

   CREATE POLICY "Users can view own events" ON events
     FOR SELECT USING (tenant_id IN (
       SELECT id FROM tenants WHERE user_id = auth.uid()
     ));
   ```

### **2. Upstash Redis**

1. **Create Upstash Account**
   - Go to [upstash.com](https://upstash.com)
   - Sign up and create a new Redis database

2. **Get Your Credentials**
   - Copy your REST URL and REST Token
   - These will be used for rate limiting and caching

### **3. Stripe (Billing)**

1. **Create Stripe Account**
   - Go to [stripe.com](https://stripe.com)
   - Sign up and get your API keys

2. **Get Your Credentials**
   - Go to Developers → API Keys
   - Copy your publishable key and secret key
   - Create a webhook endpoint for subscription events

### **4. Resend (Email)**

1. **Create Resend Account**
   - Go to [resend.com](https://resend.com)
   - Sign up and verify your domain

2. **Get Your API Key**
   - Go to API Keys
   - Create a new API key

### **5. IPAPI (IP Intelligence)**

1. **Create IPAPI Account**
   - Go to [ipapi.com](https://ipapi.com)
   - Sign up for an API key

## 🔧 **Environment Setup**

1. **Copy Environment Template**
   ```bash
   cp env.example .env.local
   ```

2. **Fill in Your Credentials**
   ```bash
   # Edit .env.local with your actual values
   nano .env.local
   ```

3. **Required Environment Variables**
   ```env
   # NextAuth
   NEXTAUTH_URL=http://localhost:3003
   NEXTAUTH_SECRET=your-generated-secret

   # Supabase
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

   # Redis
   UPSTASH_REDIS_REST_URL=your-upstash-redis-url
   UPSTASH_REDIS_REST_TOKEN=your-upstash-redis-token

   # Stripe
   STRIPE_SECRET_KEY=your-stripe-secret-key
   STRIPE_PUBLISHABLE_KEY=your-stripe-publishable-key
   STRIPE_WEBHOOK_SECRET=your-stripe-webhook-secret

   # Email
   RESEND_API_KEY=your-resend-api-key

   # IP Intelligence
   IPAPI_KEY=your-ipapi-key
   ```

## 🚀 **Deployment**

### **Vercel Deployment**

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Setup production infrastructure"
   git push origin main
   ```

2. **Deploy to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Add environment variables in Vercel dashboard
   - Deploy

### **Environment Variables in Vercel**

Add all your environment variables in the Vercel dashboard:
- Go to your project settings
- Navigate to Environment Variables
- Add each variable from your `.env.local`

## 🧪 **Testing**

1. **Start Development Server**
   ```bash
   npm run dev
   ```

2. **Test Protection**
   - Visit `http://localhost:3003/test`
   - Test with different user agents
   - Check analytics dashboard

3. **Test API Endpoints**
   ```bash
   # Test protection API
   curl -X POST http://localhost:3003/api/protect \
     -H "Content-Type: application/json" \
     -d '{"url": "https://example.com"}'

   # Test analytics
   curl http://localhost:3003/api/analytics
   ```

## 🔒 **Security Checklist**

- [ ] All API keys are secure and not committed to git
- [ ] Environment variables are set in production
- [ ] Database has proper RLS policies
- [ ] Redis is properly configured
- [ ] Stripe webhooks are set up
- [ ] Email service is verified
- [ ] HTTPS is enabled in production

## 📊 **Monitoring**

1. **Check Redis Usage**
   - Monitor your Upstash Redis dashboard
   - Watch for rate limiting effectiveness

2. **Monitor Database**
   - Check Supabase dashboard for query performance
   - Monitor event logging

3. **Track Analytics**
   - Use the built-in analytics dashboard
   - Monitor blocked requests and threats

## 🆘 **Troubleshooting**

### **Common Issues:**

1. **Redis Connection Failed**
   - Check your Upstash credentials
   - Verify network connectivity

2. **Database Errors**
   - Check Supabase connection
   - Verify RLS policies are correct

3. **Stripe Webhook Issues**
   - Verify webhook endpoint URL
   - Check webhook secret

4. **Email Not Sending**
   - Verify Resend API key
   - Check domain verification

## 🎯 **Next Steps**

1. **Customize Protection Rules**
   - Adjust risk scoring thresholds
   - Configure rate limiting rules

2. **Add Custom Integrations**
   - WordPress plugin
   - Shopify app
   - Custom API endpoints

3. **Scale Infrastructure**
   - Monitor usage and scale as needed
   - Add CDN for global distribution

---

**Need Help?** Check our [documentation](https://docs.blokagent.com) or [contact support](mailto:support@blokagent.com).
