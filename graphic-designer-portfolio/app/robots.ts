import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/about', '/projects', '/services', '/contact'],
        disallow: ['/admin', '/admin/*', '/api/*', '/auth/*'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
