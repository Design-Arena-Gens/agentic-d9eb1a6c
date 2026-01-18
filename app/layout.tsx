import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Free Cold Email Agent',
  description: 'Send cold emails for free using your Gmail account',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
