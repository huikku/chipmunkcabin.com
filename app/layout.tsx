import type { Metadata } from 'next'
import AnalyticsTracker from '@/components/store/AnalyticsTracker'
import './globals.css'

const CF_WEB_ANALYTICS_TOKEN = process.env.NEXT_PUBLIC_CF_WEB_ANALYTICS_TOKEN || ''

export const metadata: Metadata = {
  metadataBase: new URL('https://chipmunk-cabin.com'),
  title: {
    default: 'Chipmunk Cabin — Cozy Vermont Storybook Goods',
    template: '%s | Chipmunk Cabin',
  },
  description:
    'Playful cottagecore mugs, garment-dyed tees, cozy crewnecks, embroidered hats, totes, and woodland stickers inspired by Maple, Nick, and our Vermont porch chipmunks.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    siteName: 'Chipmunk Cabin',
    url: 'https://chipmunk-cabin.com/',
    title: 'Chipmunk Cabin — Cozy Vermont Storybook Goods',
    description:
      'Playful cottagecore mugs, garment-dyed tees, cozy crewnecks, embroidered hats, totes, and woodland stickers inspired by Maple, Nick, and our Vermont porch chipmunks.',
    images: [
      {
        url: '/storybook/cabin-panorama.jpg',
        width: 1344,
        height: 756,
        alt: 'Watercolor storybook illustration of the Vermont Chipmunk Cabin porch with chipmunks scampering along the railing',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Chipmunk Cabin — Cozy Vermont Storybook Goods',
    description:
      'Playful cottagecore mugs, garment-dyed tees, cozy crewnecks, embroidered hats, totes, and woodland stickers inspired by our Vermont porch chipmunks.',
    images: ['/storybook/cabin-panorama.jpg'],
  },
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
      <body>
        <AnalyticsTracker />
        {children}
        {CF_WEB_ANALYTICS_TOKEN ? (
          <script
            defer
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: CF_WEB_ANALYTICS_TOKEN })}
          />
        ) : null}
      </body>
    </html>
  )
}
