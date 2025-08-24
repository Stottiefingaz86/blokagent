# AI Ninja Demo Guide 🥷

## 🚀 Quick Start

AI Ninja is now running at **http://localhost:3000** with full protection features enabled!

### Demo Credentials
- **Email**: `demo@aininja.com`
- **Site Key**: `demo-site-key-12345`
- **Domain**: `localhost`

## 🧪 Testing the Protection

### 1. Browser Testing
1. Open http://localhost:3000 in your browser
2. Click "View Pricing" - you should see skeleton content initially
3. The page will automatically reload and show real pricing data
4. This demonstrates the challenge-response flow

### 2. API Protection
```bash
# This should return 403 with "Proof required"
curl http://localhost:3000/api/protected/data

# This should work in a browser with JavaScript enabled
```

### 3. Headless Browser Detection
```bash
# Test with headless Chrome User-Agent
curl -H "User-Agent: HeadlessChrome/91.0.4472.124" http://localhost:3000/pricing
```

### 4. Honeypot Testing
```bash
# Access the hidden honeypot
curl http://localhost:3000/__probe__

# Subsequent requests from the same IP should be challenged/blocked
```

### 5. Robots.txt & AI.txt
```bash
# View robots.txt with AI crawler blocks
curl http://localhost:3000/robots.txt

# View ai.txt with protection notice
curl http://localhost:3000/ai.txt
```

## 🛡️ Protection Features

### ✅ Working Features
- **Edge Middleware**: Risk scoring based on headers and patterns
- **Client Beacon**: Invisible JavaScript challenge system
- **Token Gating**: JWT-based access control for protected content
- **API Protection**: Protected endpoints require valid tokens
- **Rate Limiting**: Basic request limiting (when Redis is available)
- **Honeypots**: Hidden traps for malicious bots
- **Robots.txt**: Blocks known AI crawlers
- **AI.txt**: Standard for AI crawler instructions

### 🔧 Configuration
- **Protection Level**: Medium (50) - adjustable in dashboard
- **Protected Paths**: `/search`, `/pricing`, `/api/protected`
- **VPN Detection**: Disabled by default
- **Strictness**: 50 (challenge threshold)

## 📊 Dashboard

Visit http://localhost:3000/dashboard to see:
- Real-time request statistics
- Event logs with actions and reasons
- Configuration settings
- Installation guides

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Client        │    │   Middleware    │    │   Database      │
│                 │    │                 │    │                 │
│ ┌─────────────┐ │    │ ┌─────────────┐ │    │ ┌─────────────┐ │
│ │ NinjaBeacon │ │    │ │ Risk Score  │ │    │ │ SQLite      │ │
│ └─────────────┘ │    │ └─────────────┘ │    │ └─────────────┘ │
│                 │    │                 │    │                 │
│ ┌─────────────┐ │    │ ┌─────────────┐ │    │ ┌─────────────┐ │
│ │ JWT Token   │ │    │ │ Rate Limit  │ │    │ │ Event Logs  │ │
│ └─────────────┘ │    │ └─────────────┘ │    │ └─────────────┘ │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🔒 Security Features

### JWT Token Binding
- **Domain**: Tokens are bound to specific domains
- **Path**: Tokens are bound to path prefixes
- **User-Agent**: Tokens are bound to browser signatures
- **Expiry**: 5-minute short-lived tokens

### Risk Scoring
- **Headless Detection**: +40 points for headless patterns
- **Missing Headers**: +15 points for missing Accept headers
- **First Visit**: +5 points for new sessions
- **Protected Paths**: +10 points for sensitive routes
- **Datacenter IPs**: +15 points for cloud IPs

### Actions
- **Score < 50**: PASS (allow request)
- **Score 50-74**: CHALLENGE (trigger beacon)
- **Score ≥ 75**: BLOCK (403 response)

## 🚀 Production Deployment

### Environment Variables
```bash
# Required
DATABASE_URL="postgresql://..."
JWT_SECRET="your-super-long-random-string"
NEXTAUTH_URL="https://yourdomain.com"
NEXTAUTH_SECRET="your-nextauth-secret"

# Optional
REDIS_URL="redis://..."
STRIPE_SECRET_KEY="sk_..."
IPINFO_TOKEN="your-ipinfo-token"
```

### Vercel Deployment
1. Connect repository to Vercel
2. Set environment variables
3. Deploy automatically

### Docker Deployment
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 🎯 Next Steps

### Immediate
1. Test all protection features
2. Explore the dashboard
3. Try different User-Agents
4. Check event logs

### Production Ready
1. Set up PostgreSQL database
2. Configure Redis for rate limiting
3. Add Stripe billing integration
4. Set up email authentication
5. Configure IP intelligence
6. Deploy to production

### Advanced Features
1. Custom AI models
2. White-label options
3. WordPress plugin
4. Shopify app
5. API rate limiting
6. Webhook notifications

## 🆘 Support

- **Documentation**: Check the README.md
- **Issues**: Create GitHub issues
- **Demo**: http://localhost:3000
- **Dashboard**: http://localhost:3000/dashboard

---

**AI Ninja** - Invisible to real users, deadly to bots. 🥷⚔️
