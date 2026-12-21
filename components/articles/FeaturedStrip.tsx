import Link from 'next/link'
import { Carousel, CarouselItem, CarouselItemText, CarouselNext, CarouselPrevious, Text } from '@matekit/react'

import { articleHref, type Article } from '@/lib/articles'

import { CoverArt } from './CoverArt'

/**
 * "Featured": matekit's Carousel (0.4.0) in the hero layout, a large item at the start and a small one
 * after it, which grow and shrink as the row scrolls (Compose's keylines). Each item is one link that
 * covers it; the topic and the title sit on a surface panel pinned to the visible start edge, which
 * the carousel fades out as the item shrinks. The carousel is a single Tab stop: the arrow keys,
 * Home and End move between items.
 */
export function FeaturedStrip({ articles }: { articles: Article[] }) {
  return (
    <Carousel layout="hero" aria-labelledby="featured-title" className="featured">
      <div className="featured-header">
        <Text variant="title-large" level={2} id="featured-title" className="featured-title">
          Featured
        </Text>
        <div className="featured-controls">
          <CarouselPrevious />
          <CarouselNext />
        </div>
      </div>
      {articles.map((a) => (
        <CarouselItem key={a.slug} aria-label={a.title}>
          <Link href={articleHref(a.slug)} className="featured-link">
            <CoverArt cover={a.cover} variant="hero" />
            <CarouselItemText className="featured-text">
              <span className="featured-topic">
                {a.topic} · {a.minutes} min
              </span>
              <span className="featured-headline">{a.title}</span>
            </CarouselItemText>
          </Link>
        </CarouselItem>
      ))}
    </Carousel>
  )
}
