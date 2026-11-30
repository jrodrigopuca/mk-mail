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
  const isDetailRoute = parts.length > 1

  return (
    <Pane
      name="list"
      // matekit's landmark recipe (0.1.1): the pane that is the scaffold's `pane` is the `main`.
      render={<section aria-labelledby="chats-title" />}
      role={isDetailRoute ? undefined : 'main'}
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
            <ListItem key={chat.id} className="chat-item" data-unread={unread > 0 || undefined}>
              <ListItemLeading variant="avatar">
                <ChatAvatar chat={chat} />
              </ListItemLeading>
              <ListItemHeadline>
                <ListItemAction current={chat.id === openId} render={<Link href={chatHref(chat.id)} />}>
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
