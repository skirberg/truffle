import type { SearchHit } from './types'

// The finder's rules, shared by the route (lib/finder.ts) and the tests: which bucket a query reads (the same rule
// pipeline/truffle/finder.py files rows by) and whether a row answers it.

const DIRS = new Set(['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'])
const words = (t: string): string[] => t.toLowerCase().match(/[a-z0-9]+/g) ?? []

export type Index = { v: 1; numbers: number; b: Record<string, [number, number]> }
/** A lot by its address: [id, address, place, lon, lat]; a named lot: [id, label, place, lon, lat, 'n']; a street at its
 * middle lot: [id, label, place, lon, lat, 's', how many lots are on it, their land value]. */
export type Row = [string, string, string, number, number, ('s' | 'n')?, number?, number?]

/** The bucket a query reads, as finder.py files it. */
export function bucketOf(q: string, numbers: number): string | null {
  const m = /^(\d+)[a-z]?(\s|$)/.exec(q.trim().toLowerCase())
  if (m) return `a${Number(m[1]) % numbers}`
  const ws = words(q)
  const first = ws.find((w) => !DIRS.has(w)) ?? ws[0]
  return first ? `w${first.slice(0, 2)}` : null
}

/** Whether a row answers the query: every word typed is in its label or place, and a typed house number is the
 * lot's own, not just a number inside it ("12" doesn't find "1200 Brickell Ave"). */
export function matches(q: string, row: Row): boolean {
  const typed = words(q)
  if (!typed.length) return false
  const hay = words(`${row[1]} ${row[2]}`)
  const lead = /^\d+$/.test(typed[0]!) && !row[5] ? typed[0] : null
  if (lead && hay[0] !== lead) return false
  const rest = lead ? typed.slice(1) : typed
  // the last word may be half typed: it only has to start a word
  return rest.every((w, i) => (i === rest.length - 1 ? hay.some((h) => h.startsWith(w)) : hay.includes(w)))
}

/** The hits a bucket's rows give a query: the rows that answer it, what was typed from the start of the label first (a
 * leading direction doesn't count: "las olas" starts "E Las Olas Blvd"), then what has every typed word in its own
 * label, then streets (the most land value first), then named lots, then single lots, one per label and place. */
export function pick(q: string, rows: Row[], limit = 6): SearchHit[] {
  const term = q.trim().toLowerCase().replace(/\s+/g, ' ')
  const starts = (r: Row) => {
    const label = r[1].toLowerCase()
    return label.startsWith(term) || label.replace(/^(n|s|e|w|ne|nw|se|sw)\s+/, '').startsWith(term) ? 0 : 1
  }
  // every typed word in the label itself, not only in the town ("100 n tampa" is Tampa St before Tampa's other 100s)
  const typed = words(q)
  const own = (r: Row) => {
    const label = words(r[1])
    return typed.every((w, i) => (i === typed.length - 1 ? label.some((h) => h.startsWith(w)) : label.includes(w))) ? 0 : 1
  }
  const kind = (r: Row) => (r[5] === 's' ? 0 : r[5] === 'n' ? 1 : 2)
  const hits = rows.filter((r) => matches(q, r))
  // among streets, the one with the most land value on it first (Lincoln Rd in Miami Beach before a longer one with
  // less on it), then the one with the most lots
  hits.sort(
    (a, b) =>
      starts(a) - starts(b) || own(a) - own(b) || kind(a) - kind(b) || (b[7] ?? 0) - (a[7] ?? 0) || (b[6] ?? 0) - (a[6] ?? 0) || a[1].length - b[1].length || a[1].localeCompare(b[1]),
  )
  const seen = new Set<string>()
  const out: SearchHit[] = []
  for (const r of hits) {
    const k = `${r[1]}|${r[2]}`
    if (seen.has(k)) continue
    seen.add(k)
    out.push(
      r[5] === 's'
        ? { kind: 'street', id: `${r[0]}-street`, label: r[1], place: r[2], lon: r[3], lat: r[4] }
        : { kind: 'lot', id: r[0], label: r[1], place: r[2], lon: r[3], lat: r[4] },
    )
    if (out.length >= limit) break
  }
  return out
}
