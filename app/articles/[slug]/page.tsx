import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ArticleReader } from '@/components/articles/ArticleReader'
import { articles, getArticle, relatedTo } from '@/lib/articles'

interface Props {
  params: Promise<{ slug: string }>
}

// One HTML file per article at build time (deep links on a static host).
export const dynamicParams = false

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = getArticle((await params).slug)
  return { title: a?.title ?? 'Article', description: a?.summary }
}

export default async function ArticlePage({ params }: Props) {
  const article = getArticle((await params).slug)
  if (!article) notFound()
  return <ArticleReader article={article} related={relatedTo(article)} />
}
