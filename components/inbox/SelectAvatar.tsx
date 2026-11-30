'use client'

import { CheckIcon } from '@matekit/react'

import { Avatar } from '@/components/Avatar'
import { fullName, type Account } from '@/lib/data'

interface SelectAvatarProps {
  account: Account
  selected: boolean
  onToggle: () => void
}

/**
 * Reply's avatar that toggles the email's selection (the photo turns into a check). Reply also
 * selects with a long press on the card; on the web that gesture has no keyboard equivalent and
 * collides with the browser's own long-press menu, so only the avatar button toggles.
 *
 * A plain button: matekit has no "avatar toggle" part for list items (finding). matekit's list
 * raises any button inside the item above the item's link area, so it stays clickable.
 */
export function SelectAvatar({ account, selected, onToggle }: SelectAvatarProps) {
  return (
    <button
      type="button"
      className="select-avatar"
      aria-pressed={selected}
      aria-label={`Select email from ${fullName(account)}`}
      onClick={onToggle}
    >
      {selected ? (
        <span className="select-avatar-check">
          <CheckIcon />
        </span>
      ) : (
        <Avatar account={account} />
      )}
    </button>
  )
}
