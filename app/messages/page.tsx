import type { Metadata } from 'next'

import { ComingSoon } from '@/components/ComingSoon'

export const metadata: Metadata = { title: 'Direct Messages' }

export default function Page() {
  return <ComingSoon title="Direct Messages" />
}
