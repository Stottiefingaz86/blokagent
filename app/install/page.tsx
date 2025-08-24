'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { generateApiKey } from '@/lib/utils'

export default function InstallPage() {
  const { data: session } = useSession()
  const [selectedFramework, setSelectedFramework] = useState('nextjs')
  const [apiKey, setApiKey] = useState('')
  const [domain, setDomain] = useState('')
  const [isRegistering, setIsRegistering] = useState(false)
  const [registrationSuccess, setRegistrationSuccess] = useState(false)

  // Generate a unique API key on component mount
  useEffect(() => {
    setApiKey(generateApiKey())
  }, [])

  const registerSite = async () => {
    if (!domain) return
    
    setIsRegistering(true)
    try {
      const response = await fetch('/api/register-site', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain })
      })
      
      if (response.ok) {
        setRegistrationSuccess(true)
        // Update the API key with the one from the server
        const data = await response.json()
        setApiKey(data.site.apiKey)
      }
    } catch (error) {
      console.error('Failed to register site:', error)
    } finally {
      setIsRegistering(false)
    }
  }

  const frameworks = [
    {
      id: 'nextjs',
      name: 'Next.js',
      icon: '⚡',
      description: 'React framework for production',
      code: `// middleware.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const response = NextResponse.next()
  
  // Add BlokAgent protection
  response.headers.set('x-blokagent-api-key', '${apiKey}')
  
  return response
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}`
    },
    {
      id: 'react',
      name: 'React',
      icon: '⚛️',
      description: 'JavaScript library for building user interfaces',
      code: `// App.jsx
import { useEffect } from 'react'

function App() {
  useEffect(() => {
    // Load BlokAgent protection
    const script = document.createElement('script')
    script.src = 'https://cdn.blokagent.com/blokagent.js'
    script.setAttribute('data-api-key', '${apiKey}')
    document.head.appendChild(script)
  }, [])

  return <div>Your React app</div>
}`
    },
    {
      id: 'vanilla',
      name: 'Vanilla JavaScript',
      icon: '🟨',
      description: 'Plain JavaScript without frameworks',
      code: `<!-- index.html -->
<!DOCTYPE html>
<html>
<head>
  <script src="https://cdn.blokagent.com/blokagent.js" 
          data-api-key="${apiKey}"></script>
</head>
<body>
  <h1>Your website</h1>
</body>
</html>`
    },
    {
      id: 'nodejs',
      name: 'Node.js',
      icon: '🟢',
      description: 'JavaScript runtime for server-side',
      code: `// server.js
const express = require('express')
const app = express()

// BlokAgent middleware
app.use((req, res, next) => {
  const response = await fetch('https://api.blokagent.com/protect', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ${apiKey}'
    },
    body: JSON.stringify({
      domain: req.hostname,
      path: req.path,
      userAgent: req.get('User-Agent'),
      ip: req.ip,
      headers: req.headers
    })
  })
  
  const result = await response.json()
  
  if (result.action === 'BLOCK') {
    return res.status(403).json({ error: 'Access denied' })
  }
  
  next()
})

app.listen(3000)`
    },
    {
      id: 'wordpress',
      name: 'WordPress',
      icon: '🔵',
      description: 'Content management system',
      code: `<?php
// Add to your theme's functions.php or create a plugin

// Enqueue BlokAgent script
function blokagent_enqueue_script() {
    wp_enqueue_script(
        'blokagent',
        'https://cdn.blokagent.com/blokagent.js',
        array(),
        '1.0.0',
        true
    );
    
    // Add API key
    wp_add_inline_script('blokagent', '
        window.BlokAgentConfig = {
            apiKey: "${apiKey}"
        };
    ');
}
add_action('wp_enqueue_scripts', 'blokagent_enqueue_script');

// Add to header.php or use wp_head hook
function blokagent_header_script() {
    echo '<script>
        window.BlokAgentConfig = { apiKey: "${apiKey}" };
    </script>';
}
add_action('wp_head', 'blokagent_header_script');`
    },
    {
      id: 'shopify',
      name: 'Shopify',
      icon: '🛒',
      description: 'E-commerce platform',
      code: `<!-- Add to your theme.liquid file in the <head> section -->
<script src="https://cdn.blokagent.com/blokagent.js" 
        data-api-key="${apiKey}"></script>

<!-- Or add to your app's JavaScript -->
<script>
  window.BlokAgentConfig = {
    apiKey: '${apiKey}',
    domain: '{{ shop.domain }}'
  };
</script>

<!-- For Shopify apps, add to your app's main JavaScript file -->
const blokagentScript = document.createElement('script');
blokagentScript.src = 'https://cdn.blokagent.com/blokagent.js';
blokagentScript.setAttribute('data-api-key', '${apiKey}');
document.head.appendChild(blokagentScript);`
    }
  ]

  const selectedFrameworkData = frameworks.find(f => f.id === selectedFramework)

  return (
    <div className="min-h-screen py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm font-medium mb-6">
            <span className="w-2 h-2 bg-blue-600 rounded-full mr-2"></span>
            Quick Setup
          </div>
          <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
            Install 
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent"> BlokAgent</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Get up and running in minutes with our simple integration guide. 
            Choose your platform and follow the step-by-step instructions.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Framework Selection */}
          <div className="lg:col-span-1">
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Choose Platform</h2>
              
              <div className="space-y-3">
                {frameworks.map((framework) => (
                  <button
                    key={framework.id}
                    onClick={() => setSelectedFramework(framework.id)}
                    className={`w-full text-left p-4 rounded-2xl border-2 transition-all ${
                      selectedFramework === framework.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{framework.icon}</span>
                      <div>
                        <h3 className="font-semibold text-gray-900">{framework.name}</h3>
                        <p className="text-sm text-gray-600">{framework.description}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {/* Domain Registration - Only show if logged in */}
              {session ? (
                <div className="mt-8 pt-8 border-t border-gray-200">
                  {!registrationSuccess ? (
                    <>
                      <h3 className="font-semibold text-gray-900 mb-3">Register Your Site</h3>
                      <div className="space-y-3">
                        <input
                          type="text"
                          placeholder="Enter your domain (e.g., example.com)"
                          value={domain}
                          onChange={(e) => setDomain(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                        <button
                          onClick={registerSite}
                          disabled={!domain || isRegistering}
                          className="w-full px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                          {isRegistering ? 'Registering...' : 'Register Site'}
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <h3 className="font-semibold text-gray-900 mb-3">✅ Site Registered!</h3>
                      <div className="bg-green-50 rounded-xl p-4 border border-green-200">
                        <p className="text-sm text-green-800 mb-3">
                          <strong>{domain}</strong> is now registered with BlokAgent
                        </p>
                      </div>
                    </>
                  )}

                  {/* API Key Section */}
                  <div className="mt-6">
                    <h3 className="font-semibold text-gray-900 mb-3">Your Unique API Key</h3>
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200">
                      <div className="flex items-center justify-between">
                        <code className="text-sm text-gray-700 break-all font-mono">{apiKey}</code>
                        <button
                          onClick={() => navigator.clipboard.writeText(apiKey)}
                          className="ml-3 p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-100 rounded-lg transition-all"
                          title="Copy API Key"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      🔒 Keep this key secure. You can regenerate it in your dashboard.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="mt-8 pt-8 border-t border-gray-200">
                  <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                    <h3 className="font-semibold text-blue-900 mb-2">Get Your API Key</h3>
                    <p className="text-sm text-blue-700 mb-3">
                      Sign up for a BlokAgent account to get your API key and start protecting your site.
                    </p>
                    <Link
                      href="/signup"
                      className="inline-flex items-center justify-center w-full px-4 py-2 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-all duration-200"
                    >
                      Get Started Free
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Code Example */}
          <div className="lg:col-span-2">
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  {selectedFrameworkData?.name} Integration
                </h2>
                <button
                  onClick={() => navigator.clipboard.writeText(selectedFrameworkData?.code || '')}
                  className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-all"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  Copy Code
                </button>
              </div>

              <div className="bg-gray-900 rounded-2xl p-6 overflow-x-auto">
                <pre className="text-green-400 text-sm">
                  <code>{selectedFrameworkData?.code}</code>
                </pre>
              </div>

              {/* Steps */}
              <div className="mt-8 space-y-4">
                <h3 className="font-semibold text-gray-900">Next Steps:</h3>
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 mt-0.5">
                      1
                    </div>
                    <p className="text-gray-700">Copy the code above and integrate it into your project</p>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 mt-0.5">
                      2
                    </div>
                    <p className="text-gray-700">Deploy your application with the integration</p>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 mt-0.5">
                      3
                    </div>
                    <p className="text-gray-700">Monitor your protection in the dashboard</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Resources */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
            <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Documentation</h3>
            <p className="text-gray-600 mb-4">
              Detailed guides and API reference for advanced integrations.
            </p>
            <Link
              href="#"
              className="text-blue-600 hover:text-blue-700 font-semibold"
            >
              Read Docs →
            </Link>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
            <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Test Protection</h3>
            <p className="text-gray-600 mb-4">
              Verify your integration is working with our testing tool.
            </p>
            <Link
              href="/test"
              className="text-blue-600 hover:text-blue-700 font-semibold"
            >
              Test Now →
            </Link>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
            <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192L5.636 18.364M12 2.25a9.75 9.75 0 109.75 9.75A9.75 9.75 0 0012 2.25z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Dashboard</h3>
            <p className="text-gray-600 mb-4">
              Monitor your protection status and view analytics.
            </p>
            <Link
              href="/dashboard"
              className="text-blue-600 hover:text-blue-700 font-semibold"
            >
              View Dashboard →
            </Link>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-16 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-3xl p-8 border border-blue-100">
          <div className="text-center">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Need Help?</h3>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              Our support team is here to help you get started. 
              Get in touch if you need assistance with your integration.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                Go to Dashboard
              </Link>
              <Link
                href="#"
                className="inline-flex items-center justify-center px-8 py-4 bg-white text-gray-900 font-semibold rounded-xl border-2 border-gray-200 hover:border-gray-300 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                Contact Support
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
