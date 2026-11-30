'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import {
  EditIcon,
  ExtendedFab,
  List,
  ListItem,
  ListItemAction,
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
} from '@matekit/react'

import { Avatar } from '@/components/Avatar'
import { useCompose } from '@/components/compose/ComposeProvider'
import { currentAccount, emailHref, fullName, participants, type Email, type MailboxType } from '@/lib/data'

import { AccountSheet } from './AccountSheet'
import { SelectAvatar } from './SelectAvatar'
import { StarToggle } from '../StarToggle'

const MAILBOX_LABEL: Record<MailboxType, string> = {
  inbox: 'Inbox',
  drafts: 'Draft',
  sent: 'Sent',
  spam: 'Spam',
  trash: 'Trash',
}

/**
 * Reply's ReplyEmailList: the docked search bar and the list of emails, plus the extended FAB that
 * Reply shows only with the bottom navigation bar. Client component: search text, multi-selection,
 * the FAB collapsing on scroll and the account sheet are interaction state. The emails come from
 * the server layout as props.
 */
export function InboxListPane({ emails }: { emails: Email[] }) {
  const router = useRouter()
  const pathname = usePathname()
  const { openCompose, drafts } = useCompose()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<ReadonlySet<number>>(new Set())
  const [atTop, setAtTop] = useState(true)
  const [accountsOpen, setAccountsOpen] = useState(false)

  // The open email: the one in the URL; on "/" (two panes) Reply opens the first one.
  const openId = pathname?.startsWith('/inbox/') ? Number(pathname.split('/')[2]) : emails[0]?.id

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
        <h1 id="inbox-title" className="visually-hidden">
          Inbox
        </h1>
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
          <SearchView emptyLabel="No item found">
            {results.map((email) => (
              <SearchSuggestion key={email.id} value={String(email.id)} textValue={email.subject}>
                <ListItemLeading variant="avatar">
                  <Avatar account={email.sender} />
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
            <ListItem key={email.id} align="top" className="email-item" data-selected={isSelected || undefined}>
              <ListItemLeading variant="avatar">
                <SelectAvatar account={email.sender} selected={isSelected} onToggle={() => toggle(email.id)} />
              </ListItemLeading>
              <ListItemOverline>
                {email.sender.isCurrentAccount ? 'Me' : email.sender.firstName}
                {email.threads.length > 1 && ` (${email.threads.length})`} · {email.createdAt}
                {email.mailbox !== 'inbox' && ` · ${MAILBOX_LABEL[email.mailbox]}`}
              </ListItemOverline>
              <ListItemHeadline>
                <ListItemAction current={email.id === openId} render={<Link href={emailHref(email.id)} />}>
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

      {/* Only with the navigation bar (compact width or height); the rail has its own FAB. */}
      <div className="compose-fab-slot">
        <ExtendedFab color="tertiary-container" expanded={atTop} onClick={() => openCompose()}>
          <EditIcon />
          Compose
        </ExtendedFab>
      </div>

      <AccountSheet open={accountsOpen} onClose={() => setAccountsOpen(false)} />
    </Pane>
  )
}
