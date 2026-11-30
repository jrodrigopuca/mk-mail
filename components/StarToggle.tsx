'use client'

import { useState } from 'react'
import { IconButton, StarIcon } from '@matekit/react'

/**
 * Reply's star button (a TODO in the sample): a toggle IconButton. Local state only; the sample
 * data is static.
 */
export function StarToggle({ initial, label }: { initial: boolean; label: string }) {
  const [starred, setStarred] = useState(initial)
  return (
    <IconButton
      label={label}
      variant="standard"
      selected={starred}
      onClick={() => setStarred((s) => !s)}
    >
      <StarIcon filled={starred} />
    </IconButton>
  )
}
