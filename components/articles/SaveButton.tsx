'use client'

import { BookmarkIcon, IconButton, Tooltip, useSnackbar } from '@matekit/react'

import { useSaved } from './savedStore'

/** Save / unsave an article (the Saved tab). A toggle IconButton with a tooltip. */
export function SaveButton({ slug, title }: { slug: string; title: string }) {
  const [saved, toggle] = useSaved()
  const snackbar = useSnackbar()
  const isSaved = saved.includes(slug)
  return (
    <Tooltip>
      <IconButton
        label={`Save "${title}"`}
        selected={isSaved}
        onClick={() => void snackbar.show({ message: toggle(slug) ? 'Saved for later' : 'Removed from Saved' })}
      >
        <BookmarkIcon filled={isSaved} />
      </IconButton>
    </Tooltip>
  )
}
