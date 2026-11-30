import { notFound } from 'next/navigation'

import { getGroup, groups } from '@/lib/groups'

import { GroupDetailsPane } from './GroupDetailsPane'
import { GroupMainPane } from './GroupMainPane'

export const groupParams = () => groups.map((g) => ({ id: g.id }))

/**
 * A group's two panes for PaneScaffold variant="supporting" (AppShell sets the variant and the
 * current pane from the URL): the posts (main) and the details (supporting). "/groups/<id>/" looks
 * at the main pane and "/groups/<id>/about/" at the supporting one; on a phone each URL shows its
 * pane, from 840 px both are side by side. `current` also decides which pane is the `main` landmark
 * (matekit's 0.1.1 recipe).
 */
export function GroupPanes({ id, current }: { id: string; current: 'main' | 'supporting' }) {
  const group = getGroup(id)
  if (!group) notFound()
  return (
    <>
      <GroupMainPane group={group} isCurrent={current === 'main'} />
      <GroupDetailsPane group={group} isCurrent={current === 'supporting'} />
    </>
  )
}
