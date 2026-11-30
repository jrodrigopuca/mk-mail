import { ChatPane } from '@/components/messages/ChatPane'
import { chats } from '@/lib/chats'

// "/messages/": the list on phones; with two panes, the first conversation next to it.
export default function MessagesPage() {
  return <ChatPane chat={chats[0]!} isCurrent={false} />
}
