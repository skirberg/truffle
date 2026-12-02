import 'server-only'
import { gunzipSync } from 'node:zlib'
import { cacheLife, cacheTag } from 'next/cache'
import type { SearchHit } from './types'
import { bucketOf, pick, type Index, type Row } from './finder-rules'

// Address search for the lots outside the database (pipeline/truffle/finder.py says how the files are laid out).
// finder.json says where each bucket sits in finder.bin; a query reads one bucket with a range request, so a
// search anywhere in the state costs one small read, cached until the next pull. The bucket rule matches the
// pipeline's: a leading house number n reads a<n % numbers>, anything else reads w<first two letters of the first
// word that isn't a direction>.

async function index(url: string): Promise<Index | null> {
  'use cache'
  cacheTag('pull')
  cacheLife('max')
  const r = await fetch(url).catch(() => null)
  return r?.ok ? ((await r.json()) as Index) : null
}

// One bucket is 40 KB to 300 KB compressed: what's cached is each query's few hits, not the rows.
async function bucket(url: string, key: string): Promise<Row[]> {
  const idx = await index(url)
  const at = idx?.b[key]
  if (!at) return []
  const [off, len] = at
  const r = await fetch(url.replace(/\.json$/, '.bin'), { headers: { range: `bytes=${off}-${off + len - 1}` } }).catch(() => null)
  if (!r || (r.status !== 206 && r.status !== 200)) return []
  let buf = Buffer.from(await r.arrayBuffer())
  if (r.status === 200) buf = buf.subarray(off, off + len) // a server that ignores ranges sends the whole file
  return gunzipSync(buf)
    .toString('utf8')
    .split('\n')
    .filter(Boolean)
    .map((l) => JSON.parse(l) as Row)
}

/** Up to `limit` lots, streets and named places outside the database that answer the query. */
export async function find(url: string, q: string, limit = 6): Promise<SearchHit[]> {
  'use cache'
  cacheTag('pull')
  cacheLife('max')
  const idx = await index(url)
  if (!idx) return []
  const key = bucketOf(q, idx.numbers)
  if (!key) return []
  return pick(q, await bucket(url, key), limit)
}
