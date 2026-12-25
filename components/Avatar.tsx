import { Avatar as MkAvatar, type AvatarSize } from '@matekit/react'
import { initials, type Account } from '@/lib/data'

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

interface AvatarProps {
  account: Account
  /** Diameter in px. Defaults to 40, like Reply's ReplyProfileImage. */
  size?: AvatarSize
  /** For a diameter outside the three of Material (the overlapped pair of a group chat). */
  diameter?: number
}

/**
 * The avatar of an account: the SVG from `public/avatars/` over its initials (only the initials for
 * an account with no avatar, such as an unknown sender). Decorative: the name is always written next
 * to it, or given to the button that contains it.
 */
export function Avatar({ account, size, diameter }: AvatarProps) {
  return (
    <MkAvatar
      src={account.avatar ? `${BASE_PATH}/avatars/avatar-${account.avatar}.svg` : undefined}
      size={size}
      style={diameter ? { inlineSize: diameter, blockSize: diameter } : undefined}
    >
      {initials(account)}
    </MkAvatar>
  )
}
