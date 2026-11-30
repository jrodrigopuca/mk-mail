/*
 * Sample conversations for Direct Messages. Original texts, same people as the inbox, continuing
 * their threads where it is natural (the picnic, the coast trip, the trail photos, the tent).
 *
 * Deterministic, like lib/data.ts: days and clock times are fixed strings (no Date), so the HTML
 * rendered at build time matches what React hydrates.
 */
import { currentAccount, people, type Account } from './data'

const { abril, ilan, noemi, paz, ramiro, teo, yuki } = people
const me = currentAccount

export interface ChatMessage {
  id: string
  from: Account
  /** Day label, used for the date separators: "Monday", "Yesterday", "Today". */
  day: string
  /** Clock time, e.g. "9:41 AM". */
  time: string
  text: string
}

export interface Chat {
  id: string
  /** The chat's name: the other person's name, or the group's. */
  title: string
  /** Everyone except the signed-in user. */
  members: Account[]
  isGroup: boolean
  messages: ChatMessage[]
  /** Messages from others the user has not read yet (the list's badge). */
  unread: number
  /** Whether the others have read the user's last message (the "Read" receipt). */
  readByOthers: boolean
  /**
   * Someone typing when the chat is opened, and what they send a moment later (the demo of an
   * incoming message). Only one chat has it.
   */
  typing?: { who: Account; arrives: string }
  /** Smart replies offered above the composer, until the user sends something. */
  suggestions: string[]
}

type Line = [from: Account, day: string, time: string, text: string]

function chat(id: string, title: string, members: Account[], lines: Line[], rest: Omit<Chat, 'id' | 'title' | 'members' | 'isGroup' | 'messages'>): Chat {
  return {
    id,
    title,
    members,
    isGroup: members.length > 1,
    messages: lines.map(([from, day, time, text], i) => ({ id: `${id}-${i + 1}`, from, day, time, text })),
    ...rest,
  }
}

export const chats: Chat[] = [
  chat(
    'coast-crew',
    'Coast crew',
    [abril, ramiro, noemi],
    [
      [abril, 'Yesterday', '8:02 PM', 'Route v2 is in the email thread. Friday at one, lunch at the lighthouse.'],
      [ramiro, 'Yesterday', '8:10 PM', 'The van is booked from Friday morning to Sunday night.'],
      [ramiro, 'Yesterday', '8:11 PM', 'It fits four people and the bags, not the kayak.'],
      [noemi, 'Yesterday', '8:30 PM', 'Nobody is bringing the kayak 😅'],
      [me, 'Yesterday', '9:15 PM', 'Campsite booked for Friday and Saturday, pitches 14 and 15.'],
      [abril, 'Today', '9:03 AM', 'Amazing. Who has a camping stove?'],
      [noemi, 'Today', '9:05 AM', 'I do, and a small pot. No pan though.'],
      [ramiro, 'Today', '9:20 AM', 'I can bring a pan and the cooler.'],
      [abril, 'Today', '9:22 AM', 'Then we are only missing a plan for day three.'],
      [abril, 'Today', '9:22 AM', 'Marisol, you are the planner. No pressure.'],
    ],
    {
      unread: 5,
      readByOthers: true,
      suggestions: ['On it!', 'Hot springs again?', 'Let me think about it'],
    },
  ),
  chat(
    'ilan',
    'Ilan Okafor',
    [ilan],
    [
      [ilan, 'Yesterday', '6:40 PM', 'Still on for Sunday at 11?'],
      [me, 'Yesterday', '6:52 PM', 'Yes! Chairs and lemonade are ready.'],
      [ilan, 'Today', '10:15 AM', 'Ramiro says the kayak does not fit in his car.'],
      [ilan, 'Today', '10:16 AM', 'I might have a roof rack somewhere. Checking the garage.'],
    ],
    {
      unread: 2,
      readByOthers: true,
      typing: { who: ilan, arrives: 'Found it! It even has the straps.' },
      suggestions: ['Great news', 'Need a hand?', 'See you Sunday'],
    },
  ),
  chat(
    'noemi',
    'Noemí Arce',
    [noemi],
    [
      [me, 'Yesterday', '4:05 PM', 'The newsletter went out with your summit photo on the cover.'],
      [noemi, 'Yesterday', '4:20 PM', 'I saw it! My mother has already printed two copies.'],
      [me, 'Yesterday', '4:22 PM', 'Ha, a framed copy is next.'],
      [me, 'Today', '8:47 AM', 'The club asked if you would lead the October walk.'],
    ],
    { unread: 0, readByOthers: true, suggestions: ['No rush', 'Coffee this week?'] },
  ),
  chat(
    'paz',
    'Paz Lindqvist',
    [paz],
    [
      [me, 'Yesterday', '7:30 PM', 'Can I pick up the tent on Thursday after work?'],
      [paz, 'Yesterday', '7:41 PM', 'Thursday works. I will leave the garage open until eight.'],
      [paz, 'Yesterday', '7:42 PM', 'The poles are in the green bag, the pegs in the small one.'],
      [me, 'Yesterday', '7:45 PM', 'Thank you! I will bring it back clean.'],
    ],
    { unread: 0, readByOthers: false, suggestions: ['See you Thursday', 'Thanks again!'] },
  ),
  chat(
    'yuki',
    'Yuki Fernández',
    [yuki],
    [
      [yuki, 'Monday', '9:12 PM', 'The lemon curd set perfectly.'],
      [yuki, 'Monday', '9:12 PM', 'Bring the berries early so they do not get squashed.'],
      [me, 'Monday', '9:30 PM', 'Raspberries or blueberries?'],
      [yuki, 'Monday', '9:31 PM', 'Both. Always both.'],
    ],
    { unread: 1, readByOthers: true, suggestions: ['Both it is', 'Can I help with anything else?'] },
  ),
  chat(
    'teo',
    'Teodoro Bianchi',
    [teo],
    [
      [teo, 'Monday', '11:02 AM', 'Did you mean to send me half an email? It stops at "about the".'],
      [me, 'Monday', '11:20 AM', 'Oops, it is still a draft. About the book club: is it this Wednesday or next?'],
      [teo, 'Monday', '11:24 AM', 'Next Wednesday, at my place. Bring the second half read!'],
    ],
    { unread: 0, readByOthers: true, suggestions: ['Will do', 'Which chapter are we on?'] },
  ),
]

export function getChat(id: string): Chat | undefined {
  return chats.find((c) => c.id === id)
}

/** Chat paths are `/messages/<id>/`. */
export const chatHref = (id: string) => `/messages/${id}/`
