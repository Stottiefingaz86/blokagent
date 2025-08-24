'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import AccountDropdown from '@/components/AccountDropdown'
import { generateApiKey } from '@/lib/utils'

export default function DocsPage() {
  const { data: session } = useSession()
  const [selectedFramework, setSelectedFramework] = useState('nextjs')
  const [apiKey, setApiKey] = useState('')
  const [domain, setDomain] = useState('')
  const [isRegistering, setIsRegistering] = useState(false)
  const [registrationSuccess, setRegistrationSuccess] = useState(false)

  // Generate a unique API key on component mount (only for logged-in users)
  useEffect(() => {
    if (session) {
      setApiKey(generateApiKey())
    }
  }, [session])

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
  response.headers.set('x-blokagent-api-key', '${session ? apiKey : 'YOUR_API_KEY_HERE'}')
  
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
    script.setAttribute('data-api-key', '${session ? apiKey : 'YOUR_API_KEY_HERE'}')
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
          data-api-key="${session ? apiKey : 'YOUR_API_KEY_HERE'}"></script>
</head>
<body>
  <h1>Your Website</h1>
</body>
</html>`
    },
    {
      id: 'wordpress',
      name: 'WordPress',
      icon: '📝',
      description: 'Content management system',
      code: `// Add to your theme's functions.php
function add_blokagent_protection() {
    wp_enqueue_script('blokagent', 'https://cdn.blokagent.com/blokagent.js', array(), null, true);
    wp_add_inline_script('blokagent', 'window.BLOKAGENT_API_KEY = "${session ? apiKey : 'YOUR_API_KEY_HERE'}";');
}
add_action('wp_enqueue_scripts', 'add_blokagent_protection');`
    },
    {
      id: 'shopify',
      name: 'Shopify',
      icon: '🛒',
      description: 'E-commerce platform',
      code: `<!-- Add to your theme.liquid file -->
<script src="https://cdn.blokagent.com/blokagent.js" 
        data-api-key="${session ? apiKey : 'YOUR_API_KEY_HERE'}"></script>

<!-- Or add to your app's JavaScript -->
window.BLOKAGENT_API_KEY = "${session ? apiKey : 'YOUR_API_KEY_HERE'}";`
    }
  ]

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
                <Link href="/docs" className="text-blue-400 font-medium text-sm">Docs</Link>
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
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Page Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-4 py-2 bg-blue-500/10 text-blue-400 rounded-full text-sm font-medium mb-6 border border-blue-500/20">
            <span className="w-2 h-2 bg-blue-400 rounded-full mr-2 animate-heartbeat"></span>
            Installation Guide
          </div>
          <h1 className="text-5xl lg:text-6xl font-bold text-white mb-6">
            Get Started with 
            <span className="text-blue-400"> BlokAgent</span>
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Protect your website from AI scrapers and bots in minutes. Choose your framework and follow the simple setup instructions.
          </p>
        </div>

        {/* Domain Registration */}
        <div className="bg-gray-900/50 backdrop-blur-sm rounded-3xl shadow-2xl p-8 mb-12 border border-gray-700">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-4">Step 1: Add Code to Your Site</h2>
            <p className="text-gray-300 mb-6">
              Simply add the code below to your website. BlokAgent will automatically detect and register your domain when the code runs for the first time. No manual registration needed!
            </p>
            {session ? (
              <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 mb-4">
                <p className="text-blue-400 text-sm">
                  ✅ You're logged in! Your API key will be automatically generated when you add the code to your site.
                </p>
              </div>
            ) : (
              <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 mb-4">
                <p className="text-yellow-400 text-sm">
                  💡 <Link href="/signup" className="underline hover:text-yellow-300">Sign up</Link> or <Link href="/login" className="underline hover:text-yellow-300">log in</Link> to get your API key and access the dashboard.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Framework Selection */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-white mb-6">Step 2: Choose Your Framework</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {frameworks.map((framework) => (
              <button
                key={framework.id}
                onClick={() => setSelectedFramework(framework.id)}
                className={`p-4 rounded-xl border transition-all ${
                  selectedFramework === framework.id
                    ? 'border-blue-500 bg-blue-500/10'
                    : 'border-gray-700 bg-gray-900/50 hover:border-gray-600'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{framework.icon}</span>
                  <div className="text-left">
                    <h3 className="font-semibold text-white">{framework.name}</h3>
                    <p className="text-sm text-gray-400">{framework.description}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Code Example */}
        <div className="bg-gray-900/50 backdrop-blur-sm rounded-3xl shadow-2xl p-8 mb-12 border border-gray-700">
          <div className="mb-6">
            <h3 className="text-xl font-bold text-white mb-2">
              {frameworks.find(f => f.id === selectedFramework)?.name} Integration
            </h3>
            <p className="text-gray-300">
              Copy and paste this code into your project to enable BlokAgent protection.
            </p>
          </div>
          
          <div className="relative">
            <div className="absolute top-4 right-4">
              <button
                onClick={() => navigator.clipboard.writeText(frameworks.find(f => f.id === selectedFramework)?.code || '')}
                className="px-3 py-1 bg-gray-800 text-gray-300 text-sm rounded hover:bg-gray-700 transition-colors"
              >
                Copy
              </button>
            </div>
            <pre className="bg-gray-800 rounded-xl p-6 text-sm text-gray-300 overflow-x-auto">
              <code>{frameworks.find(f => f.id === selectedFramework)?.code}</code>
            </pre>
          </div>
        </div>

        {/* API Key Display - Only for logged-in users */}
        {session && (
          <div className="bg-gray-900/50 backdrop-blur-sm rounded-3xl shadow-2xl p-8 mb-12 border border-gray-700">
            <h3 className="text-xl font-bold text-white mb-4">Your API Key</h3>
            <p className="text-gray-300 mb-4">
              Use this API key in your integration code above:
            </p>
            <div className="bg-gray-800 rounded-xl p-4 border border-gray-600">
              <code className="text-green-400 font-mono break-all">{apiKey}</code>
            </div>
          </div>
        )}

        {/* Next Steps */}
        <div className="bg-blue-500/10 rounded-3xl p-8 border border-blue-500/20">
          <h3 className="text-2xl font-bold text-white mb-4">Next Steps</h3>
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
              <p className="text-gray-300">Add the code to your website</p>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
              <p className="text-gray-300">Deploy your changes to production</p>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
              <p className="text-gray-300">Test your integration using our <Link href="/test" className="text-blue-400 hover:underline">bot detection test</Link></p>
            </div>
            {session ? (
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
                <p className="text-gray-300">Monitor your protection metrics in the <Link href="/dashboard" className="text-blue-400 hover:underline">dashboard</Link></p>
              </div>
            ) : (
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
                <p className="text-gray-300"><Link href="/signup" className="text-blue-400 hover:underline">Sign up</Link> to access your dashboard and monitor protection metrics</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
