import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { EmailDetailPane } from '@/components/detail/EmailDetailPane'
import { emails, getEmail } from '@/lib/data'

interface Props {
  params: Promise<{ id: string }>
}

// One HTML file per email at build time, so deep links work on a static host.
export const dynamicParams = false

export function generateStaticParams() {
  return emails.map((e) => ({ id: String(e.id) }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const email = getEmail(Number((await params).id))
  return { title: email?.subject ?? 'Email' }
}

export default async function EmailPage({ params }: Props) {
  const email = getEmail(Number((await params).id))
  if (!email) notFound()
  return <EmailDetailPane email={email} isCurrent={true} />
}
