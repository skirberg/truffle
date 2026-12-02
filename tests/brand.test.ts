import { describe, expect, it } from 'vitest'
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { build, hinted, ICON, KIT, markPaths, MIZNER_PLAZA, SERVED } from '../scripts/brand.mjs'
import tokens from '../brand/tokens.json'
import manifest from '@/app/manifest'
import { linkedFiles } from '@/lib/kit'
import { TRACE_LOT } from '@/lib/built'

// The brand can't drift: every icon the site serves, the art behind every share card and every file in the kit
// is what scripts/brand.mjs draws from the mark's construction, the wordmark, the tokens and the tiles today.
// When this fails, run `npm run brand` and commit what it redraws.
const sha = (b: Buffer) => createHash('sha256').update(b).digest('hex')
const drawn = build({ bundle: true })

describe('the brand, drawn from one source', () => {
  it('every committed brand file is what the generator draws now', async () => {
    const { files } = await drawn
    const stale: string[] = []
    for (const [path, data] of files) {
      // kit.json, kit.zip and the kit's README name the commit they were drawn from: the build makes them.
      if (/^public\/brand\/(kit\.json|kit\.zip|README\.txt)$/.test(path)) continue
      const disk = await readFile(path).catch(() => null)
      if (!disk || !disk.equals(data)) stale.push(path)
    }
    expect(stale, 'stale brand files: run npm run brand').toEqual([])
  }, 120_000)

  it('the site serves the very files in the kit, and kit.json has their checksums', async () => {
    const { files, manifest: kit } = await drawn
    const site: Record<string, string> = {
      '/favicon.ico': 'app/favicon.ico',
      '/icon.svg': 'app/icon.svg',
      '/apple-icon.png': 'app/apple-icon.png',
      '/icon-192.png': 'public/icon-192.png',
      '/icon-512.png': 'public/icon-512.png',
      '/icon-maskable-192.png': 'public/icon-maskable-192.png',
      '/icon-maskable-512.png': 'public/icon-maskable-512.png',
      '/icon-maskable.svg': 'public/icon-maskable.svg',
      '/wordmark.svg': 'public/wordmark.svg',
    }
    expect(Object.keys(SERVED).sort()).toEqual(Object.keys(site).sort())
    for (const [url, kitPath] of Object.entries(SERVED)) {
      const served = await readFile(site[url]!)
      const entry = kit!.files.find((f) => f.path === kitPath)
      expect(entry, kitPath).toBeDefined()
      expect(entry!.sha256, `${url} and ${kitPath}`).toBe(sha(served))
    }
    for (const f of kit!.files) expect(sha(files.get(`${KIT}/${f.path}`)!), f.path).toBe(f.sha256)
    expect(kit!.version.sha).toMatch(/^[0-9a-f]{7}$|^unknown$/)
  }, 120_000)

  it('every manifest icon is a drawn file', async () => {
    const { files } = await drawn
    // A manifest icon is served from public/, or from app/ by Next's icon file convention (/icon.svg).
    for (const icon of manifest().icons ?? []) expect(files.has(`public${icon.src}`) || files.has(`app${icon.src}`), icon.src).toBe(true)
  }, 120_000)

  it('the icon kit draws from the construction and the tokens, and its files are current', async () => {
    // brand/mark.svg and the hinted 16 and 32 px drawings are this construction's paths, copied exactly (the gap
    // under the cap included); brand/brand.tokens.json carries the tokens' colors.
    const paths = (svg: string) => [...svg.matchAll(/<path d="([^"]+)"/g)].map((m) => m[1])
    const mark = await readFile('brand/mark.svg', 'utf8')
    const { cap, stem } = markPaths(ICON.cx, ICON.cy, ICON.s)
    expect(paths(mark)).toEqual([stem, cap])
    expect(mark).toMatch(/fill="role:stem".*fill="role:cap"/)
    for (const px of [16, 32]) expect(paths(await readFile(`brand/mark-${px}.svg`, 'utf8')), `${px} px`).toEqual(paths(hinted(px)))
    const kit = JSON.parse(await readFile('brand/brand.tokens.json', 'utf8'))
    expect(kit.color.truffle.$value.hex).toBe(tokens.color.truffle)
    expect(kit.color.paper.$value.hex).toBe(tokens.color.paper)
    expect(kit.color.homes.$value.hex).toBe(tokens.color.use.homes[0])
    // Every kit file and every icon it writes for the site is what the sources draw now.
    expect(() => execFileSync('node', ['scripts/brand-kit.mjs', '--check'], { stdio: 'pipe' })).not.toThrow()
  }, 120_000)

  it('/built and its share card follow the same lot', () => {
    expect(MIZNER_PLAZA).toBe(TRACE_LOT)
  })

  it('/brand links only files the kit has', async () => {
    const { files } = await drawn
    for (const p of linkedFiles()) expect(files.has(`${KIT}/${p}`), p).toBe(true)
  }, 120_000)
})
