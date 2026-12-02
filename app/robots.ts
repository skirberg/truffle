import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/site'
import { generateSitemaps } from './lot/sitemap'

// The views and lot pages are open; the data endpoints, tile files and slide downloads are for people, not search.
export default async function robots(): Promise<MetadataRoute.Robots> {
  const lots = await generateSitemaps()
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/tiles/', '/compare/*/slide'] },
    sitemap: [`${SITE}/sitemap.xml`, ...lots.map(({ id }) => `${SITE}/lot/sitemap/${id}.xml`)],
  }
}
