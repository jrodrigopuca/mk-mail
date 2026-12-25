import { Avatar } from '@/components/Avatar'
import type { Account } from '@/lib/data'

/** Up to four member avatars overlapped, and "+N" for the rest. Decorative: the count is written. */
export function MemberStack({ members, size = 32 }: { members: Account[]; size?: 24 | 32 | 40 }) {
  const shown = members.slice(0, 4)
  const rest = members.length - shown.length
  return (
    <span className="member-stack" aria-hidden="true">
      {shown.map((m) => (
        <Avatar key={m.id} account={m} size={size} />
      ))}
      {rest > 0 && (
        <span className="member-more" style={{ inlineSize: size, blockSize: size }}>
          +{rest}
        </span>
      )}
    </span>
  )
}
