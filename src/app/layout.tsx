import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Seven Elements CRM',
  description: 'CRM for Seven Elements Design',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  )
}