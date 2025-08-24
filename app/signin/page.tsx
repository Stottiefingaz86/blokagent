'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function SigninRedirect() {
  const router = useRouter()

  useEffect(() => {
    // Redirect to the login page
    router.replace('/login')
  }, [router])

  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-300">Redirecting to login...</p>
      </div>
    </div>
  )
}
