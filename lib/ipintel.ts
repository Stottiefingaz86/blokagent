import { getCachedIPIntel, cacheIPIntel } from './redis'

export interface IPIntelData {
  ip: string
  is_vpn: boolean
  is_proxy: boolean
  is_tor: boolean
  is_datacenter: boolean
  confidence: number
  country?: string
  city?: string
  asn?: string
}

// Mock IP intelligence service for development
// In production, replace with actual IPinfo, IPQS, or similar service
export async function lookupIP(ip: string): Promise<IPIntelData | null> {
  // Check cache first
  const cached = await getCachedIPIntel(ip)
  if (cached) {
    return cached
  }

  // If no API token, return null (feature flag)
  if (!process.env.IPINFO_TOKEN) {
    return null
  }

  try {
    // TODO: Replace with actual IP intelligence API call
    // Example with IPinfo:
    // const response = await fetch(`https://ipinfo.io/${ip}?token=${process.env.IPINFO_TOKEN}`)
    // const data = await response.json()
    
    // For now, return mock data based on IP patterns
    const mockData: IPIntelData = {
      ip,
      is_vpn: isMockVPN(ip),
      is_proxy: isMockProxy(ip),
      is_tor: isMockTor(ip),
      is_datacenter: isMockDatacenter(ip),
      confidence: 0.8,
      country: 'US',
      city: 'New York',
      asn: 'AS12345',
    }

    // Cache the result
    await cacheIPIntel(ip, mockData)
    
    return mockData
  } catch (error) {
    console.error('IP intelligence lookup failed:', error)
    return null
  }
}

// Mock detection functions for development
function isMockVPN(ip: string): boolean {
  // Mock VPN detection - in reality this would come from IP intelligence service
  const vpnRanges = [
    /^10\./, // Private networks (often used by VPNs)
    /^172\.(1[6-9]|2[0-9]|3[0-1])\./, // Private networks
    /^192\.168\./, // Private networks
  ]
  
  return vpnRanges.some(range => range.test(ip))
}

function isMockProxy(ip: string): boolean {
  // Mock proxy detection
  const proxyRanges = [
    /^203\./, // Some proxy ranges
    /^204\./, // Some proxy ranges
  ]
  
  return proxyRanges.some(range => range.test(ip))
}

function isMockTor(ip: string): boolean {
  // Mock Tor detection - in reality this would check against Tor exit node lists
  const torRanges = [
    /^127\./, // Localhost (for testing)
  ]
  
  return torRanges.some(range => range.test(ip))
}

function isMockDatacenter(ip: string): boolean {
  // Mock datacenter detection
  const datacenterRanges = [
    /^8\.8\.8\./, // Google DNS (example)
    /^1\.1\.1\./, // Cloudflare DNS (example)
  ]
  
  return datacenterRanges.some(range => range.test(ip))
}

export function calculateVPNRisk(ipData: IPIntelData): number {
  let risk = 0
  
  if (ipData.is_tor) risk += 40
  if (ipData.is_vpn && ipData.confidence > 0.7) risk += 30
  if (ipData.is_proxy && ipData.confidence > 0.7) risk += 25
  if (ipData.is_datacenter) risk += 15
  
  return Math.min(risk, 100)
}
