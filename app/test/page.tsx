'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import AccountDropdown from '@/components/AccountDropdown'

interface TestResult {
  url: string
  userAgent: string
  riskScore: number
  action: 'PASS' | 'CHALLENGE' | 'BLOCK'
  reasons: string[]
  timestamp: string
  testResult?: {
    success: boolean
    statusCode?: number
    hasContent?: boolean
  }
  siteResponse?: {
    success: boolean
    statusCode: number
    hasContent: boolean
    responseTime: number
    contentLength: number
    error: string | null
  }
}

export default function TestPage() {
  const { data: session } = useSession()
  const [url, setUrl] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [results, setResults] = useState<TestResult[]>([])
  const [error, setError] = useState('')

  const testUserAgents = [
    {
      name: 'Normal Browser',
      value: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      description: 'Regular Chrome browser',
      category: 'Human'
    },
    {
      name: 'Headless Chrome',
      value: 'HeadlessChrome/91.0.4472.124',
      description: 'Puppeteer/Playwright headless browser',
      category: 'Bot'
    },
    {
      name: 'Puppeteer',
      value: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/91.0.4472.124 Safari/537.36',
      description: 'Puppeteer automation tool',
      category: 'Bot'
    },
    {
      name: 'Playwright',
      value: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36 Playwright/1.20.0',
      description: 'Playwright automation tool',
      category: 'Bot'
    },
    {
      name: 'Selenium',
      value: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36 (selenium)',
      description: 'Selenium WebDriver',
      category: 'Bot'
    },
    {
      name: 'cURL',
      value: 'curl/7.68.0',
      description: 'Command line HTTP client',
      category: 'Bot'
    },
    {
      name: 'Python Requests',
      value: 'python-requests/2.25.1',
      description: 'Python HTTP library',
      category: 'Bot'
    },
    {
      name: 'GPTBot',
      value: 'Mozilla/5.0 (compatible; GPTBot/1.0)',
      description: 'OpenAI crawler',
      category: 'AI Crawler'
    },
    {
      name: 'CCBot',
      value: 'Mozilla/5.0 (compatible; CCBot/2.0)',
      description: 'Common Crawl bot',
      category: 'AI Crawler'
    },
    {
      name: 'Claude Bot',
      value: 'Mozilla/5.0 (compatible; Claude-Web/1.0)',
      description: 'Anthropic Claude crawler',
      category: 'AI Crawler'
    },
    {
      name: 'Perplexity Bot',
      value: 'Mozilla/5.0 (compatible; PerplexityBot/1.0)',
      description: 'Perplexity AI crawler',
      category: 'AI Crawler'
    },
    {
      name: 'Amazonbot',
      value: 'Amazonbot/1.0',
      description: 'Amazon search crawler',
      category: 'Search Engine'
    },
    {
      name: 'Googlebot',
      value: 'Googlebot/2.1',
      description: 'Google search crawler',
      category: 'Search Engine'
    },
    {
      name: 'Bingbot',
      value: 'Bingbot/2.0',
      description: 'Microsoft Bing crawler',
      category: 'Search Engine'
    },
    {
      name: 'Facebook Bot',
      value: 'facebookexternalhit/1.1',
      description: 'Facebook link preview bot',
      category: 'Social Media'
    },
    {
      name: 'Twitter Bot',
      value: 'Twitterbot/1.0',
      description: 'Twitter link preview bot',
      category: 'Social Media'
    },
    {
      name: 'LinkedIn Bot',
      value: 'LinkedInBot/1.0',
      description: 'LinkedIn link preview bot',
      category: 'Social Media'
    }
  ]

  const testSite = async () => {
    if (!url) {
      setError('Please enter a URL to test')
      return
    }

    setIsLoading(true)
    setError('')
    setResults([]) // Clear previous results immediately
    const newResults: TestResult[] = []

    try {
      for (const ua of testUserAgents) {
        try {
          const response = await fetch('/api/test-site', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              url: url,
              userAgent: ua.value
            })
          })

          const result = await response.json()
          
          newResults.push({
            url: url,
            userAgent: ua.name,
            riskScore: result.riskScore,
            action: result.action,
            reasons: result.reasons,
            timestamp: new Date().toISOString(),
            siteResponse: result.siteResponse
          })

          // Small delay between requests
          await new Promise(resolve => setTimeout(resolve, 500))
        } catch (err) {
          newResults.push({
            url: url,
            userAgent: ua.name,
            riskScore: 0,
            action: 'PASS',
            reasons: ['Error testing'],
            timestamp: new Date().toISOString()
          })
        }
      }

      setResults(newResults)
    } catch (err) {
      setError('Failed to test site. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const getActionColor = (action: string) => {
    switch (action) {
      case 'BLOCK': return 'text-red-600 bg-red-100'
      case 'CHALLENGE': return 'text-yellow-600 bg-yellow-100'
      case 'PASS': return 'text-green-600 bg-green-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getRiskColor = (score: number) => {
    if (score >= 75) return 'text-red-600'
    if (score >= 50) return 'text-yellow-600'
    return 'text-green-600'
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Human': return 'text-blue-600 bg-blue-100'
      case 'Search Engine': return 'text-green-600 bg-green-100'
      case 'Social Media': return 'text-purple-600 bg-purple-100'
      case 'AI Crawler': return 'text-orange-600 bg-orange-100'
      case 'Bot': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getVulnerabilityLevel = (results: TestResult[]) => {
    const highRiskBots = results.filter(r => 
      r.category === 'Bot' || r.category === 'AI Crawler'
    )
    
    const vulnerableBots = highRiskBots.filter(r => r.action === 'PASS')
    
    if (vulnerableBots.length >= 3) {
      return {
        level: 'Critical',
        color: 'text-red-600',
        description: `${vulnerableBots.length} dangerous bots can access your site`,
        recommendation: 'Your site is vulnerable to scraping and automation attacks'
      }
    }
    
    if (vulnerableBots.length >= 1) {
      return {
        level: 'High',
        color: 'text-orange-600',
        description: `${vulnerableBots.length} dangerous bots can access your site`,
        recommendation: 'Your site needs better protection against automation tools'
      }
    }
    
    return {
      level: 'Protected',
      color: 'text-green-600',
      description: 'Your site appears well-protected against bots',
      recommendation: 'Good protection, but consider BlokAgent for advanced features'
    }
  }

  const getProtectionLevel = (results: TestResult[]) => {
    const blocked = results.filter(r => r.action === 'BLOCK').length
    const challenged = results.filter(r => r.action === 'CHALLENGE').length
    
    if (blocked >= 5) return { level: 'Strong', color: 'text-green-600', description: 'Excellent protection against bots' }
    if (blocked >= 2 || challenged >= 3) return { level: 'Medium', color: 'text-yellow-600', description: 'Some protection, but could be improved' }
    return { level: 'Weak', color: 'text-red-600', description: 'Vulnerable to bot attacks' }
  }

  const getRecommendations = (results: TestResult[]) => {
    const recommendations = []
    const vulnerability = getVulnerabilityLevel(results)
    
    // Vulnerability recommendations
    if (vulnerability.level === 'Critical') {
      recommendations.push('🚨 CRITICAL: Your site is vulnerable to headless browsers and AI crawlers')
    } else if (vulnerability.level === 'High') {
      recommendations.push('⚠️ Your site allows dangerous automation tools to access content')
    }
    
    // Bot protection recommendations
    if (results.filter(r => r.action === 'PASS' && r.riskScore > 30).length > 0) {
      recommendations.push('🔒 Implement stricter bot detection for suspicious requests')
    }
    
    if (results.filter(r => r.action === 'CHALLENGE').length > 0) {
      recommendations.push('🧩 Add challenge-based verification for medium-risk bots')
    }
    
    if (results.filter(r => r.action === 'BLOCK').length === 0) {
      recommendations.push('🛡️ Block known malicious bots and AI crawlers')
    }
    
    if (recommendations.length === 0) {
      recommendations.push('✅ Your site appears well-protected! Consider BlokAgent for advanced features')
    }
    
    return recommendations
  }

  const formatResponseTime = (time: number) => {
    if (time < 1000) return `${time}ms`
    return `${(time / 1000).toFixed(1)}s`
  }

  const formatContentLength = (length: number) => {
    if (length < 1024) return `${length}B`
    if (length < 1024 * 1024) return `${(length / 1024).toFixed(1)}KB`
    return `${(length / (1024 * 1024)).toFixed(1)}MB`
  }

  const getSiteResponseStatus = (result: TestResult) => {
    if (!result.siteResponse) return { status: 'N/A', color: 'text-gray-400', icon: '❓' }
    
    if (result.siteResponse.success) {
      return { status: 'Accessible', color: 'text-green-600', icon: '✅' }
    }
    
    if (result.siteResponse.statusCode === 403) {
      return { status: 'Blocked by Site', color: 'text-red-600', icon: '🚫' }
    }
    
    if (result.siteResponse.statusCode === 429) {
      return { status: 'Rate Limited', color: 'text-yellow-600', icon: '⏱️' }
    }
    
    return { status: 'Error', color: 'text-red-600', icon: '❌' }
  }

  const getCategoryForUserAgent = (userAgentName: string) => {
    const ua = testUserAgents.find(u => u.name === userAgentName)
    return ua?.category || 'Unknown'
  }

  const getVulnerabilityStatus = (result: TestResult) => {
    const category = getCategoryForUserAgent(result.userAgent)
    const isHighRisk = category === 'Bot' || category === 'AI Crawler'
    
    if (!isHighRisk) return null
    
    if (result.action === 'PASS') {
      return {
        status: 'Vulnerable',
        color: 'text-red-600',
        icon: '🚨',
        description: 'This bot can access your site'
      }
    } else if (result.action === 'BLOCK') {
      return {
        status: 'Protected',
        color: 'text-green-600',
        icon: '🛡️',
        description: 'BlokAgent would block this bot'
      }
    } else {
      return {
        status: 'Challenged',
        color: 'text-yellow-600',
        icon: '🧩',
        description: 'BlokAgent would challenge this bot'
      }
    }
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Sticky Header */}
      <header className="sticky top-0 z-50 border-b border-gray-800/50 backdrop-blur-md bg-black/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-8">
              <Link href="/" className="flex items-center space-x-2">
                <span className="text-lg font-semibold text-white font-mono">BlokAgent<span className="text-blue-400">.</span></span>
              </Link>
              
              <nav className="hidden md:flex space-x-6">
                <Link href="/" className="text-gray-300 hover:text-white text-sm transition-colors">Home</Link>
                <Link href="/test" className="text-gray-300 hover:text-white text-sm transition-colors">Test</Link>
                <Link href="/pricing" className="text-gray-300 hover:text-white text-sm transition-colors">Pricing</Link>
                <Link href="/docs" className="text-gray-300 hover:text-white text-sm transition-colors">Docs</Link>
              </nav>
            </div>
            
            <div className="flex items-center space-x-4">
              {session ? (
                <>
                  <Link href="/dashboard" className="text-gray-300 hover:text-white text-sm transition-colors">Dashboard</Link>
                  <AccountDropdown />
                </>
              ) : (
                <>
                  <Link href="/signin" className="text-gray-300 hover:text-white text-sm transition-colors">Sign In</Link>
                  <Link 
                    href="/signup" 
                    className="px-3 py-1.5 bg-white text-black text-sm font-medium rounded hover:bg-gray-100 transition-colors"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-4 py-2 bg-blue-500/10 text-blue-400 rounded-full text-sm font-medium mb-6 border border-blue-500/20">
            <span className="w-2 h-2 bg-blue-400 rounded-full mr-2 animate-heartbeat"></span>
            Bot Detection Test
          </div>
          <h1 className="text-5xl lg:text-6xl font-bold text-white mb-6">
            Test Your Site for 
            <span className="text-blue-400"> Bots</span>
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            See how vulnerable your site is to headless browsers, AI crawlers, and automation tools.
          </p>
        </div>

        {/* Test Form */}
        <div className="bg-gray-900/50 backdrop-blur-sm rounded-3xl shadow-2xl p-8 mb-12 border border-gray-700">
          <div className="mb-8">
            <label htmlFor="url" className="block text-lg font-semibold text-white mb-3">
              Website URL
            </label>
            <div className="flex gap-4">
              <input
                type="url"
                id="url"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value)
                  setResults([]) // Clear results when typing
                }}
                placeholder="https://example.com"
                className="flex-1 px-6 py-4 bg-gray-800 border-2 border-gray-600 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 text-lg text-white placeholder-gray-400 transition-all"
              />
              <button
                onClick={testSite}
                disabled={isLoading || !url}
                className="px-8 py-4 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                {isLoading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Testing...
                  </div>
                ) : (
                  'Test Site'
                )}
              </button>
            </div>
            {error && (
              <p className="mt-3 text-sm text-red-400">{error}</p>
            )}
          </div>
        </div>

        {/* Loading Skeleton */}
        {isLoading && (
          <div className="space-y-8">
            {/* Summary Cards Skeleton */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 shadow-xl animate-pulse">
                  <div className="h-4 bg-gray-700 rounded mb-2"></div>
                  <div className="h-8 bg-gray-700 rounded"></div>
                </div>
              ))}
            </div>

            {/* Table Skeleton */}
            <div className="bg-gray-900/50 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden border border-gray-700">
              <div className="px-8 py-6 border-b border-gray-700">
                <div className="h-6 bg-gray-700 rounded w-48 mb-2"></div>
                <div className="h-4 bg-gray-700 rounded w-64"></div>
              </div>
              <div className="p-8">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="flex items-center space-x-4 mb-4">
                    <div className="h-4 bg-gray-700 rounded w-32"></div>
                    <div className="h-4 bg-gray-700 rounded w-16"></div>
                    <div className="h-4 bg-gray-700 rounded w-20"></div>
                    <div className="h-4 bg-gray-700 rounded w-24"></div>
                    <div className="h-4 bg-gray-700 rounded w-32"></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        {results.length > 0 && !isLoading && (
          <div className="space-y-8">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 shadow-xl">
                <h3 className="text-lg font-semibold text-white mb-2">Vulnerability Level</h3>
                {(() => {
                  const vulnerability = getVulnerabilityLevel(results)
                  return (
                    <>
                      <p className={`text-3xl font-bold ${vulnerability.color}`}>
                        {vulnerability.level}
                      </p>
                      <p className="text-sm text-gray-400 mt-1">{vulnerability.description}</p>
                    </>
                  )
                })()}
              </div>
              
              <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 shadow-xl">
                <h3 className="text-lg font-semibold text-white mb-2">Protection Level</h3>
                {(() => {
                  const protection = getProtectionLevel(results)
                  return (
                    <>
                      <p className={`text-3xl font-bold ${protection.color}`}>
                        {protection.level}
                      </p>
                      <p className="text-sm text-gray-400 mt-1">{protection.description}</p>
                    </>
                  )
                })()}
              </div>
              
              <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-700 shadow-xl">
                <h3 className="text-lg font-semibold text-white mb-2">Bots Blocked</h3>
                <p className="text-3xl font-bold text-red-400">
                  {results.filter(r => r.action === 'BLOCK').length}/{results.length}
                </p>
                <p className="text-sm text-gray-400 mt-1">Known threats stopped</p>
              </div>
            </div>

            {/* Vulnerability Warning */}
            {(() => {
              const vulnerability = getVulnerabilityLevel(results)
              if (vulnerability.level === 'Critical' || vulnerability.level === 'High') {
                return (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-3xl p-6">
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        🚨
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-red-400 mb-2">Security Alert: Your Site is Vulnerable</h3>
                        <p className="text-red-300 mb-3">
                          {vulnerability.description}. This means headless browsers, AI crawlers, and automation tools can access your content and potentially scrape your data.
                        </p>
                        <p className="text-red-300 font-semibold">
                          Recommendation: Implement BlokAgent to block these threats immediately.
                        </p>
                      </div>
                    </div>
                  </div>
                )
              }
              return null
            })()}

            {/* Recommendations */}
            <div className="bg-blue-500/10 rounded-3xl p-8 border border-blue-500/20">
              <h3 className="text-2xl font-bold text-white mb-4">How BlokAgent Protects You</h3>
              <div className="space-y-3">
                {getRecommendations(results).map((rec, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
                    <p className="text-gray-300">{rec}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex flex-col sm:flex-row gap-4">
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-all duration-200"
                >
                  Get BlokAgent Protection
                </Link>
                <Link
                  href="/pricing"
                  className="inline-flex items-center justify-center px-6 py-3 bg-gray-800 text-white font-semibold rounded-xl border-2 border-gray-600 hover:border-gray-500 transition-all duration-200"
                >
                  View Pricing
                </Link>
              </div>
            </div>

            {/* Results Table */}
            <div className="bg-gray-900/50 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden border border-gray-700">
              <div className="px-8 py-6 border-b border-gray-700">
                <h2 className="text-2xl font-bold text-white">Vulnerability Analysis</h2>
                <p className="text-gray-300 mt-2">How different bots and automation tools interact with your site</p>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-700">
                  <thead className="bg-gray-800/50">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300 uppercase tracking-wider">
                        User Agent
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300 uppercase tracking-wider">
                        Category
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300 uppercase tracking-wider">
                        Risk Score
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300 uppercase tracking-wider">
                        BlokAgent Action
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300 uppercase tracking-wider">
                        Site Response
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300 uppercase tracking-wider">
                        Vulnerability
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-gray-800/30 divide-y divide-gray-700">
                    {results.map((result, index) => {
                      const category = getCategoryForUserAgent(result.userAgent)
                      const siteResponse = getSiteResponseStatus(result)
                      const vulnerability = getVulnerabilityStatus(result)
                      
                      return (
                        <tr key={index} className="hover:bg-gray-700/50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-white">
                              {result.userAgent}
                            </div>
                            <div className="text-xs text-gray-400">
                              {testUserAgents.find(u => u.name === result.userAgent)?.description}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getCategoryColor(category)}`}>
                              {category}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`text-lg font-bold ${getRiskColor(result.riskScore)}`}>
                              {result.riskScore}/100
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getActionColor(result.action)}`}>
                              {result.action}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-2">
                              <span className={siteResponse.color}>{siteResponse.icon}</span>
                              <span className={`text-sm font-medium ${siteResponse.color}`}>
                                {siteResponse.status}
                              </span>
                            </div>
                            {result.siteResponse && (
                              <div className="text-xs text-gray-500 mt-1">
                                {result.siteResponse.statusCode} • {formatResponseTime(result.siteResponse.responseTime)}
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            {vulnerability ? (
                              <div className="space-y-1">
                                <div className="flex items-center space-x-1">
                                  <span className={vulnerability.color}>{vulnerability.icon}</span>
                                  <span className={`text-sm font-semibold ${vulnerability.color}`}>
                                    {vulnerability.status}
                                  </span>
                                </div>
                                <div className="text-xs text-gray-500">
                                  {vulnerability.description}
                                </div>
                              </div>
                            ) : (
                              <span className="text-gray-400 text-sm">N/A</span>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="mt-12 bg-blue-500/10 rounded-3xl p-8 border border-blue-500/20">
          <div className="text-center">
            <h3 className="text-2xl font-bold text-white mb-4">Need Real Bot Protection?</h3>
            <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
              Get BlokAgent protection for your website with advanced bot detection and blocking. 
              Our intelligent system blocks headless browsers and AI crawlers in real-time.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/signup"
                className="inline-flex items-center justify-center px-8 py-4 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                Get Started Free
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center justify-center px-8 py-4 bg-gray-800 text-white font-semibold rounded-xl border-2 border-gray-600 hover:border-gray-500 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                View Pricing
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
