import type { ComponentType } from 'react'
import type { IconProps } from '@matekit/react'

import { ArticleIcon, ChatBubbleIcon, GroupIcon, InboxIcon } from './icons'

export interface Destination {
  href: string
  label: string
  Icon: ComponentType<IconProps>
  /** Whether a pathname (without the basePath) belongs to this destination. */
  matches: (pathname: string) => boolean
}

// Reply's TOP_LEVEL_DESTINATIONS, in the same order and with the same labels.
export const DESTINATIONS: Destination[] = [
  { href: '/', label: 'Inbox', Icon: InboxIcon, matches: (p) => p === '/' || p.startsWith('/inbox') },
  { href: '/articles/', label: 'Articles', Icon: ArticleIcon, matches: (p) => p.startsWith('/articles') },
  { href: '/messages/', label: 'Direct Messages', Icon: ChatBubbleIcon, matches: (p) => p.startsWith('/messages') },
  { href: '/groups/', label: 'Groups', Icon: GroupIcon, matches: (p) => p.startsWith('/groups') },
]
