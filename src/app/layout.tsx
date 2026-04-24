import type { Metadata } from 'next'
import '@/styles/globals.css'

export const metadata: Metadata = {
  title: 'Fairway for Good — Golf · Charity · Rewards',
  description: 'The UK\'s first subscription platform combining golf performance tracking, monthly prize draws, and direct charity giving.',
  keywords: 'golf, charity, subscription, prize draw, stableford, fundraising',
  openGraph: {
    title: 'Fairway for Good',
    description: 'Play golf. Change lives. Win prizes.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
