import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api/'],
      },
    ],
    sitemap: 'https://thambapanni-nanaka.netlify.app/sitemap.xml',
    host: 'https://thambapanni-nanaka.netlify.app',
  }
}
