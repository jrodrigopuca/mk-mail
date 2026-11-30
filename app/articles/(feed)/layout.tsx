import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Pane, TopAppBar, TopAppBarTitle } from '@matekit/react'

import { ArticlesTabs } from '@/components/articles/ArticlesTabs'
import { FeedFilters, TopicFilters } from '@/components/articles/FeedFilters'

export const metadata: Metadata = { title: 'Articles' }

/**
 * The Articles feeds: one pane with the app bar, the tabs (page navigation) and the topic filters,
 * shared by the three tab pages so the filters survive switching tabs.
 */
export default function FeedLayout({ children }: { children: ReactNode }) {
  return (
    // matekit's landmark recipe: a named section; the scaffold's only pane is the main.
    <Pane name="main" render={<section aria-labelledby="articles-title" />} role="main">
      <TopAppBar>
        <TopAppBarTitle id="articles-title">Articles</TopAppBarTitle>
      </TopAppBar>
      <FeedFilters>
        <div className="articles">
          <ArticlesTabs />
          <TopicFilters />
          {children}
        </div>
      </FeedFilters>
    </Pane>
  )
}
