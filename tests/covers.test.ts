import { describe, expect, it } from 'vitest'
import { coversOf } from '@/lib/covers'
import type { Pull } from '@/lib/types'

const pull = (key: string): Pull => ({ key, name: key, url: '', pulled: '2026-11-24', rows: 1 })

describe('where lots replace the country tracts', () => {
  it('reads what the pull says it covers', () => {
    expect(coversOf([pull('parcels_florida')], '12011,12086,12099')).toEqual(['12011', '12086', '12099'])
  })
  it('without that, a Florida-only pull keeps Washington tracts', () => {
    expect(coversOf([pull('parcels'), pull('parcels_florida')])).toEqual(['12'])
  })
  it('a Washington-only pull keeps Florida outside Palm Beach County', () => {
    expect(coversOf([pull('parcels'), pull('parcels_washington')])).toEqual(['12099', '53'])
  })
  it('the Boca lots stand in Palm Beach County', () => {
    expect(coversOf([pull('parcels')])).toEqual(['12099'])
  })
})
