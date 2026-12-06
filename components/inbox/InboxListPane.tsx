'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import {
  List,
  ListItem,
  ListItemAction,
  ListItemCheckbox,
  ListItemHeadline,
  ListItemLeading,
  ListItemOverline,
  ListItemSupporting,
  ListItemTrailing,
  Pane,
  Search,
  SearchBar,
  SearchBarLeading,
  SearchBarTrailing,
  SearchIcon,
  SearchSuggestion,
  SearchView,
  TopAppBar,
  VisuallyHidden,
  usePaneScaffold,
} from '@matekit/react'

import { Avatar } from '@/components/Avatar'
import { useCompose } from '@/components/compose/ComposeProvider'
import { currentAccount, emailHref, fullName, participants, type Email, type MailboxType } from '@/lib/data'

import { AccountSheet } from './AccountSheet'
import { useComposeFab } from './ComposeFabState'
import { StarToggle } from '../StarToggle'

const MAILBOX_LABEL: Record<MailboxType, string> = {
  inbox: 'Inbox',
  drafts: 'Draft',
  sent: 'Sent',
  spam: 'Spam',
  trash: 'Trash',
}

/**
 * Reply's ReplyEmailList: the docked search bar and the list of emails. Client component: search
 * text, multi-selection, the scroll position (which collapses the bar's FAB, in AppShell) and the
 * account sheet are interaction state. The emails come from
 * the server layout as props.
 */
export function InboxListPane({ emails }: { emails: Email[] }) {
  const router = useRouter()
  const pathname = usePathname()
  const { openCompose, drafts } = useCompose()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<ReadonlySet<number>>(new Set())
  const { setAtTop } = useComposeFab()
  const [accountsOpen, setAccountsOpen] = useState(false)

  // The open email: the one in the URL; on "/" (two panes) Reply opens the first one. A row is
  // `current` only while the detail is in view (matekit 0.5.0): on a phone showing the list, none is.
  const openId = pathname?.startsWith('/inbox/') ? Number(pathname.split('/')[2]) : emails[0]?.id
  const detailShown = usePaneScaffold()?.isShown('detail') ?? false

  // Reply's search: subject or a person's name starting with the text, ignoring case (Reply looks
  // at the sender; a thread has several, so any participant).
  const q = query.trim().toLowerCase()
  const results = q
    ? emails.filter(
        (e) =>
          e.subject.toLowerCase().startsWith(q) ||
          participants(e).some((p) => fullName(p).toLowerCase().startsWith(q) || p.lastName.toLowerCase().startsWith(q)),
      )
    : []

  const toggle = (id: number) =>
    setSelected((s) => {
      const next = new Set(s)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  return (
    <Pane
      name="list"
      // matekit's landmark recipe: the list is the `main` when it is the scaffold's `pane` ("/").
      render={<section aria-labelledby="inbox-title" />}
      role={pathname?.startsWith('/inbox/') ? undefined : 'main'}
      onScroll={(e) => setAtTop(e.currentTarget.scrollTop < 8)}
    >
      <TopAppBar className="inbox-bar">
        <VisuallyHidden render={<h1 id="inbox-title" />}>Inbox</VisuallyHidden>
        <Search
          value={query}
          onValueChange={setQuery}
          onSelect={(id) => {
            setQuery('')
            router.push(emailHref(Number(id)))
          }}
        >
          <SearchBar label="Search emails" placeholder="Search emails">
            <SearchBarLeading>
              <SearchIcon />
            </SearchBarLeading>
            <SearchBarTrailing>
              <button
                type="button"
                className="profile-button"
                aria-label="Accounts"
                aria-haspopup="dialog"
                onClick={() => setAccountsOpen(true)}
              >
                <Avatar account={currentAccount} size={32} />
              </button>
            </SearchBarTrailing>
          </SearchBar>
          {/* Reply's suggestions use 32 px avatars (matekit 0.2.0's --mk-list-item-avatar-size). */}
          <SearchView emptyLabel="No item found" className="search-suggestions">
            {results.map((email) => (
              <SearchSuggestion key={email.id} value={String(email.id)} textValue={email.subject}>
                <ListItemLeading variant="avatar">
                  <Avatar account={email.sender} size={32} />
                </ListItemLeading>
                <ListItemHeadline>{email.subject}</ListItemHeadline>
                <ListItemSupporting>{participants(email).map(fullName).join(', ')}</ListItemSupporting>
              </SearchSuggestion>
            ))}
          </SearchView>
        </Search>
      </TopAppBar>

      {selected.size > 0 && (
        <p className="selection-status" role="status">
          {selected.size} selected
        </p>
      )}

      <List variant="segmented" aria-label="Emails" className="email-list">
        {/* Drafts saved from the compose dialog (client state): opening one reopens compose. */}
        {drafts.map((draft) => (
          <ListItem key={draft.id} align="top" className="email-item">
            <ListItemLeading variant="avatar">
              <Avatar account={currentAccount} />
            </ListItemLeading>
            <ListItemOverline>Me · Just now · Draft</ListItemOverline>
            <ListItemHeadline>
              <ListItemAction aria-haspopup="dialog" onClick={() => openCompose(draft, draft.id)}>
                {draft.subject.trim() || '(No subject)'}
              </ListItemAction>
            </ListItemHeadline>
            {(draft.body.trim() || draft.to.trim()) && (
              <ListItemSupporting className="email-preview">{draft.body.trim() || `To: ${draft.to}`}</ListItemSupporting>
            )}
          </ListItem>
        ))}
        {emails.map((email) => {
          const isSelected = selected.has(email.id)
          return (
            <ListItem key={email.id} align="top" className="email-item">
              <ListItemLeading variant="avatar">
                {/* Reply's avatar that toggles the selection (a long press too in Reply; not on the
                    web, see docs). A checked ListItemCheckbox gives the item the selected look. */}
                <ListItemCheckbox
                  label={`Select "${email.subject}"`}
                  checked={isSelected}
                  onChange={() => toggle(email.id)}
                >
                  <Avatar account={email.sender} />
                </ListItemCheckbox>
              </ListItemLeading>
              <ListItemOverline>
                {email.sender.isCurrentAccount ? 'Me' : email.sender.firstName}
                {email.threads.length > 1 && ` (${email.threads.length})`} · {email.createdAt}
                {email.mailbox !== 'inbox' && ` · ${MAILBOX_LABEL[email.mailbox]}`}
              </ListItemOverline>
              <ListItemHeadline>
                <ListItemAction current={detailShown && email.id === openId} render={<Link href={emailHref(email.id)} />}>
                  {email.subject}
                </ListItemAction>
              </ListItemHeadline>
              {email.body && <ListItemSupporting className="email-preview">{email.body}</ListItemSupporting>}
              <ListItemTrailing>
                <StarToggle initial={!!email.isStarred} label={`Star "${email.subject}"`} />
              </ListItemTrailing>
            </ListItem>
          )
        })}
      </List>

      <AccountSheet open={accountsOpen} onClose={() => setAccountsOpen(false)} />
    </Pane>
  )
}
