/*
 * Sample accounts and emails for mk-mail. All names, addresses and texts are original (fictional
 * people on the reserved example.com domain). The SHAPE of the data follows the Compose Reply
 * sample (accounts, emails with a thread, attachments, starred and important flags, mailbox types,
 * an email with no body, a draft with no subject) so the UI exercises the same cases.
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
  avatar: AvatarId
  isCurrentAccount?: boolean
}

export interface Attachment {
  name: string
  /** Size label, e.g. "2.4 MB". */
  size: string
}

export interface Email {
  id: number
  sender: Account
  recipients: Account[]
  subject: string
  body: string
  attachments: Attachment[]
  isImportant?: boolean
  isStarred?: boolean
  mailbox: MailboxType
  createdAt: string
  threads: Email[]
}

export const fullName = (a: Account) => `${a.firstName} ${a.lastName}`.trim()
export const initials = (a: Account) => `${a.firstName[0] ?? ''}${a.lastName[0] ?? ''}`

export const userAccounts: Account[] = [
  { id: 1, firstName: 'Marisol', lastName: 'Quintero', email: 'marisol@example.com', avatar: '01', isCurrentAccount: true },
  { id: 2, firstName: 'Marisol', lastName: 'Q.', email: 'mq.work@example.com', avatar: '02' },
  { id: 3, firstName: 'Marisol', lastName: 'Quintero', email: 'marisol.q@example.org', avatar: '03' },
]

const contacts: Account[] = [
  { id: 4, firstName: 'Teodoro', lastName: 'Bianchi', email: 'teo.bianchi@example.com', avatar: '04' },
  { id: 5, firstName: 'Noemí', lastName: 'Arce', email: 'noemi.arce@example.com', avatar: '05' },
  { id: 6, firstName: 'Ilan', lastName: 'Okafor', email: 'ilan.okafor@example.com', avatar: '06' },
  { id: 7, firstName: 'Paz', lastName: 'Lindqvist', email: 'paz.l@example.com', avatar: '07' },
  { id: 8, firstName: 'Ramiro', lastName: 'Esposito', email: 'ramiro.e@example.com', avatar: '08' },
  { id: 9, firstName: 'Corner', lastName: 'Shop', email: 'orders@shop.example.com', avatar: '09' },
  { id: 10, firstName: 'Yuki', lastName: 'Fernández', email: 'yuki.f@example.com', avatar: '10' },
  { id: 11, firstName: 'Abril', lastName: 'Nakamura', email: 'abril.n@example.com', avatar: '11' },
  { id: 12, firstName: 'Dorian', lastName: 'Achterberg', email: 'dorian.a@example.com', avatar: '12' },
]

export const currentAccount: Account = userAccounts[0]!

function contact(id: number): Account {
  const found = contacts.find((c) => c.id === id)
  if (!found) throw new Error(`No contact with id ${id}`)
  return found
}

const me = [currentAccount]

const BODY = {
  release:
    'Build 2.3.0 passed review and is rolling out to the beta group this afternoon.\n\nTesters get a notification automatically. If you want to share the build with someone outside the group, the invite link is in the release notes.',
  recipe: 'Lemon tart for Friday? The curd takes ten minutes and the crust can be made tonight.',
  delivered: 'Your order was left at the front desk. Thanks for shopping with us!',
  noSubject: 'Hi,\n\nQuick question about the',
  picnic:
    'The forecast finally looks good for Sunday, so how about a picnic at the lake? I can bring bread, cheese and the folding chairs.\n\nIf you see Ramiro before then, ask him about the kayak he bought. Apparently it does not fit in his car.\n\nSee you soon,\n\nIlan',
  photos: 'A few shots from the mountain trail, the fog cleared just in time.',
  shipped:
    'Your order #4821 (ceramic teapot, two cups) is on its way.\n\nIt should arrive between Wednesday and Friday. If it has not arrived by Monday, reply to this email and we will track it down.\n\nThank you for your order!',
  reunion:
    'Hello everyone,\n\nI ran into Celia at the train station last week, first time in fifteen years! She is helping organize the class reunion in spring.\n\nThey are still missing contact details for half the class. If you can help, we are meeting at the café on Calle Ocho next Thursday to make a list and split the calls.',
  roadTrip:
    'I started sketching the route for the coast trip.\n\nDay one ends at the lighthouse town, which has a campsite right on the cliffs. Day two is the long drive inland to the hot springs. After that I left a gap on purpose: we can decide on the road, or you can fill it in, since you like having a plan. I added a shared map with a few pins so far.\n\nCan we talk tonight for ten minutes?',
  trial:
    'Plan your next walk with Trailmap: offline maps, elevation profiles and a weekly digest of routes near you.\n\nStart a free 30-day trial, no card needed.',
  prize: 'Congratulations! You have been chosen to receive a gift card. Confirm your details to claim it.',
}

const thread = (e: Omit<Email, 'threads' | 'recipients' | 'attachments'> & Partial<Pick<Email, 'attachments'>>): Email => ({
  recipients: me,
  attachments: [],
  threads: [],
  ...e,
})

const threads: Email[] = [
  thread({ id: 108, sender: contact(12), subject: 'Beta 2.3.0 is live', body: BODY.release, mailbox: 'trash', createdAt: '3 hours ago' }),
  thread({ id: 105, sender: contact(12), subject: 'Changes to your booking', body: '', mailbox: 'inbox', createdAt: '2 hours ago' }),
  thread({ id: 106, sender: contact(10), subject: 'Dessert idea', body: BODY.recipe, mailbox: 'sent', createdAt: '2 hours ago' }),
  thread({ id: 107, sender: contact(9), subject: 'Delivered', body: BODY.delivered, mailbox: 'inbox', createdAt: '2 hours ago' }),
  thread({ id: 109, sender: contact(10), subject: '(No subject)', body: BODY.noSubject, mailbox: 'drafts', createdAt: '3 hours ago' }),
  thread({ id: 101, sender: contact(6), subject: 'Picnic on Sunday?', body: BODY.picnic, mailbox: 'inbox', createdAt: '40 mins ago' }),
  thread({
    id: 102,
    sender: contact(5),
    subject: 'Photos from the trail',
    body: BODY.photos,
    attachments: [
      { name: 'ridge.jpg', size: '2.4 MB' },
      { name: 'fog.jpg', size: '1.9 MB' },
    ],
    isImportant: true,
    mailbox: 'inbox',
    createdAt: '1 hour ago',
  }),
]

// Reply shuffles each email's thread at random; a random order would differ between the build
// (server HTML) and the browser (hydration). A rotation by id gives each email its own order.
function threadFor(id: number): Email[] {
  const k = id % threads.length
  return [...threads.slice(k), ...threads.slice(0, k)]
}

type EmailSeed = Omit<Email, 'threads' | 'recipients' | 'mailbox' | 'attachments'> &
  Partial<Pick<Email, 'recipients' | 'mailbox' | 'attachments'>>

const seeds: EmailSeed[] = [
  { id: 0, sender: contact(9), subject: 'Your order has shipped', body: BODY.shipped, createdAt: '20 mins ago', isStarred: true },
  { id: 1, sender: contact(6), subject: 'Picnic on Sunday?', body: BODY.picnic, createdAt: '40 mins ago' },
  {
    id: 2,
    sender: contact(5),
    subject: 'Photos from the trail',
    body: BODY.photos,
    attachments: [
      { name: 'ridge.jpg', size: '2.4 MB' },
      { name: 'fog.jpg', size: '1.9 MB' },
      { name: 'summit.jpg', size: '3.1 MB' },
      { name: 'way-down.jpg', size: '2.2 MB' },
    ],
    isImportant: true,
    createdAt: '1 hour ago',
  },
  { id: 3, sender: contact(8), subject: 'Class reunion', body: BODY.reunion, createdAt: '2 hours ago', mailbox: 'sent' },
  { id: 4, sender: contact(11), recipients: [currentAccount, contact(8), contact(5)], subject: 'Coast trip', body: BODY.roadTrip, createdAt: '2 hours ago', isStarred: true },
  { id: 5, sender: contact(12), subject: 'Changes to your booking', body: '', createdAt: '2 hours ago' },
  { id: 6, sender: contact(10), subject: 'Dessert idea', body: BODY.recipe, createdAt: '2 hours ago', mailbox: 'sent' },
  { id: 7, sender: contact(9), subject: 'Delivered', body: BODY.delivered, createdAt: '2 hours ago' },
  { id: 8, sender: contact(12), subject: 'Beta 2.3.0 is live', body: BODY.release, createdAt: '3 hours ago', mailbox: 'trash' },
  { id: 9, sender: contact(10), subject: '(No subject)', body: BODY.noSubject, createdAt: '3 hours ago', mailbox: 'drafts' },
  { id: 10, sender: contact(4), subject: 'Try Trailmap free for 30 days', body: BODY.trial, createdAt: '3 hours ago', mailbox: 'trash' },
  { id: 11, sender: contact(7), subject: 'You won a gift card', body: BODY.prize, createdAt: '3 hours ago', mailbox: 'spam' },
]

// Like Reply, the inbox lists every email (it does not filter by mailbox).
export const emails: Email[] = seeds.map((s) => ({
  recipients: me,
  mailbox: 'inbox',
  attachments: [],
  ...s,
  threads: s.id === 0 ? threads : threadFor(s.id),
}))

export function getEmail(id: number): Email | undefined {
  return emails.find((e) => e.id === id)
}

/** Email paths are `/inbox/<id>/`. */
export const emailHref = (id: number) => `/inbox/${id}/`
