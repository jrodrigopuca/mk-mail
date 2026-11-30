'use client'

import Link from 'next/link'
import { useState } from 'react'
import {
  Badge,
  Button,
  ButtonGroup,
  ButtonGroupItem,
  Card,
  CardActions,
  CardContent,
  CardHeadline,
  CardPrimaryAction,
  CardSubhead,
  CheckIcon,
  useSnackbar,
  VisuallyHidden,
} from '@matekit/react'

import { groupHref, groups } from '@/lib/groups'

import { MemberStack } from './MemberStack'
import { useMembership } from './membership'

type View = 'joined' | 'discover'

/**
 * The groups grid. "Joined" / "Discover" is a connected ButtonGroup with single selection: a
 * filter of one short list (client state), not two pages, so it is not a TabNav. The cards link to
 * each group's page, which has its own deep link.
 */
export function GroupsGrid() {
  const [view, setView] = useState<View>('joined')
  const [joined, setJoined] = useMembership()
  const snackbar = useSnackbar()
  const shown = groups.filter((g) => joined.has(g.id) === (view === 'joined'))

  const toggle = async (id: string, name: string) => {
    const join = !joined.has(id)
    setJoined(id, join)
    const result = await snackbar.show({ message: join ? `Joined ${name}` : `Left ${name}`, action: 'Undo', duration: 'long' })
    if (result === 'action') setJoined(id, !join)
  }

  return (
    <div className="groups">
      <ButtonGroup
        variant="connected"
        aria-label="Show groups"
        selectionMode="single"
        required
        value={view}
        onValueChange={(v) => v && setView(v as View)}
        className="groups-switch"
      >
        <ButtonGroupItem value="joined">Joined</ButtonGroupItem>
        <ButtonGroupItem value="discover">Discover</ButtonGroupItem>
      </ButtonGroup>

      {shown.length === 0 ? (
        <p className="feed-empty">{view === 'joined' ? 'You have not joined any group yet.' : 'You are in every group. Nice.'}</p>
      ) : (
        <ul className="group-grid" aria-label={view === 'joined' ? 'Your groups' : 'Groups to discover'}>
          {shown.map((g) => {
            const isMember = joined.has(g.id)
            const count = g.members.length + (isMember && !g.joined ? 1 : 0) - (!isMember && g.joined ? 1 : 0)
            return (
              <li key={g.id}>
                <Card variant="filled" render={<article />} className="group-card">
                  <CardContent>
                    <div className="group-card-top">
                      <MemberStack members={g.members} />
                      {isMember && g.unread > 0 && (
                        <Badge label={`${g.unread} new posts`}>{g.unread}</Badge>
                      )}
                    </div>
                    <CardHeadline>
                      <CardPrimaryAction render={<Link href={groupHref(g.id)} />}>{g.name}</CardPrimaryAction>
                    </CardHeadline>
                    <CardSubhead>{count} members</CardSubhead>
                    <p className="article-summary">{g.about}</p>
                    <CardActions>
                      <Button
                        variant="tonal"
                        selected={isMember}
                        onClick={() => void toggle(g.id, g.name)}
                      >
                        {isMember && <CheckIcon />}
                        {isMember ? 'Joined' : 'Join'}
                        {/* The visible text stays in the name (WCAG 2.5.3); the group says which one. */}
                        <VisuallyHidden> {g.name}</VisuallyHidden>
                      </Button>
                    </CardActions>
                  </CardContent>
                </Card>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
