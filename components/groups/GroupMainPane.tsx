'use client'

import Link from 'next/link'
import {
  ArrowBackIcon,
  IconButton,
  InfoIcon,
  List,
  ListItem,
  ListItemHeadline,
  ListItemLeading,
  ListItemOverline,
  ListItemSupporting,
  Pane,
  Text,
  Tooltip,
  TopAppBar,
  TopAppBarActions,
  TopAppBarLeading,
  TopAppBarSubtitle,
  TopAppBarTitle,
} from '@matekit/react'

import { Avatar } from '@/components/Avatar'
import { fullName } from '@/lib/data'
import { groupAboutHref, type Group } from '@/lib/groups'

/**
 * The group's main pane: its posts as a List. The "Details" button opens the supporting pane, and is
 * only needed while the scaffold shows one pane.
 *
 * A client component only for its Tooltips (matekit finding 49): from a Server Component, a client
 * navigation can hand them their button as a React.lazy, and the Tooltip throws.
 */
export function GroupMainPane({ group }: { group: Group }) {
  return (
    <Pane
      name="main"
      // matekit's landmark recipe: each pane a named section; the scaffold's `pane` is the main.
      render={<section aria-labelledby="group-title" />}
    >
      <TopAppBar>
        <TopAppBarLeading>
          <Tooltip>
            <IconButton label="Back to Groups" render={<Link href="/groups/" />}>
              <ArrowBackIcon />
            </IconButton>
          </Tooltip>
        </TopAppBarLeading>
        <TopAppBarTitle id="group-title">{group.name}</TopAppBarTitle>
        <TopAppBarSubtitle>{group.members.length} members</TopAppBarSubtitle>
        <TopAppBarActions className="details-button">
          <Tooltip>
            <IconButton label="Group details" render={<Link href={groupAboutHref(group.id)} />}>
              <InfoIcon />
            </IconButton>
          </Tooltip>
        </TopAppBarActions>
      </TopAppBar>
      <Text variant="title-large" level={2} className="feed-title group-section-title">Activity</Text>
      <List variant="segmented" aria-label="Posts" className="group-posts">
        {[...group.posts].reverse().map((post) => (
          <ListItem key={post.id} align="top">
            <ListItemLeading variant="avatar">
              <Avatar account={post.author} />
            </ListItemLeading>
            <ListItemOverline>{post.time}</ListItemOverline>
            <ListItemHeadline>{post.author.isCurrentAccount ? 'You' : fullName(post.author)}</ListItemHeadline>
            <ListItemSupporting>{post.text}</ListItemSupporting>
          </ListItem>
        ))}
      </List>
    </Pane>
  )
}
