'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import {
  ArchiveIcon,
  Button,
  CloseIcon,
  DeleteIcon,
  IconButton,
  List,
  ListItem,
  ListItemAction,
  ListItemCheckbox,
  ListItemHeadline,
  ListItemLeading,
  ListItemOverline,
  ListItemSupporting,
  ListItemTrailing,
  MarkEmailUnreadIcon,
  MarkEmailReadIcon,
  Pane,
  Search,
  SearchBar,
  SearchBarLeading,
  SearchBarTrailing,
  SearchIcon,
  SearchSuggestion,
  SearchView,
  Tooltip,
  TopAppBar,
  TopAppBarActions,
  TopAppBarLeading,
  TopAppBarTitle,
  VisuallyHidden,
  usePaneScaffold,
  useSnackbar,
} from '@matekit/react'

import { Avatar } from '@/components/Avatar'
import { useCompose } from '@/components/compose/ComposeProvider'
import { useRouteSignal } from '@/components/RouteSignal'
import { currentAccount, emailHref, fullName, participants, type Email, type MailboxType } from '@/lib/data'

import { AccountSheet } from './AccountSheet'
import { useComposeFab } from './ComposeFabState'
import { useInboxStore } from './InboxStore'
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
 * account sheet are interaction state; which emails are read or still in the inbox comes from the
 * InboxStore (the layout's).
 *
 * While rows are selected, the list's top bar becomes the selection's (matekit's "Acting on the
 * selection" recipe, 0.5.0): clear, the count and Archive, Mark as read and Delete, each with an
 * Undo snackbar. Escape clears it.
 */
export function InboxListPane() {
  const router = useRouter()
  const pathname = usePathname()
  const snackbar = useSnackbar()
  const routeSignal = useRouteSignal()
  const store = useInboxStore()
  const { emails, homeId } = store
  const { openCompose, drafts } = useCompose()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<readonly number[]>([])
  const { setAtTop } = useComposeFab()
  const [accountsOpen, setAccountsOpen] = useState(false)
  const list = useRef<HTMLUListElement>(null)

  // The open email: the one in the URL; on "/" (two panes) Reply opens the first one. A row is
  // `current` only while the detail is in view (matekit 0.5.0): on a phone showing the list, none is.
  const openId = pathname?.startsWith('/inbox/') ? Number(pathname.split('/')[2]) : homeId
  const detailShown = usePaneScaffold()?.isShown('detail') ?? false

  // Opening a thread reads it (as in Direct Messages). Only when the open thread changes, so "Mark
  // as unread" on the open one sticks.
  const markRead = useRef(store.setRead)
  markRead.current = store.setRead
  useEffect(() => {
    if (detailShown && openId !== undefined) markRead.current([openId], true)
  }, [openId, detailShown])

  // Search: the text anywhere in the subject, a person's name or a message (UX review, finding 5;
  // Reply only matched the start of the subject or the name).
  const q = query.trim().toLowerCase()
  const results = q ? emails.filter((e) => matches(e, q)) : []

  const toggle = (id: number) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))

  // The bar's buttons leave with the selection: focus goes back to the list, not to the page.
  const finish = (update = () => {}, keepFocus = false) => {
    flushSync(() => {
      update()
      setSelected([])
    })
    if (!keepFocus) list.current?.querySelector('input')?.focus()
  }

  const allRead = selected.length > 0 && selected.every((id) => store.isRead(id))
  const count = (n: number, one: string, many: string) => (n === 1 ? one : `${n} ${many}`)

  const takeOut = (verb: 'archived' | 'deleted') => {
    const ids = selected
    const leavingOpen = detailShown && openId !== undefined && ids.includes(openId)
    // With the open thread gone, the detail moves to the next one still in the inbox.
    const next = leavingOpen ? emails.find((e) => !ids.includes(e.id)) : undefined
    let undo = () => {}
    finish(() => {
      undo = store.remove(ids)
    })
    const landing = next ? emailHref(next.id) : undefined
    if (landing) router.push(landing)
    void snackbar
      .show({
        message: count(ids.length, `Conversation ${verb}`, `conversations ${verb}`),
        action: 'Undo',
        signal: routeSignal(landing),
      })
      .then((result) => {
        if (result === 'action') undo()
      })
  }

  const toggleRead = () => {
    const ids = selected
    const read = !allRead
    let undo = () => {}
    finish(() => {
      undo = store.setRead(ids, read)
    })
    void snackbar
      .show({
        message: count(ids.length, `Marked as ${read ? 'read' : 'unread'}`, `marked as ${read ? 'read' : 'unread'}`),
        action: 'Undo',
        signal: routeSignal(),
      })
      .then((result) => {
        if (result === 'action') undo()
      })
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && selected.length > 0) finish(undefined, list.current?.contains(e.target as Node))
  }

  return (
    <Pane
      name="list"
      // matekit's landmark recipe: the list is the `main` when it is the scaffold's `pane` ("/").
      render={<section aria-labelledby="inbox-title" />}
      role={pathname?.startsWith('/inbox/') ? undefined : 'main'}
      onScroll={(e) => setAtTop(e.currentTarget.scrollTop < 8)}
      onKeyDown={onKeyDown}
    >
      <TopAppBar className="inbox-bar">
        <VisuallyHidden render={<h1 id="inbox-title" />}>Inbox</VisuallyHidden>
        {selected.length > 0 ? (
          <>
            <TopAppBarLeading>
              <Tooltip>
                <IconButton label="Clear selection" onClick={() => finish()}>
                  <CloseIcon />
                </IconButton>
              </Tooltip>
            </TopAppBarLeading>
            <TopAppBarTitle level={2}>{selected.length} selected</TopAppBarTitle>
            <TopAppBarActions>
              <Tooltip>
                <IconButton label="Archive" onClick={() => takeOut('archived')}>
                  <ArchiveIcon />
                </IconButton>
              </Tooltip>
              <Tooltip>
                <IconButton label={allRead ? 'Mark as unread' : 'Mark as read'} onClick={toggleRead}>
                  {allRead ? <MarkEmailUnreadIcon /> : <MarkEmailReadIcon />}
                </IconButton>
              </Tooltip>
              <Tooltip>
                <IconButton label="Delete" onClick={() => takeOut('deleted')}>
                  <DeleteIcon />
                </IconButton>
              </Tooltip>
            </TopAppBarActions>
          </>
        ) : (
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
            <SearchView emptyLabel={`No emails match "${query.trim()}". Try a name or a word from the message.`} className="search-suggestions">
              {results.map((email) => (
                <SearchSuggestion key={email.id} value={String(email.id)} textValue={email.subject}>
                  <ListItemLeading variant="avatar">
                    <Avatar account={email.sender} size={32} />
                  </ListItemLeading>
                  <ListItemHeadline>
                    <Highlight text={email.subject} q={q} />
                  </ListItemHeadline>
                  <ListItemSupporting>
                    <Highlight text={snippet(email, q)} q={q} />
                  </ListItemSupporting>
                </SearchSuggestion>
              ))}
            </SearchView>
          </Search>
        )}
      </TopAppBar>

      {/* Always in the page, so the count is announced as it changes (the recipe's live region). */}
      <VisuallyHidden role="status">{selected.length > 0 ? `${selected.length} selected` : ''}</VisuallyHidden>

      {/* Three stops per row (select, open, star) before the detail: a skip link for the keyboard,
          shown while focused (UX review, finding 9). Only when the detail is on screen. */}
      {detailShown && (
        <VisuallyHidden revealOnFocus className="skip-to-message">
          <Button variant="tonal" render={<a href="#email-detail" />}>
            Skip to message
          </Button>
        </VisuallyHidden>
      )}

      {/* Arrow keys between rows: with three stops per row, Tab alone takes 36 presses to cross 12 emails. */}
      <List arrowKeys variant="segmented" aria-label="Emails" className="email-list" ref={list}>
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
          const unread = !store.isRead(email.id)
          return (
            // Unread: the same rule as Direct Messages (data-unread, emphasized weight, on-surface).
            <ListItem key={email.id} align="top" className="email-item" data-unread={unread || undefined}>
              <ListItemLeading variant="avatar">
                {/* Reply's avatar that toggles the selection (a long press too in Reply; not on the
                    web, see docs). A checked ListItemCheckbox gives the item the selected look. */}
                <ListItemCheckbox
                  label={`Select "${email.subject}"`}
                  checked={selected.includes(email.id)}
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
                  {unread && <VisuallyHidden>, unread</VisuallyHidden>}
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

function matches(email: Email, q: string): boolean {
  return (
    email.subject.toLowerCase().includes(q) ||
    participants(email).some((p) => fullName(p).toLowerCase().includes(q)) ||
    email.threads.some((m) => m.body.toLowerCase().includes(q))
  )
}

/** What a result shows under the subject: the newest message that matches, from a little before the match. */
function snippet(email: Email, q: string): string {
  const hit = [...email.threads].reverse().find((m) => m.body.toLowerCase().includes(q))
  if (!hit) return participants(email).map(fullName).join(', ')
  const text = hit.body.replace(/\s+/g, ' ')
  const at = text.toLowerCase().indexOf(q)
  const start = Math.max(0, text.lastIndexOf(' ', Math.max(0, at - 24)))
  return (start > 0 ? '…' : '') + text.slice(start).trimStart()
}

/** The text with each match of `q` in a <mark>. */
function Highlight({ text, q }: { text: string; q: string }) {
  if (!q) return text
  const parts: ReactNode[] = []
  const lower = text.toLowerCase()
  let from = 0
  for (let at = lower.indexOf(q); at !== -1; at = lower.indexOf(q, from)) {
    if (at > from) parts.push(text.slice(from, at))
    parts.push(
      <mark key={at} className="search-match">
        {text.slice(at, at + q.length)}
      </mark>,
    )
    from = at + q.length
  }
  parts.push(text.slice(from))
  return parts
}
