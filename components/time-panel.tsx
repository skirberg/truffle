'use client'

import { Slider } from '@base-ui/react/slider'
import { ToggleGroup } from '@base-ui/react/toggle-group'
import { Toggle } from '@base-ui/react/toggle'
import { count, money } from '@/lib/numbers'
import { color, useLegend, useSides } from '@/lib/tokens'
import type { Lot, Summary } from '@/lib/types'
import { FIRST_YEAR, GAUGE, LAST_YEAR, NOW, SCENARIOS, feet, riseFt, standing, underwater, yearUnder, type Scenario } from '@/lib/time'
import { Tile } from './pictures'
import { isStateLot } from '@/lib/state-lots'

export type TimeState = {
  year: number
  scenario: Scenario
  playing: boolean
  setYear: (y: number) => void
  setScenario: (s: Scenario) => void
  togglePlay: () => void
}

const NOW_AT = `${((NOW - FIRST_YEAR) / (LAST_YEAR - FIRST_YEAR)) * 100}%`
const scenarioLabel = (s: Scenario) => SCENARIOS.find((x) => x.key === s)!.label.toLowerCase()

/** The slider, the play button and NOAA's paths: shared by the overview and a picked lot. */
export function TimeControls({ t }: { t: TimeState }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={t.togglePlay}
          aria-label={t.playing ? 'Pause' : 'Play the years'}
          aria-pressed={t.playing}
          className="flex size-12 flex-none items-center justify-center rounded-pill bg-truffle text-paper transition-transform duration-(--motion-tap) ease-out active:scale-[0.97]"
          data-testid="time-play"
        >
          {t.playing ? (
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><rect x="3" y="2" width="3.5" height="12" rx="1" fill="currentColor" /><rect x="9.5" y="2" width="3.5" height="12" rx="1" fill="currentColor" /></svg>
          ) : (
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 2.2v11.6c0 .6.7 1 1.2.7l9-5.8a.8.8 0 0 0 0-1.4l-9-5.8c-.5-.3-1.2.1-1.2.7Z" fill="currentColor" /></svg>
          )}
        </button>
        <Slider.Root
          value={t.year}
          min={FIRST_YEAR}
          max={LAST_YEAR}
          step={1}
          largeStep={10}
          thumbAlignment="edge"
          onValueChange={(v) => t.setYear(Array.isArray(v) ? (v[0] as number) : (v as number))}
          className="min-w-0 flex-1"
          aria-label="Year"
        >
          <Slider.Control className="relative flex h-12 w-full touch-none items-center">
            <Slider.Track className="relative h-2 w-full rounded-pill bg-line">
              <Slider.Indicator className="rounded-pill bg-truffle" />
              {/* Now: the record ends here and NOAA's paths begin. */}
              <i aria-hidden="true" className="absolute top-1/2 h-4 w-1 -translate-x-1/2 -translate-y-1/2 rounded-pill bg-soft" style={{ left: NOW_AT }} />
              <Slider.Thumb aria-label="Year" getAriaValueText={(_f, v) => String(v)} className="size-7 rounded-full border-2 border-truffle bg-card shadow-pill outline-none focus-visible:ring-2 focus-visible:ring-truffle focus-visible:ring-offset-2" data-testid="time-thumb" />
            </Slider.Track>
          </Slider.Control>
        </Slider.Root>
      </div>
      <div className="relative ml-15 h-4 text-ui-label font-semibold text-soft" aria-hidden="true">
        <span className="absolute left-0">{FIRST_YEAR}</span>
        <span className="absolute -translate-x-1/2" style={{ left: NOW_AT }}>Now</span>
        <span className="absolute right-0">{LAST_YEAR}</span>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="text-ui-small font-semibold text-soft" id="time-path">NOAA path</span>
        <ToggleGroup
          value={[t.scenario]}
          onValueChange={(v) => v[0] && t.setScenario(v[0] as Scenario)}
          aria-labelledby="time-path"
          className="flex h-10 items-center gap-1 rounded-pill bg-paper p-1"
        >
          {SCENARIOS.map((s) => (
            <Toggle
              key={s.key}
              value={s.key}
              className="relative h-8 rounded-pill px-3 text-ui-small font-bold text-soft after:absolute after:-inset-y-1 after:inset-x-0 after:content-[''] data-pressed:bg-truffle data-pressed:text-paper"
            >
              {s.label}
            </Toggle>
          ))}
        </ToggleGroup>
      </div>
    </div>
  )
}

/** The key: buildings in their use colors, the flat ground, and water. */
function TimeKey() {
  const water = [color.water, color.water, color.water] as const
  return (
    <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-2 p-0">
      {useLegend.filter((u) => u.key !== 'vacant').map((it) => (
        <li key={it.key} className="flex items-center gap-2 text-ui-small font-semibold">
          <svg viewBox="0 0 28 28" width="20" height="20" aria-hidden="true"><Tile cx={14} base={26} s={13} h={8} faces={useSides[it.key]} /></svg>
          {it.label}
        </li>
      ))}
      <li className="flex items-center gap-2 text-ui-small font-semibold text-soft">
        <svg viewBox="0 0 28 28" width="20" height="20" aria-hidden="true"><Tile cx={14} base={26} s={13} h={1.5} faces={useSides.vacant} /></svg>
        Not built yet, or no building
      </li>
      <li className="flex items-center gap-2 text-ui-small font-semibold text-soft">
        <svg viewBox="0 0 28 28" width="20" height="20" aria-hidden="true"><Tile cx={14} base={26} s={13} h={1.5} faces={water} /></svg>
        Under water at high tide
      </li>
    </ul>
  )
}

/** What the year on the slider says, in plain sentences. */
export function yearLine(summary: Summary, year: number, scenario: Scenario): string {
  const where = summary.coverage === 'county' ? 'in Palm Beach County' : 'in Downtown Boca Raton and West Boca'
  const { up, all } = standing(summary.time, year)
  if (year < NOW) return `${count(up)} of today’s ${count(all)} buildings ${where} standing.`
  const w = underwater(summary.time, year, scenario)
  const sea = year === NOW ? `Today the sea is ${feet(w.rise)} above its 2000 level.` : `By ${year} on NOAA’s ${scenarioLabel(scenario)} path, the sea is ${feet(w.rise)} above its 2000 level.`
  const lots = w.lots === 0 ? `No lot ${where} is under water at high tide.` : `${count(w.lots)} ${w.lots === 1 ? 'lot' : 'lots'} ${where} ${w.lots === 1 ? 'is' : 'are'} under water at high tide, ${money(w.land)} of land.`
  return `${sea} ${lots}`
}

export function TimeOverview({ summary, t, source }: { summary: Summary; t: TimeState; source: React.ReactNode }) {
  return (
    <>
      <p className="text-number font-extrabold leading-none tracking-number tabular-nums max-[759px]:text-number-phone" data-testid="time-year">
        {t.year}
        <span className="text-ui-headline font-semibold tracking-normal text-soft">{t.year < NOW ? ' on the record' : t.year === NOW ? ' now' : ' on NOAA’s path'}</span>
      </p>
      <p className="text-ui-body font-medium" aria-live="polite" data-testid="time-line">
        {yearLine(summary, t.year, t.scenario)}
      </p>
      <TimeControls t={t} />
      <TimeKey />
      <p className="text-ui-small font-medium text-soft">
        Buildings stand from the year the state’s roll says they went up; a building torn down isn’t on it. The sea is NOAA’s: its {GAUGE.name} scenarios and its high tide maps, which it calls screening level.
      </p>
      {source}
    </>
  )
}

/** A picked lot in Time: the year it went up, and when each of NOAA's paths puts half of it under water. */
export function TimeLot({ lot, t }: { lot: Lot; t: TimeState }) {
  const sea = lot.sea ?? null
  const paths = SCENARIOS.map((s) => ({ s, y: sea === null ? null : yearUnder(sea, s.key) }))
  const title = lot.built ? `Built ${lot.built}` : 'No building year on record'
  let line: string
  const deepest = yearUnder(10, 'high')
  if (sea === null && isStateLot(lot.id)) line = 'No sea level reading for this lot yet.'
  else if (sea === null) line = `Half of it stays above high tide through 10 ft of rise, NOAA’s deepest map: past 2150 on the low and intermediate paths, and to ${deepest ?? 2150} on the high one.`
  else if (sea === 0) line = 'Under water at high tide today, by NOAA’s maps.'
  else line = `Half of it goes under water at high tide once the sea is ${feet(sea)} above 2000.`
  return (
    <div className="flex flex-col gap-3" data-testid="time-lot">
      <p className="text-title font-extrabold leading-[1.02] tracking-title text-balance max-[759px]:text-title-phone">{title}</p>
      <p className="text-ui-body font-medium">{line}</p>
      {sea !== null && sea > 0 && (
        <ul className="m-0 flex list-none flex-col p-0" aria-label="When the sea reaches it, by NOAA path">
          {paths.map(({ s, y }) => (
            <li key={s.key} className={`flex items-baseline justify-between gap-3 py-1 text-ui-small font-semibold ${s.key === t.scenario ? '' : 'text-soft'}`}>
              <span>{s.label}</span>
              <b className="font-semibold tabular-nums">{y === null ? 'Not by 2150' : y}</b>
            </li>
          ))}
        </ul>
      )}
      {sea !== null && lot.land > 0 && (
        <p className="text-ui-small font-semibold text-soft">{`Land ${money(lot.land)} · ${count(lot.acres)} acres${t.year >= NOW ? ` · the sea at ${feet(riseFt(t.year, t.scenario))} in ${t.year}` : ''}`}</p>
      )}
      <TimeControls t={t} />
    </div>
  )
}
