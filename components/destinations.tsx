import type { ComponentType } from 'react'
import { ArticleIcon, ChatBubbleIcon, GroupIcon, InboxIcon, type FillableIconProps } from '@matekit/react'

export interface Destination {
  href: string
  label: string
  Icon: ComponentType<FillableIconProps>
  /** Whether a pathname (without the basePath) belongs to this destination. */
  matches: (pathname: string) => boolean
  /**
   * The section's primary action, the same at every width (UX review, finding 17): the rail's header
   * and the bar's FAB both read it. Compose stays reachable everywhere from the expanded rail.
   */
  fab?: 'compose' | 'groups'
}

// Reply's TOP_LEVEL_DESTINATIONS, in the same order and with the same labels. Articles (reading) and
// Direct Messages (whose composer is in the conversation) have no primary action of their own.
export const DESTINATIONS: Destination[] = [
  { href: '/', label: 'Inbox', Icon: InboxIcon, matches: (p) => p === '/' || p.startsWith('/inbox'), fab: 'compose' },
  { href: '/articles/', label: 'Articles', Icon: ArticleIcon, matches: (p) => p.startsWith('/articles') },
  { href: '/messages/', label: 'Direct Messages', Icon: ChatBubbleIcon, matches: (p) => p.startsWith('/messages') },
  { href: '/groups/', label: 'Groups', Icon: GroupIcon, matches: (p) => p.startsWith('/groups'), fab: 'groups' },
]
