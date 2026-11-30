import type { Metadata } from 'next'
import { Pane, TopAppBar, TopAppBarTitle } from '@matekit/react'

import { GroupsGrid } from '@/components/groups/GroupsGrid'

export const metadata: Metadata = { title: 'Groups' }

export default function GroupsPage() {
  return (
    // matekit's landmark recipe: a named section; the scaffold's only pane is the main.
    <Pane name="main" render={<section aria-labelledby="groups-title" />} role="main">
      <TopAppBar>
        <TopAppBarTitle id="groups-title">Groups</TopAppBarTitle>
      </TopAppBar>
      <GroupsGrid />
    </Pane>
  )
}
