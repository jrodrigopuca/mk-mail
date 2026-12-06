'use client'

import { usePathname } from 'next/navigation'
import { createContext, use, useState, type ReactNode } from 'react'
import { ChipGroup, FilterChip } from '@matekit/react'

import { TOPICS, type Topic } from '@/lib/articles'

import { useSaved } from './savedStore'

/**
 * Topic filters, shared by the three tabs (they live in the feed layout, so switching tabs keeps
 * them). Client state, not the URL: in a static export the query string only exists in the browser,
 * so a filtered list could not be in the build's HTML anyway, and `useSearchParams` would turn the
 * whole feed into a client-only fallback at build time. Decision recorded in the README.
 */
const FiltersContext = createContext<{ topics: readonly Topic[]; setTopics: (t: Topic[]) => void }>({
  topics: [],
  setTopics: () => {},
})

export function FeedFilters({ children }: { children: ReactNode }) {
  const [topics, setTopics] = useState<Topic[]>([])
  return <FiltersContext value={{ topics, setTopics }}>{children}</FiltersContext>
}

export const useFeedFilters = () => use(FiltersContext)

export function TopicFilters() {
  const { topics, setTopics } = useFeedFilters()
  const [saved] = useSaved()
  // Nothing saved: no filters over an empty list (UX review, B6).
  if (usePathname()?.startsWith('/articles/saved') && saved.length === 0) return null
  return (
    <ChipGroup
      layout="scroll"
      aria-label="Topics"
      selectionMode="multiple"
      value={topics}
      onValueChange={(v) => setTopics(v)}
      className="topic-filters"
    >
      {TOPICS.map((t) => (
        <FilterChip key={t} value={t}>
          {t}
        </FilterChip>
      ))}
    </ChipGroup>
  )
}
