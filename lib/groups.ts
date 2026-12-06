/*
 * Sample groups for the Groups section: the same people and plans as the inbox, the chats and the
 * articles (the coast trip, the hiking club newsletter, the book club, the lemon tart). Original
 * texts, deterministic (fixed time labels).
 */
import { currentAccount, people, type Account } from './data'

const { abril, ilan, noemi, paz, ramiro, teo, yuki } = people
const me = currentAccount

export type NotifyLevel = 'all' | 'highlights' | 'none'

export interface GroupPost {
  id: string
  author: Account
  /** Fixed label, by the inbox's time rule (lib/data.ts, `formatTime`: "now" is 10:40 AM). */
  time: string
  text: string
}

export interface Group {
  id: string
  name: string
  about: string
  /** Members, the signed-in user included when joined. */
  members: Account[]
  /** Whether the user is a member in the sample data (Joined vs Discover). */
  joined: boolean
  /** New posts since the last visit (the card's badge); only for joined groups. */
  unread: number
  posts: GroupPost[]
  /** The user's notification level for this group, when joined. */
  notify: NotifyLevel
}

type Post = [author: Account, time: string, text: string]

function group(id: string, name: string, about: string, members: Account[], joined: boolean, unread: number, notify: NotifyLevel, posts: Post[]): Group {
  return {
    id,
    name,
    about,
    members: joined ? [me, ...members] : members,
    joined,
    unread: joined ? unread : 0,
    notify,
    posts: posts.map(([author, time, text], i) => ({ id: `${id}-${i + 1}`, author, time, text })),
  }
}

export const groups: Group[] = [
  group(
    'coast-crew',
    'Coast crew',
    'Planning the coast trip: route, campsite, who brings what. Three days, one van, no kayak.',
    [abril, ramiro, noemi],
    true,
    3,
    'all',
    [
      [abril, '8:40 AM', 'Route v2 is up: we leave Friday at one and have lunch at the lighthouse.'],
      [ramiro, '8:40 AM', 'Van booked from Friday morning. I can drive both ways.'],
      [noemi, '9:40 AM', 'I am bringing the stove and a small pot. Someone needs a pan.'],
      [me, '45 min ago', 'Campsite booked for Friday and Saturday, pitches 14 and 15.'],
    ],
  ),
  group(
    'hiking-club',
    'Hiking club',
    'Monthly walks around the city. The newsletter goes out the week before each walk.',
    [noemi, paz, ilan, teo],
    true,
    1,
    'highlights',
    [
      [noemi, 'Yesterday', 'The October walk: the ridge loop, eight kilometers, meeting at the north trailhead at nine.'],
      [paz, 'Yesterday', 'I can lend two tents if anyone wants to stay overnight.'],
      [me, '5:40 AM', 'The newsletter is out, with Noemí’s summit photo on the cover.'],
      [ilan, '7:40 AM', 'Count me in. Bringing bread for everyone.'],
    ],
  ),
  group(
    'book-club',
    'Wednesday book club',
    'One book a month, read in two halves. We meet at Teodoro’s place on the last Wednesday.',
    [teo, yuki],
    true,
    0,
    'highlights',
    [
      [teo, 'Monday', 'Next Wednesday at my place. Bring the second half read!'],
      [yuki, 'Monday', 'I will bring a lemon tart. Fair warning: it has berries.'],
    ],
  ),
  group(
    'weekend-bakers',
    'Weekend bakers',
    'Recipes that fit in a Saturday morning, and photos of how they actually turned out.',
    [yuki, paz],
    false,
    0,
    'all',
    [
      [yuki, 'Saturday', 'Lemon curd tip: stir constantly and take it off the heat a little early.'],
      [paz, 'Saturday', 'My crust shrank again. Chilling it longer this time.'],
    ],
  ),
  group(
    'north-shore-swimmers',
    'North shore swimmers',
    'Early swims at the lake while the water is still warm. Meet at the pier.',
    [ilan, ramiro],
    false,
    0,
    'all',
    [
      [ilan, 'Sunday', 'Water was cold but clear. Same time next week?'],
      [ramiro, 'Sunday', 'Only if nobody mentions the kayak.'],
    ],
  ),
  group(
    'photo-walks',
    'Photo walks',
    'Slow walks with a camera: fog, harbors, markets. Everyone shares one photo afterwards.',
    [noemi, teo, abril],
    false,
    0,
    'all',
    [
      [noemi, 'Last week', 'Next walk: the harbor at sunrise. Bring a warm layer and patience.'],
      [abril, 'Last week', 'The blue boats are back in the harbor, perfect timing.'],
    ],
  ),
]

export function getGroup(id: string): Group | undefined {
  return groups.find((g) => g.id === id)
}

export const groupHref = (id: string) => `/groups/${id}/`
export const groupAboutHref = (id: string) => `/groups/${id}/about/`

/** Everyone in the sample, for "Invite". */
export const INVITABLE: Account[] = [abril, ilan, noemi, paz, ramiro, teo, yuki]
