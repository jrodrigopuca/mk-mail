import { EmailDetailPane } from '@/components/detail/EmailDetailPane'
import { emails } from '@/lib/data'

// "/": the list on phones; with two panes, Reply opens the first email next to it.
export default function InboxPage() {
  return <EmailDetailPane email={emails[0]!} isCurrent={false} />
}
