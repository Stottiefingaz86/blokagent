// Global store for analytics that can be shared between middleware and API routes
export const globalStore = {
  events: [] as any[],
  stats: {
    totalRequests: 0,
    blocked: 0,
    challenged: 0,
    passed: 0,
    topIPs: new Map<string, number>(),
    topUAs: new Map<string, number>(),
    botSources: new Map<string, number>()
  }
}

export function recordEvent(type: string, data: any) {
  const event = {
    id: Math.random().toString(36).substring(2),
    type,
    timestamp: new Date().toISOString(),
    ...data
  }
  
  globalStore.events.unshift(event)
  globalStore.stats.totalRequests++
  
  // Keep only last 1000 events
  if (globalStore.events.length > 1000) {
    globalStore.events = globalStore.events.slice(0, 1000)
  }
  
  // Update stats
  if (type === 'BLOCK') globalStore.stats.blocked++
  if (type === 'CHALLENGE') globalStore.stats.challenged++
  if (type === 'PASS') globalStore.stats.passed++
  
  // Track IPs
  if (data.clientIP) {
    const current = globalStore.stats.topIPs.get(data.clientIP) || 0
    globalStore.stats.topIPs.set(data.clientIP, current + 1)
  }
  
  // Track User Agents
  if (data.userAgent) {
    const current = globalStore.stats.topUAs.get(data.userAgent) || 0
    globalStore.stats.topUAs.set(data.userAgent, current + 1)
  }
  
  // Track bot sources
  if (data.reasons) {
    for (const reason of data.reasons) {
      if (reason.includes('Bot pattern detected:')) {
        const botType = reason.split(': ')[1]
        const current = globalStore.stats.botSources.get(botType) || 0
        globalStore.stats.botSources.set(botType, current + 1)
      }
    }
  }
  
  console.log(`[BlokAgent] ${type}:`, data)
}
