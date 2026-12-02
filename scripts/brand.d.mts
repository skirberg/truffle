// Types for scripts/brand.mjs, read by tests/brand.test.ts.
export const KIT: string
export const SERVED: Record<string, string>
export const SHARE_CARDS: string[]
export type KitFile = { path: string; bytes: number; sha256: string; width?: number; height?: number; sizes?: number[] }
export type KitManifest = { name: string; site: string; page: string; version: { sha: string; date: string }; served: Record<string, string>; shareCards: string[]; files: KitFile[] }
export function build(opts?: { bundle?: boolean }): Promise<{ files: Map<string, Buffer>; manifest?: KitManifest }>
export const MIZNER_PLAZA: string
/** The icon's placement of the t: cap center (cx, cy) in a 100 box, at scale s. */
export const ICON: { cx: number; cy: number; s: number }
/** The t's two shapes, the cap's center on (cx, cy) at scale s. */
export function markPaths(cx: number, cy: number, s: number, gap?: number): { cap: string; stem: string }
/** The tab icon drawn for px (16 or 32): the t a quarter larger, hinted to whole pixels. */
export function hinted(px: number): string
