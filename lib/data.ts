/*
 * Sample accounts and conversations for mk-mail. All people, addresses and texts are original
 * (fictional, on the reserved example.com/.net domains). Each inbox entry is a real thread: its
 * messages share the subject, alternate between its participants and are ordered by time.
 *
 * The cases follow the Compose Reply sample so the UI exercises the same things: starred and
 * important threads, attachments, a message without body, a draft with no subject, every mailbox
 * type, automated senders, a group thread (Reply All) and a long body.
 *
 * Deterministic on purpose: the HTML rendered at build time must match what React hydrates, so
 * times are fixed "minutes ago" values, not clocks or random orders.
 */

export type MailboxType = 'inbox' | 'drafts' | 'sent' | 'spam' | 'trash'

/** Avatar files in `public/avatars/avatar-01.svg` … `avatar-12.svg`. */
export type AvatarId =
  | '01' | '02' | '03' | '04' | '05' | '06' | '07' | '08' | '09' | '10' | '11' | '12'

export interface Account {
  id: number
  firstName: string
  lastName: string
  email: string
  /** The avatar file, or `null` to show only the initials (an unknown sender). */
  avatar: AvatarId | null
  isCurrentAccount?: boolean
}

export interface Attachment {
  name: string
  /** Size label, e.g. "2.4 MB". */
  size: string
}

/** One message of a thread. */
export interface Message {
  id: number
  sender: Account
  recipients: Account[]
  body: string
  attachments: Attachment[]
  /** When it was sent, by the app's one rule (see `formatTime`): "20 min ago", "8:40 AM", "Yesterday". */
  createdAt: string
}

/**
 * An inbox entry: a thread. `sender`, `body` and `createdAt` are those of its latest message (what
 * the list shows); `threads` holds every message, oldest first (Reply's field name).
 */
export interface Email {
  id: number
  subject: string
  mailbox: MailboxType
  isStarred?: boolean
  isImportant?: boolean
  /** Whether the user has read the thread (the list shows unread ones in bold, like Direct Messages). */
  isRead: boolean
  sender: Account
  recipients: Account[]
  body: string
  createdAt: string
  threads: Message[]
}

export const fullName = (a: Account) => `${a.firstName} ${a.lastName}`.trim()
export const initials = (a: Account) =>
  a.lastName ? `${a.firstName[0] ?? ''}${a.lastName[0] ?? ''}` : a.firstName.slice(0, 2)

export const userAccounts: Account[] = [
  { id: 1, firstName: 'Marisol', lastName: 'Quintero', email: 'marisol@example.com', avatar: '01', isCurrentAccount: true },
  { id: 2, firstName: 'Marisol', lastName: 'Q.', email: 'mq.work@example.com', avatar: '02' },
  { id: 3, firstName: 'Marisol', lastName: 'Quintero', email: 'marisol.q@example.org', avatar: '03' },
]

export const currentAccount: Account = userAccounts[0]!

// People keep the avatars they had; 11 (the mate mark) and 12 (the geometric persona) are the
// team and automated accounts, as public/avatars/README.md suggests.
const teo: Account = { id: 4, firstName: 'Teodoro', lastName: 'Bianchi', email: 'teo.bianchi@example.com', avatar: '04' }
const noemi: Account = { id: 5, firstName: 'Noemí', lastName: 'Arce', email: 'noemi.arce@example.com', avatar: '05' }
const ilan: Account = { id: 6, firstName: 'Ilan', lastName: 'Okafor', email: 'ilan.okafor@example.com', avatar: '06' }
const paz: Account = { id: 7, firstName: 'Paz', lastName: 'Lindqvist', email: 'paz.l@example.com', avatar: '07' }
const ramiro: Account = { id: 8, firstName: 'Ramiro', lastName: 'Esposito', email: 'ramiro.e@example.com', avatar: '08' }
const abril: Account = { id: 9, firstName: 'Abril', lastName: 'Nakamura', email: 'abril.n@example.com', avatar: '09' }
const yuki: Account = { id: 10, firstName: 'Yuki', lastName: 'Fernández', email: 'yuki.f@example.com', avatar: '10' }
const shop: Account = { id: 11, firstName: 'Corner Shop', lastName: '', email: 'orders@shop.example.com', avatar: '11' }
const stayfinder: Account = { id: 12, firstName: 'Stayfinder', lastName: '', email: 'no-reply@stayfinder.example.com', avatar: '12' }
const prizes: Account = { id: 13, firstName: 'Prize', lastName: 'Center', email: 'winner@prizes.example.net', avatar: null }

const me = currentAccount

/**
 * The sample's "now": Wednesday, 10:40 AM (Direct Messages has messages up to 10:16 AM today, and
 * "Monday" two days back). A fixed clock keeps the build's HTML equal to what React hydrates.
 */
const NOW_MINUTES = 10 * 60 + 40
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const
const TODAY = 3 // Wednesday

/**
 * The one time rule of the app (UX review, B8): relative up to an hour ("20 min ago"), then the time
 * of day ("8:40 AM"), "Yesterday", and the weekday for older days.
 */
export function formatTime(minutesAgo: number): string {
  if (minutesAgo < 60) return `${minutesAgo} min ago`
  if (minutesAgo <= NOW_MINUTES) {
    const at = NOW_MINUTES - minutesAgo
    const h = Math.floor(at / 60)
    const m = at % 60
    return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
  }
  const days = Math.ceil((minutesAgo - NOW_MINUTES) / (24 * 60))
  if (days === 1) return 'Yesterday'
  return days < 7 ? WEEKDAYS[(TODAY - days + 7) % 7]! : 'Last week'
}

interface MessageSeed {
  from: Account
  to: Account[]
  /** Minutes before now; must decrease along the thread. */
  at: number
  body: string
  attachments?: Attachment[]
}

interface ThreadSeed {
  id: number
  subject: string
  mailbox?: MailboxType
  isStarred?: boolean
  isImportant?: boolean
  /** Unread threads (the rest start read). */
  unread?: boolean
  messages: MessageSeed[]
}

const seeds: ThreadSeed[] = [
  {
    id: 0,
    subject: 'Your order has shipped',
    unread: true,
    isStarred: true,
    messages: [
      {
        from: shop,
        to: [me],
        at: 26 * 60,
        body: 'Thanks for your order #4821: one ceramic teapot and two cups.\n\nWe will email you again as soon as it ships. Your receipt is attached.',
        attachments: [{ name: 'receipt-4821.pdf', size: '84 KB' }],
      },
      { from: me, to: [shop], at: 25 * 60, body: 'Hi! Could you gift-wrap the teapot? It is a birthday present.' },
      { from: shop, to: [me], at: 23 * 60, body: 'Of course. We added gift wrap and left the price off the packing slip.' },
      {
        from: shop,
        to: [me],
        at: 20,
        body: 'Good news: order #4821 is on its way, gift-wrapped as requested.\n\nIt should arrive between Wednesday and Friday. If it has not arrived by Monday, reply to this email and we will track it down.',
      },
    ],
  },
  {
    id: 1,
    subject: 'Picnic on Sunday?',
    unread: true,
    messages: [
      { from: ilan, to: [me], at: 3 * 60, body: 'The forecast finally looks good for Sunday. Picnic at the lake? I can bring bread and cheese.' },
      { from: me, to: [ilan], at: 3 * 60 - 10, body: 'Yes, please! North shore or the beach by the boathouse?' },
      { from: ilan, to: [me], at: 2 * 60, body: 'North shore, it is quieter. Meet at 11 by the pier?' },
      { from: me, to: [ilan], at: 70, body: 'Perfect. I will bring the folding chairs and lemonade. Is Ramiro coming?' },
      { from: ilan, to: [me], at: 40, body: 'He is, and he is bringing the new kayak. Apparently it does not fit in his car, so we will see.' },
    ],
  },
  {
    id: 2,
    subject: 'Photos from the trail',
    unread: true,
    isImportant: true,
    messages: [
      {
        from: noemi,
        to: [me],
        at: 100,
        body: 'A few shots from Saturday. The fog cleared just in time at the top.',
        attachments: [
          { name: 'ridge.jpg', size: '2.4 MB' },
          { name: 'fog-lifting.jpg', size: '1.9 MB' },
          { name: 'summit.jpg', size: '3.1 MB' },
        ],
      },
      { from: me, to: [noemi], at: 80, body: 'These are beautiful. Could I use the summit one for the hiking club newsletter?' },
      {
        from: noemi,
        to: [me],
        at: 60,
        body: 'Of course! Here is the full-size version, it prints better.',
        attachments: [{ name: 'summit-full-size.jpg', size: '8.7 MB' }],
      },
    ],
  },
  {
    id: 3,
    subject: 'Class reunion',
    mailbox: 'sent',
    messages: [
      {
        from: ramiro,
        to: [me],
        at: 5 * 60,
        body: 'I ran into Celia at the train station last week, first time in fifteen years! She is helping organize the class reunion in spring.\n\nThey are still missing contact details for half the class. Could you help with some calls?',
      },
      { from: me, to: [ramiro], at: 4 * 60, body: 'Happy to. I can call ten people. Can you send me the list?' },
      {
        from: ramiro,
        to: [me],
        at: 3 * 60,
        body: 'Here it is. I marked your ten in yellow.',
        attachments: [{ name: 'reunion-contacts.xlsx', size: '36 KB' }],
      },
      { from: me, to: [ramiro], at: 2 * 60, body: 'Got it. I will start tonight and update the sheet as I go.' },
    ],
  },
  {
    id: 4,
    subject: 'Coast trip',
    unread: true,
    isStarred: true,
    messages: [
      {
        from: abril,
        to: [me, ramiro, noemi],
        at: 26 * 60 + 30,
        body: 'I started sketching the route for the coast trip, so here is a first plan to argue about.\n\nDay one: we leave the city early, stop for lunch in the fishing village with the blue harbor, and end the day at the lighthouse town. There is a campsite right on the cliffs there, with showers and a small shop, and the sunset view is supposed to be the best on the whole coast.\n\nDay two: the long drive inland to the hot springs, about four hours with breaks. The springs are open until ten at night, and there are cabins nearby if anyone is tired of tents by then.\n\nDay three: I left it empty on purpose. We can decide on the road, or someone who likes having a plan (looking at you, Marisol) can fill it in.\n\nThe route is attached. Tell me what you think, and especially which days you can make.',
        attachments: [{ name: 'coast-route.pdf', size: '1.2 MB' }],
      },
      { from: ramiro, to: [abril, me, noemi], at: 24 * 60, body: 'I am in for days one and two. I cannot leave before Friday noon, though.' },
      { from: noemi, to: [abril, me, ramiro], at: 20 * 60, body: 'Hot springs, yes! Should we book the campsite now? Weekends fill up fast in summer.' },
      { from: me, to: [abril, ramiro, noemi], at: 6 * 60, body: 'I will book the campsite for Friday and Saturday. Abril, how many tents do we need?' },
      {
        from: abril,
        to: [me, ramiro, noemi],
        at: 4 * 60,
        body: 'Three tents. I updated the route: we leave Friday at one so Ramiro can come, with the lunch stop moved to the lighthouse.',
        attachments: [{ name: 'coast-route-v2.pdf', size: '1.3 MB' }],
      },
      { from: ramiro, to: [abril, me, noemi], at: 2 * 60, body: 'Looks good. I can drive, the van fits four and the bags.' },
    ],
  },
  {
    id: 5,
    subject: 'Changes to your booking',
    // An automated notice with no text: the case of a message without body.
    messages: [{ from: stayfinder, to: [me], at: 2 * 60 + 10, body: '' }],
  },
  {
    id: 6,
    subject: 'Dessert idea',
    messages: [
      { from: yuki, to: [me], at: 2 * 60 + 40, body: 'Lemon tart for Friday? The curd takes ten minutes and I can make the crust tonight.' },
      { from: me, to: [yuki], at: 2 * 60 + 20, body: 'Yes! I will bring berries for the top.' },
    ],
  },
  {
    id: 7,
    subject: 'Delivered: order #4790',
    messages: [{ from: shop, to: [me], at: 3 * 24 * 60, body: 'Your order #4790 (loose-leaf sampler) was left at the front desk. Enjoy!' }],
  },
  {
    id: 8,
    subject: 'Weekend deals near the coast',
    mailbox: 'trash',
    messages: [
      {
        from: stayfinder,
        to: [me],
        at: 2 * 24 * 60,
        body: 'Cabins and campsites near the coast from 25% off this weekend. Prices shown include taxes.',
      },
    ],
  },
  {
    id: 9,
    subject: '(No subject)',
    mailbox: 'drafts',
    messages: [{ from: me, to: [teo], at: 3 * 60, body: 'Hi Teo,\n\nQuick question about the' }],
  },
  {
    id: 10,
    subject: 'Tent for the coast trip',
    messages: [
      { from: me, to: [paz], at: 5 * 60 + 30, body: 'Hi Paz, could I borrow your two-person tent the weekend after next?' },
      { from: paz, to: [me], at: 4 * 60 + 45, body: 'Sure. It is in the garage, the poles are in the green bag. Pick it up any evening.' },
    ],
  },
  {
    id: 11,
    subject: 'You won a gift card',
    mailbox: 'spam',
    messages: [
      { from: prizes, to: [me], at: 4 * 24 * 60, body: 'Congratulations! You have been chosen to receive a gift card. Confirm your details to claim it.' },
    ],
  },
]

let nextMessageId = 100

function build(seed: ThreadSeed): Email {
  if (seed.messages.length === 0) throw new Error(`Thread ${seed.id} has no messages`)
  for (let i = 1; i < seed.messages.length; i++) {
    if (seed.messages[i]!.at >= seed.messages[i - 1]!.at) {
      throw new Error(`Thread ${seed.id}: message ${i} is not later than the one before`)
    }
  }
  const threads: Message[] = seed.messages.map((m) => ({
    id: nextMessageId++,
    sender: m.from,
    recipients: m.to,
    body: m.body,
    attachments: m.attachments ?? [],
    createdAt: formatTime(m.at),
  }))
  const latest = threads[threads.length - 1]!
  return {
    id: seed.id,
    subject: seed.subject,
    mailbox: seed.mailbox ?? 'inbox',
    ...(seed.isStarred ? { isStarred: true } : {}),
    ...(seed.isImportant ? { isImportant: true } : {}),
    isRead: !seed.unread,
    sender: latest.sender,
    recipients: latest.recipients,
    body: latest.body,
    createdAt: latest.createdAt,
    threads,
  }
}

// Like Reply, the inbox lists every thread (it does not filter by mailbox), newest first.
const latestAt = (s: ThreadSeed) => s.messages[s.messages.length - 1]!.at
export const emails: Email[] = [...seeds].sort((a, b) => latestAt(a) - latestAt(b)).map(build)

export function getEmail(id: number): Email | undefined {
  return emails.find((e) => e.id === id)
}

/** Everyone in a thread except the signed-in user, in order of appearance. */
export function participants(email: Email): Account[] {
  const seen = new Map<number, Account>()
  for (const m of email.threads) {
    for (const a of [m.sender, ...m.recipients]) if (!a.isCurrentAccount) seen.set(a.id, a)
  }
  return [...seen.values()]
}

/** Email paths are `/inbox/<id>/`. */
export const emailHref = (id: number) => `/inbox/${id}/`

/** The people in the sample data, for the other destinations (Direct Messages). */
export const people = { teo, noemi, ilan, paz, ramiro, abril, yuki } as const
