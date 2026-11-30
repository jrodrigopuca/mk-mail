'use client'

import { createContext, use, useCallback, useMemo, useState, type ReactNode } from 'react'

import { currentAccount } from '@/lib/data'
import type { Chat, ChatMessage } from '@/lib/chats'

/**
 * Client state of Direct Messages, shared by the list pane and the conversation (both under
 * app/messages/layout.tsx, so it survives moving between chats): messages sent or received after
 * the page loaded, deleted messages, chats already read and the typing demo already delivered.
 * Nothing is persisted: the sample data is static.
 */
interface ChatStoreApi {
  messagesOf: (chat: Chat) => ChatMessage[]
  unreadOf: (chat: Chat) => number
  /** Whether the chat's typing demo already delivered its message. */
  typingDone: (chat: Chat) => boolean
  hasSent: (chat: Chat) => boolean
  send: (chat: Chat, text: string) => void
  /** Removes a message; returns a function that puts it back where it was (Undo). */
  remove: (chat: Chat, messageId: string) => () => void
  markRead: (chat: Chat) => void
  deliverTyping: (chat: Chat) => void
}

const ChatStoreContext = createContext<ChatStoreApi | null>(null)

export function useChatStore(): ChatStoreApi {
  const api = use(ChatStoreContext)
  if (!api) throw new Error('useChatStore must be used inside <ChatStore>')
  return api
}

let nextId = 1
const now = () => new Date().toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })

export function ChatStore({ children }: { children: ReactNode }) {
  const [added, setAdded] = useState<Record<string, ChatMessage[]>>({})
  const [deleted, setDeleted] = useState<ReadonlySet<string>>(new Set())
  const [read, setRead] = useState<ReadonlySet<string>>(new Set())
  const [delivered, setDelivered] = useState<ReadonlySet<string>>(new Set())
  const [sent, setSent] = useState<ReadonlySet<string>>(new Set())

  const append = useCallback((chat: Chat, message: ChatMessage) => {
    setAdded((a) => ({ ...a, [chat.id]: [...(a[chat.id] ?? []), message] }))
  }, [])

  const api = useMemo<ChatStoreApi>(
    () => ({
      messagesOf: (chat) => [...chat.messages, ...(added[chat.id] ?? [])].filter((m) => !deleted.has(m.id)),
      unreadOf: (chat) => (read.has(chat.id) ? 0 : chat.unread),
      typingDone: (chat) => delivered.has(chat.id),
      hasSent: (chat) => sent.has(chat.id),
      send: (chat, text) => {
        append(chat, { id: `sent-${nextId++}`, from: currentAccount, day: 'Today', time: now(), text })
        setSent((s) => new Set(s).add(chat.id))
      },
      remove: (_chat, messageId) => {
        setDeleted((d) => new Set(d).add(messageId))
        return () =>
          setDeleted((d) => {
            const next = new Set(d)
            next.delete(messageId)
            return next
          })
      },
      markRead: (chat) => setRead((r) => (r.has(chat.id) ? r : new Set(r).add(chat.id))),
      deliverTyping: (chat) => {
        if (!chat.typing || delivered.has(chat.id)) return
        setDelivered((d) => new Set(d).add(chat.id))
        append(chat, { id: `in-${nextId++}`, from: chat.typing.who, day: 'Today', time: now(), text: chat.typing.arrives })
      },
    }),
    [added, deleted, read, delivered, sent, append],
  )

  return <ChatStoreContext value={api}>{children}</ChatStoreContext>
}
