'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { TabLink, TabNav } from '@matekit/react'

const TABS = [
  { href: '/articles/', label: 'For you' },
  { href: '/articles/following/', label: 'Following' },
  { href: '/articles/saved/', label: 'Saved' },
] as const

/**
 * The three feeds as page navigation (TabNav + TabLink with Next's Link), not TabList panels:
 * each tab is its own static page, so it has a deep link, the back button moves between them, and
 * the build renders each one's HTML. Panels would put all three lists in one page.
 */
export function ArticlesTabs() {
  const pathname = usePathname() ?? '/articles/'
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`
  return (
    <TabNav aria-label="Feeds" className="articles-tabs">
      {TABS.map((t) => (
        <TabLink key={t.href} current={path === t.href} render={<Link href={t.href} />}>
          {t.label}
        </TabLink>
      ))}
    </TabNav>
  )
}
