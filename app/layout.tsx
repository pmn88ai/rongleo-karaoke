import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Kho Nhạc Karaoke',
  description: 'Kho bài hát cá nhân của tao',
  manifest: '/manifest.json',
  viewport: { width: 'device-width', initialScale: 1, maximumScale: 1 },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" data-theme="dark">
      <body>{children}</body>
    </html>
  )
}
