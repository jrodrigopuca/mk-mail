'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Badge,
  List,
  ListItem,
  ListItemAction,
  ListItemHeadline,
  ListItemLeading,
  ListItemSupporting,
  ListItemTrailing,
  Pane,
  TopAppBar,
  TopAppBarTitle,
  usePaneScaffold,
} from '@matekit/react'

import { chatHref, type Chat } from '@/lib/chats'

import { ChatAvatar } from './ChatAvatar'
import { useChatStore } from './ChatStore'

/**
 * The conversation list (list pane of Direct Messages): the same pattern as the inbox. Client
 * component because the last message and the unread count change with the conversation's state.
 */
export function ChatListPane({ chats }: { chats: Chat[] }) {
  const pathname = usePathname() ?? '/messages/'
  const store = useChatStore()
  const parts = pathname.split('/').filter(Boolean)
  const openId = parts[1] ?? chats[0]?.id
  // `current` only while the conversation is in view (matekit 0.5.0): on a phone showing the list, none is.
  const detailShown = usePaneScaffold()?.isShown('detail') ?? false

  return (
    <Pane
      name="list"
      render={<section aria-labelledby="chats-title" />}
    >
      <TopAppBar>
        <TopAppBarTitle id="chats-title">Direct Messages</TopAppBarTitle>
      </TopAppBar>
      <List variant="segmented" aria-label="Conversations" className="chat-list">
        {chats.map((chat) => {
          const messages = store.messagesOf(chat)
          const last = messages[messages.length - 1]
          const unread = store.unreadOf(chat)
          const who = !last ? '' : last.from.isCurrentAccount ? 'You: ' : chat.isGroup ? `${last.from.firstName}: ` : ''
          return (
            // align="top": the time stays on the headline's line with or without a badge (UX review, B1).
            <ListItem key={chat.id} align="top" className="chat-item" data-unread={unread > 0 || undefined}>
              <ListItemLeading variant="avatar">
                <ChatAvatar chat={chat} />
              </ListItemLeading>
              <ListItemHeadline>
                <ListItemAction current={detailShown && chat.id === openId} render={<Link href={chatHref(chat.id)} />}>
                  {chat.title}
                </ListItemAction>
              </ListItemHeadline>
              {last && (
                <ListItemSupporting className="chat-preview">
                  {who}
                  {last.text}
                </ListItemSupporting>
              )}
              <ListItemTrailing className="chat-trailing">
                <span>{last?.day === 'Today' ? last.time : last?.day}</span>
                {unread > 0 && (
                  <Badge label={`${unread} unread`} className="chat-badge">
                    {unread}
                  </Badge>
                )}
              </ListItemTrailing>
            </ListItem>
          )
        })}
      </List>
    </Pane>
  )
}
