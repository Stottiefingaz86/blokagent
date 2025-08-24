-- BlokAgent Database Schema for Supabase
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (handled by Supabase Auth)
-- No need to create manually

-- Tenants table
CREATE TABLE IF NOT EXISTS tenants (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  domain TEXT NOT NULL UNIQUE,
  api_key TEXT NOT NULL UNIQUE,
  plan TEXT DEFAULT 'starter' CHECK (plan IN ('starter', 'growth', 'enterprise')),
  protection_level INTEGER DEFAULT 50 CHECK (protection_level >= 0 AND protection_level <= 100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Events table
CREATE TABLE IF NOT EXISTS events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  action TEXT NOT NULL CHECK (action IN ('PASS', 'CHALLENGE', 'BLOCK')),
  reason TEXT NOT NULL,
  ip TEXT NOT NULL,
  user_agent TEXT,
  path TEXT,
  risk_score INTEGER CHECK (risk_score >= 0 AND risk_score <= 100),
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Allow/Deny lists table
CREATE TABLE IF NOT EXISTS allow_deny_lists (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('allow', 'deny')),
  value TEXT NOT NULL, -- IP address, user agent, or other identifier
  reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(tenant_id, type, value)
);

-- Subscriptions table (for Stripe integration)
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  stripe_subscription_id TEXT UNIQUE,
  stripe_customer_id TEXT,
  plan TEXT NOT NULL,
  status TEXT NOT NULL,
  current_period_start TIMESTAMP WITH TIME ZONE,
  current_period_end TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE allow_deny_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- Create policies for tenants
CREATE POLICY "Users can view own tenants" ON tenants
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own tenants" ON tenants
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own tenants" ON tenants
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own tenants" ON tenants
  FOR DELETE USING (auth.uid() = user_id);

-- Create policies for events
CREATE POLICY "Users can view own events" ON events
  FOR SELECT USING (tenant_id IN (
    SELECT id FROM tenants WHERE user_id = auth.uid()
  ));

CREATE POLICY "Users can insert own events" ON events
  FOR INSERT WITH CHECK (tenant_id IN (
    SELECT id FROM tenants WHERE user_id = auth.uid()
  ));

-- Create policies for allow/deny lists
CREATE POLICY "Users can view own allow/deny lists" ON allow_deny_lists
  FOR SELECT USING (tenant_id IN (
    SELECT id FROM tenants WHERE user_id = auth.uid()
  ));

CREATE POLICY "Users can manage own allow/deny lists" ON allow_deny_lists
  FOR ALL USING (tenant_id IN (
    SELECT id FROM tenants WHERE user_id = auth.uid()
  ));

-- Create policies for subscriptions
CREATE POLICY "Users can view own subscriptions" ON subscriptions
  FOR SELECT USING (tenant_id IN (
    SELECT id FROM tenants WHERE user_id = auth.uid()
  ));

CREATE POLICY "Users can manage own subscriptions" ON subscriptions
  FOR ALL USING (tenant_id IN (
    SELECT id FROM tenants WHERE user_id = auth.uid()
  ));

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_events_tenant_id ON events(tenant_id);
CREATE INDEX IF NOT EXISTS idx_events_created_at ON events(created_at);
CREATE INDEX IF NOT EXISTS idx_events_action ON events(action);
CREATE INDEX IF NOT EXISTS idx_events_ip ON events(ip);
CREATE INDEX IF NOT EXISTS idx_tenants_user_id ON tenants(user_id);
CREATE INDEX IF NOT EXISTS idx_tenants_api_key ON tenants(api_key);
CREATE INDEX IF NOT EXISTS idx_allow_deny_tenant_id ON allow_deny_lists(tenant_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_tenants_updated_at BEFORE UPDATE ON tenants
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON subscriptions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert some sample data for testing (optional)
-- INSERT INTO tenants (user_id, name, domain, api_key) VALUES 
--   ('00000000-0000-0000-0000-000000000000', 'Demo Tenant', 'demo.blokagent.com', 'demo-api-key-123');
