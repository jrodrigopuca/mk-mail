'use client'

import Link from 'next/link'
import { Button, Text } from '@matekit/react'

import { articles, FOLLOWING, type Article } from '@/lib/articles'

import { ArticleCard } from './ArticleCard'
import { FeaturedStrip } from './FeaturedStrip'
import { useFeedFilters } from './FeedFilters'
import { useSaved } from './savedStore'

export type FeedTab = 'for-you' | 'following' | 'saved'

/** One feed: the articles of the tab, narrowed by the topic filters. */
export function ArticleFeed({ tab }: { tab: FeedTab }) {
  const { topics, setTopics } = useFeedFilters()
  const [saved] = useSaved()

  const base: Article[] =
    tab === 'following'
      ? articles.filter((a) => FOLLOWING.includes(a.author.id))
      : tab === 'saved'
        ? saved.map((s) => articles.find((a) => a.slug === s)).filter((a): a is Article => !!a)
        : articles
  const filtered = topics.length ? base.filter((a) => topics.includes(a.topic)) : base
  // With the Featured row on screen, Latest leaves out what it already shows (UX review, B9).
  const withFeatured = tab === 'for-you' && topics.length === 0
  const shown = withFeatured ? filtered.filter((a) => !a.featured) : filtered

  return (
    <>
      {withFeatured && <FeaturedStrip articles={articles.filter((a) => a.featured)} />}
      <Text variant="title-large" level={2} className="feed-title">
        {tab === 'saved' ? 'Saved articles' : tab === 'following' ? 'From people you follow' : 'Latest'}
        {topics.length > 0 && ` · ${topics.join(', ')}`}
      </Text>
      {shown.length > 0 ? (
        <ul className="article-grid" aria-label="Articles">
          {shown.map((a) => (
            <li key={a.slug}>
              <ArticleCard article={a} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="feed-empty">
          <p>
            {tab === 'saved' && base.length === 0
              ? 'Nothing saved yet. Use the bookmark on any article to read it later.'
              : 'No articles on these topics here.'}
          </p>
          {topics.length > 0 && (
            <Button variant="tonal" onClick={() => setTopics([])}>
              Clear filters
            </Button>
          )}
          {tab === 'saved' && base.length === 0 && (
            // Tonal: a visible container, so the label does not read as indented (UX review, B6).
            <Button variant="tonal" render={<Link href="/articles/" />}>
              Browse articles
            </Button>
          )}
        </div>
      )}
    </>
  )
}
