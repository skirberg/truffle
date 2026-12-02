import type { Metadata } from 'next'
import { ViewPage } from '@/components/view-page'

export const metadata: Metadata = {
  title: 'Room to grow',
  description: 'Business lots and empty land whose buildings are worth three quarters of the land or less, standing at their land value per acre.',
  alternates: { canonical: '/room' },
}

export default function Room() {
  return <ViewPage mode="room" />
}
