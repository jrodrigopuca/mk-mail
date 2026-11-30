import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ChatPane } from '@/components/messages/ChatPane'
import { chats, getChat } from '@/lib/chats'

interface Props {
  params: Promise<{ id: string }>
}

// One HTML file per conversation at build time, so deep links work on a static host.
export const dynamicParams = false

export function generateStaticParams() {
  return chats.map((c) => ({ id: c.id }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: getChat((await params).id)?.title ?? 'Conversation' }
}

export default async function ChatPage({ params }: Props) {
  const chat = getChat((await params).id)
  if (!chat) notFound()
  // A new key per chat: the composer text, the "new messages" state and the scroll reset by key.
  return <ChatPane key={chat.id} chat={chat} isCurrent />
}
