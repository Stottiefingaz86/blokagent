'use client'

import Link from 'next/link'
import FaultyTerminal from '@/components/FaultyTerminal'
import ShinyText from '@/components/ShinyText'
import AccountDropdown from '@/components/AccountDropdown'
import { useSession } from 'next-auth/react'

export default function Home() {
  const { data: session } = useSession()

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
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

      {/* Hero Section with FaultyTerminal Background */}
      <section className="relative py-20 lg:py-32 overflow-hidden">
        {/* FaultyTerminal Background - Only in Hero */}
        <div className="absolute inset-0">
          <FaultyTerminal
            scale={1.5}
            gridMul={[2, 1]}
            digitSize={1.2}
            timeScale={1}
            pause={false}
            scanlineIntensity={0.3}
            glitchAmount={1}
            flickerAmount={1}
            noiseAmp={1}
            chromaticAberration={0}
            dither={0}
            curvature={0}
            tint="#ffffff"
            mouseReact={true}
            mouseStrength={0.5}
            pageLoadAnimation={false}
            brightness={0.15}
          />
        </div>
        
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full text-xs mb-8">
            <div className="w-1.5 h-1.5 bg-green-400 rounded-full mr-2"></div>
            <span className="text-green-400 font-medium">System Active</span>
          </div>
          
          <h1 className="text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight font-mono">
            BlokAgent<span className="text-blue-400">.</span>
          </h1>
          
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto leading-relaxed">
            <ShinyText text="Protect your content from AI agents, headless browsers, and HTTP scrapers with intelligent detection." speed={8} />
          </p>
          
          <p className="text-base text-gray-400 mb-12 max-w-xl mx-auto">
            Invisible to real users, deadly to bots. 99.9% detection rate with sub-50ms response times.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link 
              href="/test"
              className="inline-flex items-center justify-center px-6 py-3 bg-white text-black text-sm font-medium rounded-lg hover:bg-gray-100 transition-colors"
            >
              Test Your Site
              <svg className="ml-2 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6"></path>
              </svg>
            </Link>
            
            <Link 
              href="/pricing"
              className="inline-flex items-center justify-center px-6 py-3 border border-gray-600 text-white text-sm font-medium rounded-lg hover:border-gray-500 transition-colors"
            >
              View Pricing
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 border-t border-gray-800 bg-black">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-1">99.9%</div>
              <div className="text-sm text-gray-400">Detection Rate</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-1">50ms</div>
              <div className="text-sm text-gray-400">Response Time</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-1">24/7</div>
              <div className="text-sm text-gray-400">Protection</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-black">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-4">
              Security-first protection for any platform
            </h2>
            <p className="text-lg text-gray-300 max-w-2xl mx-auto">
              Our intelligent system adapts to new threats in real-time, providing comprehensive protection without impacting user experience.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="group">
              <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center mb-4 border border-blue-500/20">
                <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Real-time Detection</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Instant identification of AI crawlers, headless browsers, and malicious bots with sub-50ms response times.
              </p>
            </div>
            
            <div className="group">
              <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center mb-4 border border-green-500/20">
                <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Invisible Protection</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Zero impact on real users while maintaining maximum security. Seamless integration with your existing site.
              </p>
            </div>
            
            <div className="group">
              <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center mb-4 border border-purple-500/20">
                <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Analytics Dashboard</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Comprehensive insights into threats and protection effectiveness with real-time monitoring and alerts.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Code Example Section */}
      <section className="py-24 border-t border-gray-800 bg-black">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-white mb-4">
                Simple integration
              </h2>
              <p className="text-lg text-gray-300 mb-6">
                Add BlokAgent protection to your site with just a few lines of code. Works with any framework or platform.
              </p>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span className="text-sm text-gray-400">Zero configuration</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span className="text-sm text-gray-400">Instant protection</span>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              </div>
              <pre className="text-sm text-gray-300">
                <code>
                  <span className="text-blue-400">npm</span> install blokagent<br/>
                  <br/>
                  <span className="text-gray-500">// Add to your app</span><br/>
                  <span className="text-purple-400">import</span> <span className="text-green-400">{'{'}</span> BlokAgent <span className="text-green-400">{'}'}</span> <span className="text-purple-400">from</span> <span className="text-yellow-400">'blokagent'</span><br/>
                  <br/>
                  <span className="text-purple-400">const</span> agent = <span className="text-purple-400">new</span> BlokAgent<span className="text-green-400">()</span><br/>
                  agent<span className="text-green-400">.</span>protect<span className="text-green-400">()</span>
                </code>
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Trusted By Section */}
      <section className="py-16 border-t border-gray-800 bg-black">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="text-lg font-semibold text-gray-400 mb-8">Trusted by 500+ websites worldwide</h3>
          <div className="flex justify-center items-center space-x-12 opacity-60">
            <div className="w-24 h-8 bg-gray-700 rounded"></div>
            <div className="w-24 h-8 bg-gray-700 rounded"></div>
            <div className="w-24 h-8 bg-gray-700 rounded"></div>
            <div className="w-24 h-8 bg-gray-700 rounded"></div>
            <div className="w-24 h-8 bg-gray-700 rounded"></div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 border-t border-gray-800 bg-black">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to protect your business?</h2>
          <p className="text-lg text-gray-300 mb-8 max-w-2xl mx-auto">
            Join thousands of websites already protected by BlokAgent. No credit card required.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link 
              href="/signup"
              className="inline-flex items-center justify-center px-6 py-3 bg-white text-black text-sm font-medium rounded-lg hover:bg-gray-100 transition-colors"
            >
              Start Free Trial
            </Link>
            <Link 
              href="/docs"
              className="inline-flex items-center justify-center px-6 py-3 border border-gray-600 text-white text-sm font-medium rounded-lg hover:border-gray-500 transition-colors"
            >
              View Documentation
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
