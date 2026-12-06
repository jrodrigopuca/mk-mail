import type { ReactNode } from 'react'

import { InboxListPane } from '@/components/inbox/InboxListPane'
import { InboxStore } from '@/components/inbox/InboxStore'
import { emails } from '@/lib/data'

/**
 * The inbox's list pane lives in this layout, shared by "/" and "/inbox/<id>/": navigating between
 * emails keeps it mounted (its scroll, search text and selection survive), and only the detail pane,
 * which comes from the page, changes. The store (read, archived, deleted) wraps both, so the detail's
 * more-options menu acts on the same list.
 */
export default function InboxLayout({ children }: { children: ReactNode }) {
  return (
    <InboxStore emails={emails}>
      <InboxListPane />
      {children}
    </InboxStore>
  )
}
