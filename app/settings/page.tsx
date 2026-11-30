import type { Metadata } from 'next'

import { SettingsPane } from '@/components/settings/SettingsPane'

export const metadata: Metadata = { title: 'Settings' }

export default function SettingsPage() {
  return <SettingsPane />
}
