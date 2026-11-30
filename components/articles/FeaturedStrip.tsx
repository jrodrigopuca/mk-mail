'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon, IconButton, Tooltip } from '@matekit/react'

import { Avatar } from '@/components/Avatar'
import { articleHref, type Article } from '@/lib/articles'
import { fullName } from '@/lib/data'

import { CoverArt } from './CoverArt'

/**
 * "Featured": the closest thing to a Material 3 carousel with what matekit 0.2.0 has (it has no
 * Carousel yet; see docs/matekit-findings.md, finding 30). A horizontal scroll-snap row of large
 * items, previous/next buttons, and the APG carousel semantics (a region with
 * aria-roledescription="carousel", each item a group "slide", "n of N").
 *
 * matekit finding: no Carousel (multi-browse, uncontained, hero, full-screen); this is plain CSS
 * scroll snapping without the item resizing ("keyline") behavior of Compose's carousels.
 */
export function FeaturedStrip({ articles }: { articles: Article[] }) {
  const trackRef = useRef<HTMLUListElement>(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)

  const update = () => {
    const el = trackRef.current
    if (!el) return
    const start = Math.abs(el.scrollLeft)
    setAtStart(start < 8)
    setAtEnd(start + el.clientWidth >= el.scrollWidth - 8)
  }

  // Measure once mounted and on resize: in a wide window all items may fit and both buttons disable.
  useEffect(() => {
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  const page = (dir: 1 | -1) => {
    const el = trackRef.current
    if (!el) return
    const item = el.querySelector('li')
    const step = item ? item.getBoundingClientRect().width + 12 : el.clientWidth * 0.8
    const rtl = getComputedStyle(el).direction === 'rtl'
    el.scrollBy({ left: dir * step * (rtl ? -1 : 1), behavior: 'smooth' })
  }

  return (
    <section className="featured" aria-roledescription="carousel" aria-labelledby="featured-title">
      <div className="featured-header">
        <h2 id="featured-title" className="featured-title">
          Featured
        </h2>
        <div className="featured-controls">
          <Tooltip>
            <IconButton label="Previous featured article" onClick={() => page(-1)} disabled={atStart}>
              <ChevronLeftIcon className="rtl-flip" />
            </IconButton>
          </Tooltip>
          <Tooltip>
            <IconButton label="Next featured article" onClick={() => page(1)} disabled={atEnd}>
              <ChevronRightIcon className="rtl-flip" />
            </IconButton>
          </Tooltip>
        </div>
      </div>
      <ul className="featured-track" ref={trackRef} onScroll={update}>
        {articles.map((a, i) => (
          <li key={a.slug} className="featured-item" role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${articles.length}`}>
            <Link href={articleHref(a.slug)} className="featured-link">
              <CoverArt cover={a.cover} variant="hero" />
              <span className="featured-text">
                <span className="featured-topic">{a.topic}</span>
                <span className="featured-headline">{a.title}</span>
                <span className="featured-author">
                  <Avatar account={a.author} size={24} />
                  {fullName(a.author)} · {a.minutes} min
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
