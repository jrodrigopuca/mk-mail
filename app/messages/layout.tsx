import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { ChatListPane } from '@/components/messages/ChatListPane'
import { ChatStore } from '@/components/messages/ChatStore'
import { chats } from '@/lib/chats'

export const metadata: Metadata = { title: 'Direct Messages' }

/**
 * Direct Messages: the conversation list lives in this layout, shared by "/messages/" and every
 * conversation (same pattern as the inbox), inside the client store both panes read.
 */
export default function MessagesLayout({ children }: { children: ReactNode }) {
  return (
    <ChatStore>
      <ChatListPane chats={chats} />
      {children}
    </ChatStore>
  )
}
