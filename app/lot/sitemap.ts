import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/site'
import { getListedLotIds } from '@/lib/store'

// Lot pages a search can land on: businesses and civic land only (getListedLotIds says why never homes), so a
// search for a shop, a school or a park finds its tile. Served as /lot/sitemap/<n>.xml, up to 45,000 lots each.
const PER = 45_000

export async function generateSitemaps() {
  const n = Math.max(1, Math.ceil((await getListedLotIds()).length / PER))
  return Array.from({ length: n }, (_, id) => ({ id }))
}

export default async function sitemap(props: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
  const id = Number(await props.id)
  return (await getListedLotIds()).slice(id * PER, (id + 1) * PER).map((lot) => ({ url: `${SITE}/lot/${lot}` }))
}
