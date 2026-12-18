import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import './globals.css'

const inter = localFont({ src: './fonts/GeistVF.woff', display: 'swap' })

export const viewport: Viewport = {
  themeColor: '#58CC02',
  width: 'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  title: 'SST — SHIA SIBAQ Training App',
  description: 'SHIA SIBAQ Training App — Champion-level AI training and campus assessment hub',
  applicationName: 'SST',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'SST',
  },
  formatDetection: {
    telephone: false,
  },
  other: {
    'mobile-web-app-capable': 'yes',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className} style={{ background: '#F7F7F7' }}>
        {children}
      </body>
    </html>
  )
}
