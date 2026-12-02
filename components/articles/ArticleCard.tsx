import Link from 'next/link'
import {
  Card,
  CardActions,
  CardContent,
  CardHeadline,
  CardMedia,
  CardPrimaryAction,
  CardSubhead,
  type CardVariant,
} from '@matekit/react'

import { Avatar } from '@/components/Avatar'
import { articleHref, type Article } from '@/lib/articles'
import { fullName } from '@/lib/data'

import { CoverArt } from './CoverArt'
import { SaveButton } from './SaveButton'

/**
 * An article card: cover art, title (the primary action that opens the article), summary, author
 * with avatar and reading time, and the save toggle (which stays its own control above the card's
 * link area).
 */
export function ArticleCard({ article, variant = 'outlined', level = 3 }: { article: Article; variant?: CardVariant; level?: 2 | 3 }) {
  return (
    <Card variant={variant} className="article-card" render={<article />}>
      <CardMedia>
        <CoverArt cover={article.cover} />
      </CardMedia>
      <CardContent>
        <CardSubhead className="article-meta">
          {article.topic} · {article.minutes} min read
        </CardSubhead>
        <CardHeadline level={level} className="article-title">
          <CardPrimaryAction render={<Link href={articleHref(article.slug)} />}>{article.title}</CardPrimaryAction>
        </CardHeadline>
        <p className="article-summary">{article.summary}</p>
        <CardActions className="article-actions">
          <span className="article-author">
            <Avatar account={article.author} size={24} />
            {fullName(article.author)} · {article.date}
          </span>
          <SaveButton slug={article.slug} title={article.title} />
        </CardActions>
      </CardContent>
    </Card>
  )
}
