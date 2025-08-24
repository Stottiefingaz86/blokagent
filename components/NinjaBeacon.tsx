'use client'

import { useEffect } from 'react'

interface NinjaBeaconProps {
  siteKey: string
}

export default function NinjaBeacon({ siteKey }: NinjaBeaconProps) {
  useEffect(() => {
    // Only run if we're in a browser environment
    if (typeof window === 'undefined') return

    // Check if we need to run the beacon
    const checkAndRunBeacon = async () => {
      try {
        // Check if current page has challenge header
        const response = await fetch(window.location.href, {
          method: 'HEAD',
          credentials: 'include',
        })

        if (response.headers.get('x-blokagent-challenge') === '1') {
          await runBeacon()
        }
      } catch (error) {
        console.error('Ninja beacon check failed:', error)
      }
    }

    checkAndRunBeacon()
  }, [])

  const runBeacon = async () => {
    try {
      // Collect browser signals
      const signals = collectSignals()
      
      // Create proof payload
      const proof = createProof(signals)
      
      // Send proof to server
      const response = await fetch('/api/blokagent/proof', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(proof),
        credentials: 'include',
      })

      if (response.ok) {
        const result = await response.json()
        if (result.ok) {
          // Proof accepted, reload page to get fresh content
          window.location.reload()
        }
      }
    } catch (error) {
      console.error('Ninja beacon failed:', error)
    }
  }

  const collectSignals = () => {
    const signals: Record<string, any> = {}

    // Basic browser info
    signals.userAgent = navigator.userAgent
    signals.language = navigator.language
    signals.languages = navigator.languages?.join(',')
    signals.platform = navigator.platform
    signals.cookieEnabled = navigator.cookieEnabled
    signals.onLine = navigator.onLine

    // WebDriver detection
    signals.webdriver = (navigator as any).webdriver || false

    // Plugin and MIME type count
    signals.pluginCount = navigator.plugins?.length || 0
    signals.mimeTypeCount = navigator.mimeTypes?.length || 0

    // Screen info
    signals.screenWidth = screen.width
    signals.screenHeight = screen.height
    signals.colorDepth = screen.colorDepth
    signals.pixelDepth = screen.pixelDepth

    // Window info
    signals.windowWidth = window.innerWidth
    signals.windowHeight = window.innerHeight
    signals.devicePixelRatio = window.devicePixelRatio

    // Canvas fingerprint (small hash)
    try {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.textBaseline = 'top'
        ctx.font = '14px Arial'
        ctx.fillText('AI Ninja Beacon', 2, 2)
        const dataURL = canvas.toDataURL()
        signals.canvasHash = dataURL.slice(-16) // Last 16 chars
      }
    } catch (e) {
      signals.canvasHash = 'error'
    }

    // WebGL info
    try {
      const canvas = document.createElement('canvas')
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
      if (gl) {
        const debugInfo = gl.getExtension('WEBGL_debug_renderer_info')
        if (debugInfo) {
          signals.webglVendor = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL)
          signals.webglRenderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
        }
      }
    } catch (e) {
      signals.webglVendor = 'error'
      signals.webglRenderer = 'error'
    }

    // Timing info
    signals.timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
    signals.timestamp = Date.now()

    // Check for UA-CH headers (Client Hints)
    signals.hasUACH = !!(navigator as any).userAgentData

    return signals
  }

  const createProof = (signals: Record<string, any>) => {
    const path = window.location.pathname
    const timestamp = Date.now()
    
    // Create signals hash
    const signalsStr = JSON.stringify(signals)
    const signalsHash = btoa(signalsStr).slice(0, 32) // Base64, first 32 chars
    
    // Create rolling hash
    const data = `${path}:${timestamp}:${signalsHash}`
    const rollingHash = btoa(data).slice(0, 16) // Base64, first 16 chars
    
    return {
      path,
      t: timestamp,
      s: signalsHash,
      h: rollingHash,
    }
  }

  // This component doesn't render anything visible
  return null
}
