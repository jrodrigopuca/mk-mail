import type { ReactNode } from 'react'

import { InboxListPane } from '@/components/inbox/InboxListPane'
import { emails } from '@/lib/data'

/**
 * The inbox's list pane lives in this layout, shared by "/" and "/inbox/<id>/": navigating between
 * emails keeps it mounted (its scroll, search text and selection survive), and only the detail pane,
 * which comes from the page, changes.
 */
export default function InboxLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <InboxListPane emails={emails} />
      {children}
    </>
  )
}
