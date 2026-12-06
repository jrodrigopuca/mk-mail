/*
 * Sample articles for the Articles section. Original texts by mk-mail's people, on what they talk
 * about elsewhere in the app (the trail photos, the coast trip, the lemon tart, the book club, the
 * borrowed tent). Deterministic: no dates computed at runtime, fixed covers.
 */
import type { ShapeName } from '@matekit/react'

import { currentAccount, people, type Account } from './data'

const { abril, ilan, noemi, paz, ramiro, teo, yuki } = people

export type Topic = 'Outdoors' | 'Food' | 'Travel' | 'Books' | 'Photography'
export const TOPICS: readonly Topic[] = ['Outdoors', 'Travel', 'Food', 'Photography', 'Books']

/** Abstract cover art: matekit Expressive shapes on a tonal color role (no photos). */
export interface Cover {
  /** Color role pair for the background and the shapes, e.g. "tertiary". */
  tone: 'primary' | 'secondary' | 'tertiary'
  shapes: [ShapeName, ShapeName, ShapeName]
}

export interface Article {
  slug: string
  title: string
  /** One line for the cards. */
  summary: string
  author: Account
  topic: Topic
  /** Fixed date label. */
  date: string
  minutes: number
  featured?: boolean
  cover: Cover
  /** Paragraphs. A paragraph starting with "## " is a subheading. */
  body: string[]
}

export const articles: Article[] = [
  {
    slug: 'chasing-fog-on-the-ridge',
    title: 'Chasing fog on the ridge',
    summary: 'Why the best mountain photos happen in the twenty minutes nobody waits for.',
    author: noemi,
    topic: 'Photography',
    date: 'Nov 28',
    minutes: 4,
    featured: true,
    cover: { tone: 'tertiary', shapes: ['cookie-9-sided', 'arch', 'pill'] },
    body: [
      'Most people reach the top, take the photo and start down. The fog is still sitting on the valley, the light is flat, and the picture looks like every other summit picture.',
      'Wait. Fog on a ridge moves with the sun: as the slope warms, the air rises and the cloud tears open from the bottom. For a few minutes you get layers, edges and light coming through.',
      '## What to bring',
      'A warm layer, because waiting is cold. A snack, because waiting is long. A lens a little longer than you think you need: the interesting shapes are far away.',
      'And a friend who does not mind standing still. Mine read a whole chapter on a rock while I took forty versions of the same view. The one I kept is on the club newsletter.',
    ],
  },
  {
    slug: 'a-coast-route-with-a-blank-day',
    title: 'A coast route with a blank day',
    summary: 'Plan two days carefully, leave the third empty, and let the road decide.',
    author: abril,
    topic: 'Travel',
    date: 'Nov 27',
    minutes: 5,
    featured: true,
    cover: { tone: 'primary', shapes: ['sunny', 'semi-circle', 'oval'] },
    body: [
      'Every trip I plan has one empty day on purpose. Not a lazy day: an open one, decided on the road with whatever the first two days taught us.',
      '## Day one: the lighthouse',
      'Leave after lunch on Friday so nobody has to take a day off. Stop at the harbor with the blue boats, then drive the last hour along the cliffs and pitch the tents before sunset.',
      '## Day two: inland',
      'Four hours to the hot springs, with breaks. The springs stay open late, so there is no rush. Book the campsite early: summer weekends fill up.',
      '## Day three: blank',
      'Tide pools in the morning, if the tide agrees. A market after lunch, if there is one. If not, a long breakfast and the slow road home.',
    ],
  },
  {
    slug: 'lemon-tart-in-ten-minutes',
    title: 'Lemon tart in ten minutes (plus the crust)',
    summary: 'The curd is quick, the crust is patient, and berries go on at the very end.',
    author: yuki,
    topic: 'Food',
    date: 'Nov 26',
    minutes: 3,
    featured: true,
    cover: { tone: 'secondary', shapes: ['flower', 'circle', 'clover-4-leaf'] },
    body: [
      'The crust is the slow part, so make it the night before. Press it into the tin with your fingers, chill it, and bake it until the edges are golden.',
      'The curd takes ten minutes: lemons, sugar, eggs and butter, stirred over low heat until it coats a spoon. Pour it into the cold crust and let it set.',
      '## The berries',
      'Add them just before serving, or they bleed into the curd. Raspberries or blueberries? Both. Always both.',
    ],
  },
  {
    slug: 'how-to-borrow-a-tent',
    title: 'How to borrow a tent (and keep the friend)',
    summary: 'Count the pegs, dry it before you pack it, and bring it back cleaner than it left.',
    author: paz,
    topic: 'Outdoors',
    date: 'Nov 25',
    minutes: 3,
    cover: { tone: 'tertiary', shapes: ['triangle', 'pentagon', 'square'] },
    body: [
      'I lend my tent a few times a year. The ones who get it again all do three things.',
      'They count the pegs when they pick it up and when they return it. They never pack it wet: a damp tent in a bag for a week smells forever. And they shake the sand out before folding it.',
      'If something breaks, say so. A bent pole is easy to replace; finding out at the next campsite is not.',
    ],
  },
  {
    slug: 'picnic-at-the-north-shore',
    title: 'The north shore picnic',
    summary: 'A quieter beach, a pier at eleven, and a kayak that would not fit in the car.',
    author: ilan,
    topic: 'Outdoors',
    date: 'Nov 24',
    featured: true,
    minutes: 2,
    cover: { tone: 'primary', shapes: ['puffy', 'oval', 'pill'] },
    body: [
      'The beach by the boathouse is busy by ten. The north shore is a longer walk and worth it: shade, flat rocks and a pier to meet at.',
      'Bring folding chairs, bread, cheese and something cold. Leave the kayak at home unless you have a roof rack. Ask me how I know.',
    ],
  },
  {
    slug: 'four-people-one-van',
    title: 'Four people, one van, all the bags',
    summary: 'Packing a weekend van so the cooler is reachable and nobody sits on the stove.',
    author: ramiro,
    topic: 'Travel',
    date: 'Nov 22',
    minutes: 4,
    cover: { tone: 'secondary', shapes: ['slanted', 'square', 'arrow'] },
    body: [
      'Soft bags first, against the back seats. Hard boxes on top, heaviest at the bottom. The cooler last, by the door: you will open it every hour.',
      'Tents and sleeping bags go in the gaps. The stove goes in its own box, never loose.',
      '## The rule',
      'If it does not fit, it does not come. That includes the kayak.',
    ],
  },
  {
    slug: 'reading-the-second-half',
    title: 'Reading the second half on time',
    summary: 'A book club host on finishing the book before the meeting, for once.',
    author: teo,
    topic: 'Books',
    date: 'Nov 20',
    minutes: 3,
    cover: { tone: 'tertiary', shapes: ['arch', 'gem', 'diamond'] },
    body: [
      'Every month half the club arrives having read half the book. The conversation splits in two and the ending gets spoiled for somebody.',
      'This month we are trying something new: twenty pages a day, starting the day after the last meeting. It sounds like homework. It works.',
      'Next Wednesday, at my place. Bring the second half read.',
    ],
  },
  {
    slug: 'the-club-newsletter',
    title: 'Making a club newsletter people open',
    summary: 'One photo on the cover, three short items, and the next walk in the subject line.',
    author: currentAccount,
    topic: 'Photography',
    date: 'Nov 18',
    minutes: 3,
    cover: { tone: 'primary', shapes: ['cookie-6-sided', 'circle', 'fan'] },
    body: [
      'Our hiking club newsletter used to be a long list of everything. Almost nobody read past the first line.',
      'Now it has one strong photo on the cover, three short items and the date of the next walk in the subject line. Openings doubled, and two people volunteered to lead walks.',
    ],
  },
]

/** Authors the user follows (the Following tab). */
export const FOLLOWING: readonly number[] = [noemi.id, abril.id, yuki.id]

export function getArticle(slug: string): Article | undefined {
  return articles.find((a) => a.slug === slug)
}

/** Other articles on the same topic first, then the newest ones. */
export function relatedTo(article: Article, count = 3): Article[] {
  const others = articles.filter((a) => a.slug !== article.slug)
  const same = others.filter((a) => a.topic === article.topic)
  return [...same, ...others.filter((a) => a.topic !== article.topic)].slice(0, count)
}

export const articleHref = (slug: string) => `/articles/${slug}/`
