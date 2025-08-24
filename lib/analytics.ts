// In-memory analytics store
const analyticsStore = {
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
  
  analyticsStore.events.unshift(event)
  analyticsStore.stats.totalRequests++
  
  // Keep only last 1000 events
  if (analyticsStore.events.length > 1000) {
    analyticsStore.events = analyticsStore.events.slice(0, 1000)
  }
  
  // Update stats
  if (type === 'BLOCK') analyticsStore.stats.blocked++
  if (type === 'CHALLENGE') analyticsStore.stats.challenged++
  if (type === 'PASS') analyticsStore.stats.passed++
  
  // Track IPs
  if (data.clientIP) {
    const current = analyticsStore.stats.topIPs.get(data.clientIP) || 0
    analyticsStore.stats.topIPs.set(data.clientIP, current + 1)
  }
  
  // Track User Agents
  if (data.userAgent) {
    const current = analyticsStore.stats.topUAs.get(data.userAgent) || 0
    analyticsStore.stats.topUAs.set(data.userAgent, current + 1)
  }
  
  // Track bot sources
  if (data.reasons) {
    for (const reason of data.reasons) {
      if (reason.includes('Bot pattern detected:')) {
        const botType = reason.split(': ')[1]
        const current = analyticsStore.stats.botSources.get(botType) || 0
        analyticsStore.stats.botSources.set(botType, current + 1)
      }
    }
  }
  
  console.log(`[Analytics] ${type}:`, data)
}

export function getAnalytics() {
  // Convert Maps to arrays for JSON serialization
  const topIPs = Array.from(analyticsStore.stats.topIPs.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([ip, count]) => ({ ip, count }))
  
  const topUAs = Array.from(analyticsStore.stats.topUAs.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([ua, count]) => ({ ua, count }))
  
  const botSources = Array.from(analyticsStore.stats.botSources.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([source, count]) => ({ source, count }))
  
  const recentEvents = analyticsStore.events.slice(0, 50)
  
  return {
    stats: {
      totalRequests: analyticsStore.stats.totalRequests,
      blocked: analyticsStore.stats.blocked,
      challenged: analyticsStore.stats.challenged,
      passed: analyticsStore.stats.passed,
      blockedPercentage: analyticsStore.stats.totalRequests > 0 
        ? Math.round((analyticsStore.stats.blocked / analyticsStore.stats.totalRequests) * 100) 
        : 0,
      challengedPercentage: analyticsStore.stats.totalRequests > 0 
        ? Math.round((analyticsStore.stats.challenged / analyticsStore.stats.totalRequests) * 100) 
        : 0
    },
    topIPs,
    topUAs,
    botSources,
    recentEvents
  }
}
