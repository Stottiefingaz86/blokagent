'use client'

import { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'

export default function ChallengePage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [challengeType, setChallengeType] = useState<'captcha' | 'javascript'>('javascript')
  const [challengeCompleted, setChallengeCompleted] = useState(false)
  
  const token = searchParams.get('token')

  useEffect(() => {
    if (!token) {
      router.push('/')
      return
    }

    // Start with JavaScript challenge
    startJavaScriptChallenge()
  }, [token])

  const startJavaScriptChallenge = () => {
    setChallengeType('javascript')
    
    // Simulate JavaScript challenge completion
    setTimeout(() => {
      setChallengeCompleted(true)
    }, 2000)
  }

  const startCaptchaChallenge = () => {
    setChallengeType('captcha')
    // In a real implementation, this would load a CAPTCHA service
  }

  const handleChallengeComplete = async () => {
    if (!token) return

    setIsLoading(true)
    setError('')

    try {
      const response = await fetch('/api/challenge/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token,
          challengeType,
          completed: true
        })
      })

      const result = await response.json()

      if (response.ok) {
        // Redirect back to original page with access token
        const originalUrl = result.originalUrl || '/'
        router.push(originalUrl)
      } else {
        setError(result.error || 'Challenge verification failed')
      }
    } catch (err) {
      setError('Failed to verify challenge')
    } finally {
      setIsLoading(false)
    }
  }

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Invalid Challenge</h1>
          <p className="text-gray-600">No challenge token provided.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Security Check</h1>
          <p className="text-gray-600">
            Please complete this challenge to verify you're human
          </p>
        </div>

        {challengeType === 'javascript' && (
          <div className="space-y-6">
            <div className="bg-blue-50 rounded-xl p-6">
              <h3 className="font-semibold text-blue-900 mb-2">JavaScript Challenge</h3>
              <p className="text-blue-700 text-sm mb-4">
                We're running a quick JavaScript verification to ensure you're using a real browser.
              </p>
              
              {!challengeCompleted ? (
                <div className="flex items-center justify-center py-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <span className="ml-3 text-blue-700">Verifying browser...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center py-4">
                  <svg className="w-6 h-6 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-green-700">Browser verified successfully!</span>
                </div>
              )}
            </div>

            {challengeCompleted && (
              <button
                onClick={handleChallengeComplete}
                disabled={isLoading}
                className="w-full bg-blue-600 text-white font-semibold py-3 px-6 rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                {isLoading ? 'Verifying...' : 'Continue'}
              </button>
            )}
          </div>
        )}

        {challengeType === 'captcha' && (
          <div className="space-y-6">
            <div className="bg-yellow-50 rounded-xl p-6">
              <h3 className="font-semibold text-yellow-900 mb-2">CAPTCHA Challenge</h3>
              <p className="text-yellow-700 text-sm mb-4">
                Please complete the CAPTCHA to prove you're human.
              </p>
              
              <div className="bg-white border-2 border-yellow-200 rounded-lg p-4 text-center">
                <p className="text-gray-500 text-sm">CAPTCHA would be loaded here</p>
                <p className="text-xs text-gray-400 mt-2">(Demo mode - click Continue)</p>
              </div>
            </div>

            <button
              onClick={handleChallengeComplete}
              disabled={isLoading}
              className="w-full bg-yellow-600 text-white font-semibold py-3 px-6 rounded-xl hover:bg-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              {isLoading ? 'Verifying...' : 'Continue'}
            </button>
          </div>
        )}

        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-xl p-4">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500">
            This challenge helps protect against automated bots and scrapers.
          </p>
        </div>
      </div>
    </div>
  )
}
