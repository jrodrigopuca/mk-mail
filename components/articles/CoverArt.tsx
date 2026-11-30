import { Shape } from '@matekit/react'

import type { Cover } from '@/lib/articles'

/**
 * Abstract cover art (the owner's rule: no photos): three of matekit's Expressive shapes on a
 * tonal container color, all from the scheme's roles, so it follows the theme, the palette and the
 * contrast level. Decorative.
 */
export function CoverArt({ cover, variant = 'card' }: { cover: Cover; variant?: 'card' | 'hero' }) {
  const [a, b, c] = cover.shapes
  return (
    <div className={`cover cover-${variant}`} data-tone={cover.tone} aria-hidden="true">
      <Shape shape={a} className="cover-shape cover-shape-1" />
      <Shape shape={b} className="cover-shape cover-shape-2" />
      <Shape shape={c} className="cover-shape cover-shape-3" />
    </div>
  )
}
