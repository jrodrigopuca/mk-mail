import type { Metadata } from 'next'

import { GroupPanes, groupParams } from '@/components/groups/GroupPanes'
import { getGroup } from '@/lib/groups'

interface Props {
  params: Promise<{ id: string }>
}

export const dynamicParams = false
export const generateStaticParams = groupParams

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: getGroup((await params).id)?.name ?? 'Group' }
}

export default async function GroupPage({ params }: Props) {
  return <GroupPanes id={(await params).id} current="main" />
}
