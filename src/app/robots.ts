import type { MetadataRoute } from 'next'

const site = process.env.NEXT_PUBLIC_SERVER_URL || 'https://samvada.si'
export default function robots(): MetadataRoute.Robots {
  const disallowed = ['/admin', '/cms-api', '/api/', '/story/frames/', '/story/*.mp4', '/_next/image', '/record', '/search', '/poc']
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: disallowed },
      { userAgent: ['GPTBot', 'CCBot', 'Bytespider', 'ClaudeBot', 'Amazonbot', 'anthropic-ai', 'FacebookBot'], disallow: '/' },
    ],
    sitemap: `${site}/sitemap.xml`,
    host: site,
  }
}
