import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque, Geist } from 'next/font/google'
import 'katex/dist/katex.min.css'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const bricolage = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-bricolage' })

const DESCRIPTION =
  'Practice arithmetic, algebra, geometry, trigonometry, pre-calculus and calculus with instant feedback, hints and step-by-step solutions.'

export const metadata: Metadata = {
  title: 'Radian — Math Practice from Arithmetic to Calculus',
  description: DESCRIPTION,
  generator: 'v0.app',
  openGraph: {
    title: 'Radian — Math Practice from Arithmetic to Calculus',
    description: DESCRIPTION,
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#f6f7fa',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${geist.variable} ${bricolage.variable} bg-background`}>
      <body className="antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
