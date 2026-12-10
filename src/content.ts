export type Vec3 = [number, number, number]

export type ChatMessage =
  | { from: 'you' | 'sid'; text: string }
  | { from: 'sid'; card: { icon: string; tone: Tone; title: string; detail: string; action: string } }

export type Tone = 'brand' | 'teal' | 'sun'

export type Scene = {
  id: string
  /** Key into ART; null for the closing overview shot. */
  art: string | null
  pos: Vec3
  /** Camera offset from `pos`. */
  off: Vec3
  label: string
  title: string
  body: string
  /** Text on the floating message above the island. */
  bubble?: string
  chat?: ChatMessage[]
}

export const BRAND = {
  name: 'Sideby',
  assistant: 'Sid',
  tagline: 'Your neighbourhood, one message away.',
  description:
    'Sideby is a chat-first neighbourhood app. Tell Sid what you need or what you can offer — borrowing, giving, events, help — and it connects you with the people next door.',
}

export const SCENES: Scene[] = [
  {
    id: 'square',
    art: 'square',
    pos: [0, 0, 4],
    off: [0, 8, 17],
    label: 'Your neighbourhood',
    title: 'A friendly square for the people next door.',
    body: 'Offers, asks, events and neighbours, all in one place. No forms to fill in. Just tell Sid what you need.',
    bubble: 'hey neighbour 👋',
  },
  {
    id: 'borrow',
    art: 'borrow',
    pos: [-16, 0, -9],
    off: [-4.5, 4.2, 9],
    label: 'Borrow',
    title: 'Borrowing beats buying.',
    body: 'Ask in plain words. Sid finds a neighbour who can lend it.',
    bubble: 'anyone have a drill?',
    chat: [
      { from: 'you', text: 'I need a drill for an hour today' },
      { from: 'sid', text: 'Three neighbours within 5 minutes have one. Marta is free until 6pm:' },
      {
        from: 'sid',
        card: { icon: '🛠️', tone: 'brand', title: 'Cordless drill', detail: 'Marta · Rue des Roses · free to borrow', action: 'Ask Marta' },
      },
    ],
  },
  {
    id: 'give',
    art: 'give',
    pos: [15, 0, -14],
    off: [5, 4.6, 9],
    label: 'Give away',
    title: 'Good things find a new home.',
    body: 'One line becomes a listing neighbours can claim.',
    bubble: 'free chairs!',
    chat: [
      { from: 'you', text: 'giving away 4 wooden chairs, pickup from my porch' },
      { from: 'sid', text: "Here's your listing. Want me to post it?" },
      {
        from: 'sid',
        card: { icon: '🪑', tone: 'teal', title: '4 wooden chairs · Free', detail: 'Porch pickup · today to Sunday', action: 'Post listing' },
      },
    ],
  },
  {
    id: 'workshop',
    art: 'workshop',
    pos: [-1, 0, -29],
    off: [0.5, 4.6, 9.5],
    label: 'Host an event',
    title: 'Host something. Neighbours show up.',
    body: 'Sid drafts the event and tells the neighbours who’ll love it.',
    bubble: 'bike workshop sat?',
    chat: [
      { from: 'you', text: 'want to host a bike repair workshop saturday morning' },
      { from: 'sid', text: 'Event drafted. 9 neighbours have said they like bike things 🚲' },
      {
        from: 'sid',
        card: { icon: '🚲', tone: 'sun', title: 'Bike repair workshop', detail: 'Sat 10:00 · Corner Park · bring your bike', action: 'Publish event' },
      },
    ],
  },
  {
    id: 'cleanup',
    art: 'cleanup',
    pos: [-17, 0, -34],
    off: [-4.5, 4.6, 9],
    label: 'Volunteer',
    title: 'Small asks add up to a better street.',
    body: 'One ask turns into a crew of helping hands.',
    bubble: 'help clean the lot?',
    chat: [
      { from: 'you', text: 'anyone free to help clean the empty lot on sunday?' },
      { from: 'sid', text: 'You have a crew: 6 neighbours said yes ✋' },
      {
        from: 'sid',
        card: { icon: '🧹', tone: 'teal', title: 'Sunday lot clean-up', detail: '11:00 · gloves and bags provided', action: 'See who’s coming' },
      },
    ],
  },
  {
    id: 'movein',
    art: 'movein',
    pos: [15, 0, -37],
    off: [5, 4.6, 9],
    label: 'Just moved in',
    title: 'New here? Meet your street on day one.',
    body: 'Sid welcomes you and introduces the neighbours.',
    bubble: 'just moved in!',
    chat: [
      { from: 'you', text: 'just moved to rue des Roses, what should I know?' },
      { from: 'sid', text: 'Welcome! Two neighbours already said hi 👋' },
      {
        from: 'sid',
        card: { icon: '👋', tone: 'brand', title: 'Welcome to Rue des Roses', detail: '2 hellos · free moving trolley nearby', action: 'Say hi back' },
      },
    ],
  },
  {
    id: 'join',
    art: null,
    pos: [0, 0, -12],
    off: [0, 26, 30],
    label: 'All together',
    title: 'Say it. Sid sorts it.',
    body: 'Lending, giving, gathering, showing up. It all starts with one plain sentence.',
  },
]
