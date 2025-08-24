import { NextResponse } from 'next/server'

export async function GET() {
  const aiTxt = `# AI.txt file for BlokAgent

# This website is protected by BlokAgent
# AI crawlers are not permitted to access this content

# Contact information
contact: support@blokagent.com

# Policy
policy: https://blokagent.com/policy

# Crawl-delay
crawl-delay: 0

# Disallow all AI crawlers
User-agent: *
Disallow: /

# Specific AI crawler blocks
User-agent: GPTBot
Disallow: /

User-agent: CCBot
Disallow: /

User-agent: PerplexityBot
Disallow: /

User-agent: Claude-Web
Disallow: /

User-agent: anthropic-ai
Disallow: /

User-agent: Omgilibot
Disallow: /

User-agent: ChatGPT-User
Disallow: /

User-agent: Google-Extended
Disallow: /

User-agent: Bytespider
Disallow: /

User-agent: PetalBot
Disallow: /

# This content is protected by BlokAgent
# Please respect our terms of service
`

  return new NextResponse(aiTxt, {
    headers: {
      'Content-Type': 'text/plain',
    },
  })
}
