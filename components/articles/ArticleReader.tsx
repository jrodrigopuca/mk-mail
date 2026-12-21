'use client'

import Link from 'next/link'
import {
  ArrowBackIcon,
  IconButton,
  LinearProgressIndicator,
  Pane,
  ShareIcon,
  Text,
  Tooltip,
  TopAppBar,
  TopAppBarActions,
  TopAppBarLeading,
  useSnackbar,
} from '@matekit/react'

import { Avatar } from '@/components/Avatar'
import { type Article } from '@/lib/articles'
import { fullName } from '@/lib/data'

import { ArticleCard } from './ArticleCard'
import { CoverArt } from './CoverArt'
import { SaveButton } from './SaveButton'

/**
 * An article: a medium top app bar (the title wraps, then collapses to one line while reading),
 * back, share and save; the cover, the author, the body in a readable column (Body Large, scaled by
 * Settings > Reading > Text size) and related articles. Client component for the share action; the
 * text and the reading progress (CSS only) are in the build's HTML.
 */
export function ArticleReader({ article, related }: { article: Article; related: Article[] }) {
  const snackbar = useSnackbar()

  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: article.title, url })
      else {
        await navigator.clipboard.writeText(url)
        void snackbar.show({ message: 'Link copied' })
      }
    } catch {
      // The user closed the share sheet, or the clipboard is blocked: nothing to report.
    }
  }

  return (
    <Pane
      name="main"
      // matekit's landmark recipe: a named section; the scaffold's only pane is the main.
      render={<section aria-labelledby="article-title" />}
      role="main"
    >
      {/* A small bar with back and actions; the title opens the centered reading column below. */}
      <TopAppBar>
        <TopAppBarLeading>
          <Tooltip>
            <IconButton label="Back to Articles" render={<Link href="/articles/" />}>
              <ArrowBackIcon />
            </IconButton>
          </Tooltip>
        </TopAppBarLeading>
        <TopAppBarActions>
          <Tooltip>
            <IconButton label="Share" onClick={() => void share()}>
              <ShareIcon />
            </IconButton>
          </Tooltip>
          <SaveButton slug={article.slug} title={article.title} />
        </TopAppBarActions>
      </TopAppBar>

      {/* Reading progress under the collapsed bar: matekit 0.3.0 follows the pane's scroll with CSS
          (animation-timeline), decorative, no state or scroll listener. */}
      <div className="reading-progress">
        <LinearProgressIndicator timeline="scroll" />
      </div>

      <article className="reader" aria-labelledby="article-title">
        <Text variant="headline-medium" level={1} id="article-title" className="reader-title">
          {article.title}
        </Text>
        <CoverArt cover={article.cover} variant="hero" />
        <p className="reader-meta">
          <Avatar account={article.author} size={40} />
          <span>
            <span className="reader-author">{fullName(article.author)}</span>
            <span className="reader-date">
              {article.topic} · {article.date} · {article.minutes} min read
            </span>
          </span>
        </p>
        <p className="reader-summary">{article.summary}</p>
        <div className="reader-body">
          {article.body.map((p, i) =>
            p.startsWith('## ') ? <h2 key={i}>{p.slice(3)}</h2> : <p key={i}>{p}</p>,
          )}
        </div>
      </article>

      <section className="related" aria-labelledby="related-title">
        <Text variant="title-large" level={2} id="related-title" className="feed-title">
          Related
        </Text>
        <ul className="article-grid">
          {related.map((a) => (
            <li key={a.slug}>
              <ArticleCard article={a} variant="filled" />
            </li>
          ))}
        </ul>
      </section>
    </Pane>
  )
}
