import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/checkout/', '/printfiles/', '/dashboard/'],
    },
    sitemap: 'https://chipmunk-cabin.com/sitemap.xml',
  }
}
