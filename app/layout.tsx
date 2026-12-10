import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Chipmunk Cabin — Cozy Vermont Storybook Goods',
  description:
    'Playful cottagecore mugs, soft tees, cozy crewnecks, totes, and woodland stickers inspired by Maple, Nick, and our Vermont porch chipmunks.',
  icons: {
    icon: '/brand/badge.png',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      style={
        {
          '--font-display': "'Fredoka', system-ui, sans-serif",
          '--font-sans': "'Nunito', system-ui, sans-serif",
          '--font-hand': "'Caveat', cursive",
        } as React.CSSProperties
      }
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Fredoka:wght@500;600;700&family=Nunito:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
