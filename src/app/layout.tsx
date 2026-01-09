import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Branded Graph Creator',
  description: 'Create branded, slide-ready infographics',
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
