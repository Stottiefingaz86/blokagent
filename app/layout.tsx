import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Providers from '@/components/Providers'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'BlokAgent - AI Scraper Protection',
  description: 'Protect your content from AI agents, headless browsers, and HTTP scrapers with intelligent detection.',
  authors: [{ name: 'BlokAgent Team' }],
  keywords: ['AI protection', 'bot detection', 'scraper blocking', 'cybersecurity'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
