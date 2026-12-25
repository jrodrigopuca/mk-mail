import { Avatar } from '@/components/Avatar'
import type { Chat } from '@/lib/chats'

/** A person's avatar, or for a group the first two members overlapped (Google Messages style). */
export function ChatAvatar({ chat, size = 40 }: { chat: Chat; size?: 24 | 32 | 40 }) {
  const [first, second] = chat.members
  if (!chat.isGroup || !first || !second) return first ? <Avatar account={first} size={size} /> : null
  const small = Math.round(size * 0.7)
  return (
    <span className="group-avatar" style={{ inlineSize: size, blockSize: size }} aria-hidden="true">
      <Avatar account={first} diameter={small} />
      <Avatar account={second} diameter={small} />
    </span>
  )
}
