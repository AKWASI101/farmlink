import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'FarmLink',
  description: 'Farm-to-Door Ordering & Food Safety Traceability Platform',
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
