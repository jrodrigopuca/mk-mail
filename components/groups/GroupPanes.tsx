import { notFound } from 'next/navigation'

import { getGroup, groups } from '@/lib/groups'

import { GroupDetailsPane } from './GroupDetailsPane'
import { GroupMainPane } from './GroupMainPane'

export const groupParams = () => groups.map((g) => ({ id: g.id }))

/**
 * A group's two panes for PaneScaffold variant="supporting" (AppShell sets the variant and the
 * current pane from the URL): the posts (main) and the details (supporting). "/groups/<id>/" looks
 * at the main pane and "/groups/<id>/about/" at the supporting one; on a phone each URL shows its
 * pane, from 840 px both are side by side. The pane the scaffold shows as current is the `main`
 * landmark on its own (matekit 0.5.0, ADR-0057).
 */
export function GroupPanes({ id }: { id: string }) {
  const group = getGroup(id)
  if (!group) notFound()
  return (
    <>
      <GroupMainPane group={group} />
      <GroupDetailsPane group={group} />
    </>
  )
}
