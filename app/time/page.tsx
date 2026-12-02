import type { Metadata } from 'next'
import { ViewPage } from '@/components/view-page'

export const metadata: Metadata = {
  title: 'Time',
  description: 'Every building rising in the year it went up, then NOAA’s sea level paths to 2150: which lots go under water at high tide, and when.',
  alternates: { canonical: '/time' },
}

export default function Time() {
  return <ViewPage mode="time" />
}
