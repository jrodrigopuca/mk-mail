import type { Metadata } from 'next'

import { ArticleFeed } from '@/components/articles/ArticleFeed'

export const metadata: Metadata = { title: 'Following · Articles' }

export default function Page() {
  return <ArticleFeed tab="following" />
}
