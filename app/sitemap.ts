import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/site'
import { DEFAULT_PAIR, comparePath } from '@/lib/compare'

// The four views, the brand kit, how it's built and the opening comparison. Lot pages are listed apart
// (app/lot/sitemap.ts): businesses and civic land only, never homes, because a list of home addresses with their
// values is not something Truffle hands to search engines (CLAUDE.md).
export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', '/value', '/rules', '/changing', '/room', '/time', '/brand', '/built', comparePath(DEFAULT_PAIR[0], DEFAULT_PAIR[1])].map((path) => ({ url: `${SITE}${path}` }))
}
