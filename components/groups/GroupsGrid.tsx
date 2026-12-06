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
 *
 * A joined group's card has no button (UX review, finding 7): the whole card opens the group, and
 * leaving is in "About this group", behind its confirmation, the one way out. A group to discover
 * has "Join", a tonal button (Material's medium emphasis, under the card's title): joining is cheap
 * and undoable, so it acts at once, with Undo, and the card moves to Joined.
 */
export function GroupsGrid() {
  const [view, setView] = useState<View>('joined')
  const [joined, setJoined] = useMembership()
  const snackbar = useSnackbar()
  const shown = groups.filter((g) => joined.has(g.id) === (view === 'joined'))

  const join = async (id: string, name: string) => {
    setJoined(id, true)
    const result = await snackbar.show({ message: `Joined ${name}`, action: 'Undo', duration: 'long' })
    if (result === 'action') setJoined(id, false)
  }

  return (
    <div className="groups">
      <ButtonGroup
        variant="connected"
        aria-label="Show groups"
        selectionMode="single"
        required
        value={view}
        onValueChange={(v) => setView(v)}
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
                    {!isMember && (
                      <CardActions>
                        <Button variant="tonal" onClick={() => void join(g.id, g.name)}>
                          Join
                          {/* The visible text stays in the name (WCAG 2.5.3); the group says which one. */}
                          <VisuallyHidden> {g.name}</VisuallyHidden>
                        </Button>
                      </CardActions>
                    )}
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
