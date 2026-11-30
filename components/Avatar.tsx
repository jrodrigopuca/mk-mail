import { initials, type Account } from '@/lib/data'

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

interface AvatarProps {
  account: Account
  /** Diameter in px. Defaults to 40, like Reply's ReplyProfileImage. */
  size?: number
}

/**
 * A round avatar: the account's SVG from `public/avatars/` over its initials (only the initials for
 * an account with no avatar, such as an unknown sender). Decorative: the name
 * is always written next to it, or given to the button that contains it.
 *
 * The initials sit underneath, so a missing file still shows something, without JavaScript (this
 * renders in Server Components and at build time): a broken `<img alt="">` paints nothing in the
 * three engines, and a loaded one covers the initials.
 *
 * `loading="lazy"`: React 19 adds a `<link rel="preload">` for every eager `<img>` in the server
 * HTML; with avatars in hidden panes Chrome then warns "preloaded but not used".
 *
 * A plain `<img>`, not `next/image`: with a string `src` next/image does not add the basePath
 * either, and a static export has no optimizer for SVGs anyway.
 */
export function Avatar({ account, size = 40 }: AvatarProps) {
  return (
    <span className="avatar" style={{ inlineSize: size, blockSize: size }} aria-hidden="true">
      <span className="avatar-initials">{initials(account)}</span>
      {account.avatar && (
        <img src={`${BASE_PATH}/avatars/avatar-${account.avatar}.svg`} alt="" width={size} height={size} loading="lazy" decoding="async" />
      )}
    </span>
  )
}
