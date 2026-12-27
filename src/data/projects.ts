/**
 * Single source of truth for the hub. Each hourly iteration should only need to
 * edit this file (plus drop any new screenshots into public/shots/) and redeploy.
 */

export type GameCategory = '3D & Scale Worlds' | 'Grocery Games'
export type Filter = 'All' | GameCategory | 'Active & Backlog'

/** Drives the status dot: live = emerald, building = pulsing cyan, scheduled/queued = amber. */
export type Tone = 'live' | 'building' | 'scheduled' | 'queued'

export type GameIcon = 'cart' | 'store' | 'bag' | 'shelves' | 'headset'

export interface Screenshot {
  src: string
  caption: string
}

export interface ChangelogEntry {
  version: string
  state: 'Shipped' | 'Building'
  date: string
  notes: string[]
}

interface GameBase {
  id: string
  name: string
  summary: string
  liveUrl: string
  repoUrl: string
  category: GameCategory
  /** True when the game should also appear under the "Active & Backlog" filter. */
  active?: boolean
  status: string
  tone: Tone
  model: string
  /** Newest version first. */
  changelog: ChangelogEntry[]
}

/** Large card with a screenshot carousel and build metrics. */
export interface FlagshipGame extends GameBase {
  kind: 'flagship'
  playwright: string
  bundle: string
  buildTime: string
  screenshots: Screenshot[]
}

/** Smaller card with an icon banner, for games without screenshots yet. */
export interface CompactGame extends GameBase {
  kind: 'compact'
  icon: GameIcon
  gradient: [from: string, to: string]
}

export type Game = FlagshipGame | CompactGame

export interface QueueItem {
  id: string
  name: string
  status: string
  tone: Tone
  model?: string
  summary: string
}

export interface FeedEntry {
  id: string
  title: string
  detail: string
  date: string
  label: string
  tone: Tone
  url?: string
}

export interface UsageMeter {
  label: string
  /** 0-100. The bar always shows quota USED. */
  usedPercent: number
  /** Text beside the bar, e.g. "18% used" or "93% remaining". */
  value: string
  note?: string
}

export interface ModelUsage {
  id: string
  name: string
  role?: string
  meters: UsageMeter[]
  /** For services without a measured quota. */
  statusText?: string
  detail?: string
}

export interface Kpi {
  value: string
  label: string
  detail?: string
}

const OPUS = 'Claude Opus 5.6 Medium'
const GEMINI = 'Gemini 4 Carbon High'
const TODAY = 'Dec 26, 2026'

export const site = {
  title: "Mo's Games & Side Projects Hub",
  subtitle:
    'Playable worlds, verified screenshots, changelogs, and AI build velocity — tuned for 1-tap phone check-ins.',
  lastUpdated: 'Dec 27, 2026 · 2:05 AM PT',
  missionControl: {
    label: 'Don Howard Mission Control',
    url: 'https://donhoward-mission-control.vercel.app',
  },
}

/** Set to null when nothing is building; the banner hides itself. */
export const activeBuild: {
  name: string
  status: string
  model: string
  features: string[]
} | null = null

export const filters: Filter[] = ['All', '3D & Scale Worlds', 'Grocery Games', 'Active & Backlog']

export const games: Game[] = [
  {
    kind: 'flagship',
    id: 'echotide',
    name: 'ECHOTIDE',
    summary:
      'Swim as a dolphin, roar as a Savanna lion, echolocate as a dusk bat, stalk the Late Cretaceous as a T-Rex, Velociraptor, Pteranodon or Mosasaurus, unlock play-to-learn Field Guide notes, engineer custom animals in the 3D Creature Lab, and travel 7 playable scales from a 1.4M km star to a 0.3 nm atom.',
    liveUrl: 'https://echotide-dolphin.vercel.app',
    repoUrl: 'https://github.com/donhowardpainting/echotide-dolphin',
    category: '3D & Scale Worlds',
    active: true,
    status: 'v5 Live',
    tone: 'live',
    model: OPUS,
    playwright: '79/79 Local · Live 200',
    bundle: '334.38 kB gzip',
    buildTime: 'v5 2 h 4 min',
    screenshots: [
      { src: '/shots/echotide-v5-desktop-cretaceous-dinosaurs.webp', caption: 'v5: Late Cretaceous T-Rex ground roar with volcano, palms and fleeing raptors' },
      { src: '/shots/echotide-v5-desktop-savanna-lion-bat.webp', caption: 'v5: Savanna dusk Bat ultrasonic echolocation rings with interactive Field Guide open' },
      { src: '/shots/echotide-v5-desktop-creature-lab.webp', caption: 'v5: 3D Creature Lab with live genome builder, stat trade-offs and biome survival fit' },
      { src: '/shots/echotide-v5-mobile-v5-hud.webp', caption: 'v5 mobile: Late Cretaceous T-Rex with touch controls, Era switcher, Lab and Field Guide buttons' },
      { src: '/shots/echotide-v4-desktop-ocean-graphics.webp', caption: 'v4: Upgraded reef light, sunbeams and caustics over the dolphin' },
      { src: '/shots/echotide-v4-desktop-creature-history.webp', caption: 'v4: Right-side creature history, live, with the current form marked' },
      { src: '/shots/echotide-v4-desktop-orca-pod-defense.webp', caption: 'v4: Orca pod defending its calf from a reef shark' },
      { src: '/shots/echotide-v4-mobile-hud-history.webp', caption: 'v4 mobile: History pill and Bite button, clear of the touch controls' },
      { src: '/shots/echotide-v3-desktop-octopus-ink.webp', caption: 'v3: Octopus on the seabed laying a lingering ink cloud' },
      { src: '/shots/echotide-v3-desktop-giant-squid.webp', caption: 'v3: Giant squid with glowing spots patrolling the canyon' },
      { src: '/shots/echotide-v3-desktop-dash-trail.webp', caption: 'v3: Dash with speed streaks and camera kick' },
      { src: '/shots/echotide-v3-mobile-octopus.webp', caption: 'v3 mobile: Octopus with Dash, Boost and Ink cloud buttons' },
      { src: '/shots/echotide-v2-flip.webp', caption: 'v2: Dolphin backflip over the Bahamas island and lighthouse' },
      { src: '/shots/echotide-v2-orca.webp', caption: 'v2: Orca pod with calf, with a shark passing behind' },
      { src: '/shots/echotide-v2-planet.webp', caption: 'v2: Ocean Planet beacons for Bahamas, Japan, Norway, Brazil and Australia' },
      { src: '/shots/echotide-dolphin.webp', caption: 'Dolphin over sunlit reef (v1)' },
      { src: '/shots/echotide-crab.webp', caption: 'Reef crab looking up at the dolphin you left behind' },
      { src: '/shots/echotide-atom.webp', caption: 'Atomic scale (0.3 nm) zoom' },
      { src: '/shots/echotide-cosmic.webp', caption: 'Cosmic scale — Ocean Planet & Star (1.4M km)' },
    ],
    changelog: [
      {
        version: 'v5.0',
        state: 'Shipped',
        date: 'Dec 27, 2026',
        notes: [
          'Time Eras: switch between Modern Ocean (5 countries), Savanna & Twilight Forest, and Late Cretaceous via the Globe sheet (C, then 6 / 7)',
          '6 new playable creatures: Lion, Bat, T-Rex, Velociraptor, Pteranodon and Mosasaurus, surrounded by wild gazelles, hyenas, lionesses, hadrosaurs, triceratops and Cretaceous fish',
          'Interactive Field Guide (I): every playable form has a card with its era, habitat, diet, real stats, evolution superpower, why it evolved, and play-to-unlock field notes',
          '3D Creature Lab (L): design custom animals with live 3D preview, body plans, limbs, defenses, senses, size/color, stat trade-offs, biome survival fit, ecological niche and Drop into Wild',
          'Built by Claude Opus 5.6 Medium in 2 h 3 min 44 s (Dec 27 2:07 AM – 4:11 AM PT); 79/79 Playwright tests (60 existing + 19 new, 0 console/page errors)',
          'Claude usage: session 0% → 13% (+13%, same 5-hour window); weekly (all models) 6% → 7% (+1%)',
        ],
      },
      {
        version: 'v4.0',
        state: 'Shipped',
        date: 'Dec 27, 2026',
        notes: [
          'Right-side creature history updates live whenever you become something, marks the form you are, and a click returns you to an earlier one; on phones it is a pill that opens',
          'Wild hunting: sharks, orcas, gulls and giant squid hunt now and then, with cooldowns so it is not constant; prey flees, schools scatter, octopus and squid ink, crabs hide',
          'Orca pod defense: bite a calf and the adults sound the alarm, block, flank and ram until you leave or are driven off',
          'Graphics: swaying sunbeams, sharper two-layer caustics, water that darkens with depth, glowing plankton, leafy kelp, tiered corals, wet-skin shine and opening jaws',
          'Hunters bite or lash with F (dash into prey also strikes); rise moved to T, and F still rises for anything that does not hunt',
          'Built by Claude Opus 5.6 Medium in 2 h 4 min 40 s (Dec 26 11:31 PM – Dec 27 1:36 AM PT); 60/60 Playwright tests (49 existing + 11 new)',
          'Claude usage: session 4% before, 0% after (the 5-hour window reset at 12:50 AM PT); weekly stayed at 6%',
        ],
      },
      {
        version: 'v3.0',
        state: 'Shipped',
        date: TODAY,
        notes: [
          "From Mo's phone feedback: reworked dolphin & crab controls (camera-relative steering, smooth turns, 8-way crab scuttle)",
          'Dash for every ocean form: Shift / Space on desktop, Dash button on mobile, cooldown ring, trails and sound',
          'New playable forms: Octopus (seabed crawl + ink cloud), Squid (jet pulses), Giant Squid (glowing deep-sea jet burst)',
          'Fading control hints for desktop and mobile; Dash button placed with no HUD overlap at 390x844',
          'Built by Claude Opus 5.6 Medium in ~2 h (7:55–9:56 PM PT); 49/49 Playwright tests (33 existing + 16 new)',
        ],
      },
      {
        version: 'v2.0',
        state: 'Shipped',
        date: TODAY,
        notes: [
          'Dolphin flips & breach tricks: backflip, frontflip, barrel roll, 360 and corkscrew, chainable',
          'Orca pods with a calf, plus patrolling sharks, all possessable',
          'Seamless coastal island with meadow, palms and landmarks',
          'Flying seabirds and macaws, plus butterflies and dragonflies on land',
          '5 playable countries from the Ocean Planet: Bahamas, Japan, Norway, Brazil, Australia',
          'Silky desktop steering and mobile touch controls (floating thumbstick, right-side look)',
          'Built by Claude Opus 5.6 Medium in ~1 h 44 min (5:11–6:55 PM PT); 33/33 Playwright tests, 0 console errors',
        ],
      },
      {
        version: 'v1.0',
        state: 'Shipped',
        date: TODAY,
        notes: [
          '7 playable scales: Star 1.4M km ↔ Ocean Planet ↔ Humpback Whale ↔ Dolphin ↔ Reef Crab ↔ Plankton ↔ Atom 0.3 nm',
          'In-world creature possession (E / reticle)',
          'Autonomous left-behind creatures',
          'Cinematic 3/4 breach camera',
          'Procedural Web Audio',
          '42 modules, 18/18 live Playwright tests',
        ],
      },
    ],
  },
  {
    kind: 'flagship',
    id: 'thunderseed',
    name: 'THUNDERSEED',
    summary: 'Fly from a 20 km stormfront down to 1 nm and back again in one continuous, zero-cut zoom.',
    liveUrl: 'https://thunderseed-stormflight.vercel.app',
    repoUrl: 'https://github.com/donhowardpainting/thunderseed-stormflight',
    category: '3D & Scale Worlds',
    status: 'v1 Live',
    tone: 'live',
    model: OPUS,
    playwright: '14/14 Passing',
    bundle: '~200 kB gzip',
    buildTime: '~57 min',
    screenshots: [
      { src: '/shots/thunderseed-opening.webp', caption: 'Stormfront opening canopy (20 km scale)' },
      { src: '/shots/thunderseed-liquid.webp', caption: 'Droplet & liquid-scale flight' },
      { src: '/shots/thunderseed-return.webp', caption: 'Continuous zoom-out return to storm' },
    ],
    changelog: [
      {
        version: 'v1.0',
        state: 'Shipped',
        date: TODAY,
        notes: [
          '7 continuous zero-cut scale layers (20 km stormfront → 1 nm and back)',
          'Three.js/WebGL2 custom shaders',
          'Procedural Web Audio',
          '14/14 Playwright passing',
        ],
      },
    ],
  },
  {
    kind: 'flagship',
    id: 'the-last-print',
    name: 'THE LAST PRINT',
    summary: 'Explore a living Japanese woodblock inkworld across 7 continuous scales, from 2 km down to 10 nm.',
    liveUrl: 'https://the-last-print-inkworld.vercel.app',
    repoUrl: 'https://github.com/donhowardpainting/the-last-print-inkworld',
    category: '3D & Scale Worlds',
    status: 'v1 Live',
    tone: 'live',
    model: OPUS,
    playwright: '9/9 Passing',
    bundle: '73 kB gzip',
    buildTime: '~68 min',
    screenshots: [
      { src: '/shots/lastprint-opening.webp', caption: 'Living woodblock ukiyo-e province (2 km scale)' },
      { src: '/shots/lastprint-fibers.webp', caption: 'Paper fiber puzzles inside the brushstroke' },
      { src: '/shots/lastprint-bloom.webp', caption: 'The Bloom & signed woodblock export' },
    ],
    changelog: [
      {
        version: 'v1.0',
        state: 'Shipped',
        date: TODAY,
        notes: [
          '7 continuous scale layers (2 km → 10 nm) on a living Japanese woodblock inkworld',
          'Fiber puzzles and pigment garden',
          'Binding seal & The Bloom',
          'Adaptive pentatonic audio',
          'Signed PNG export',
          '9/9 Playwright passing',
        ],
      },
    ],
  },
  {
    kind: 'compact',
    id: 'checkout-vr',
    name: 'Checkout VR',
    summary: 'WebXR, desktop, and touch first-person 3D grocery checkout lane simulator.',
    liveUrl: 'https://checkout-vr.vercel.app',
    repoUrl: 'https://github.com/donhowardpainting/checkout-vr',
    category: 'Grocery Games',
    status: 'Live',
    tone: 'live',
    model: OPUS,
    icon: 'headset',
    gradient: ['#0e4a5c', '#0f2338'],
    changelog: [
      {
        version: 'v1.0',
        state: 'Shipped',
        date: TODAY,
        notes: ['First-person 3D checkout lane live for WebXR, desktop, and touch'],
      },
    ],
  },
  {
    kind: 'compact',
    id: 'store-shift-tycoon',
    name: 'Store Shift Tycoon',
    summary: '2.5D isometric live grocery store shift management & operations tycoon.',
    liveUrl: 'https://store-shift-tycoon.vercel.app',
    repoUrl: 'https://github.com/donhowardpainting/store-shift-tycoon',
    category: 'Grocery Games',
    status: 'Live',
    tone: 'live',
    model: OPUS,
    icon: 'store',
    gradient: ['#5a4212', '#1c2030'],
    changelog: [
      {
        version: 'v1.0',
        state: 'Shipped',
        date: TODAY,
        notes: ['2.5D isometric store shift management & operations tycoon live'],
      },
    ],
  },
  {
    kind: 'compact',
    id: 'bag-rush-mobile',
    name: 'Bag Rush Mobile',
    summary: 'Mobile-first fast-paced grocery bagging arcade game tuned for touch play.',
    liveUrl: 'https://bag-rush-mobile.vercel.app',
    repoUrl: 'https://github.com/donhowardpainting/bag-rush-mobile',
    category: 'Grocery Games',
    status: 'Live',
    tone: 'live',
    model: OPUS,
    icon: 'bag',
    gradient: ['#0f5144', '#10212f'],
    changelog: [
      {
        version: 'v1.0',
        state: 'Shipped',
        date: TODAY,
        notes: ['Touch-tuned grocery bagging arcade game live'],
      },
    ],
  },
  {
    kind: 'compact',
    id: 'grocery-shift-opus',
    name: 'Grocery Shift (Opus)',
    summary: '3D supermarket simulator for phone, desktop, and VR (Opus 5.6 Medium benchmark build).',
    liveUrl: 'https://grocery-shift-opus.vercel.app',
    repoUrl: 'https://github.com/donhowardpainting/grocery-shift-opus',
    category: 'Grocery Games',
    status: 'Live · Benchmark',
    tone: 'live',
    model: OPUS,
    icon: 'cart',
    gradient: ['#5b2f26', '#1b1f2e'],
    changelog: [
      {
        version: 'v1.0',
        state: 'Shipped',
        date: TODAY,
        notes: ['Opus 5.6 Medium benchmark build live for phone, desktop, and VR'],
      },
    ],
  },
  {
    kind: 'compact',
    id: 'grocery-shift-gemini',
    name: 'Grocery Shift (Gemini)',
    summary: '3D supermarket simulator for phone, desktop, and WebXR (Gemini 4 Carbon High benchmark build).',
    liveUrl: 'https://grocery-shift-gemini.vercel.app',
    repoUrl: 'https://github.com/donhowardpainting/grocery-shift-gemini',
    category: 'Grocery Games',
    status: 'Live · Benchmark',
    tone: 'live',
    model: GEMINI,
    icon: 'shelves',
    gradient: ['#25407a', '#131c30'],
    changelog: [
      {
        version: 'v1.0',
        state: 'Shipped',
        date: TODAY,
        notes: ['Gemini 4 Carbon High benchmark build live for phone, desktop, and WebXR'],
      },
    ],
  },
]

export const kpis: Kpi[] = [
  { value: String(games.length), label: 'Live Playable Games' },
  { value: '0', label: 'Active Builds', detail: 'ECHOTIDE v4 shipped' },
  { value: '41 / 41', label: 'Live Playwright Tests Passing', detail: 'Wave 2 3D worlds' },
  { value: '6%', label: 'Claude Weekly Usage', detail: 'Massive runway' },
]

export const queue: QueueItem[] = [
  {
    id: 'echotide-v4',
    name: 'ECHOTIDE v4 Ecosystem & Graphics',
    status: 'v4 Live',
    tone: 'live',
    model: OPUS,
    summary:
      'Live right-side creature history, wildlife that hunts and defends like the wild (including orca pod defense of a calf), and a graphics and atmosphere upgrade.',
  },
  {
    id: 'echotide-v3',
    name: 'ECHOTIDE v3 Upgrade',
    status: 'v3 Live',
    tone: 'live',
    model: OPUS,
    summary:
      'Better dolphin & crab controls, Dash for every form, and new Octopus, Squid and Giant Squid forms, straight from Mo’s feedback.',
  },
  {
    id: 'hourly-loop',
    name: "Tonight's Hourly Shift Upgrade Loop (through 11:00 PM PT)",
    status: 'Wrapped 11 PM',
    tone: 'live',
    summary:
      'Tonight shipped ECHOTIDE v2 (7:08 PM) and v3 (9:56 PM) from Mo’s notes, both verified with Playwright and deployed. Loop ended at 11 PM PT.',
  },
  {
    id: 'higgsfield-pipeline',
    name: 'Higgsfield Unlimited Generations Pipeline',
    status: 'Trailer Tonight',
    tone: 'queued',
    summary:
      '0-credit 9:16 Anime Studio trailer for ECHOTIDE kicking off tonight. 15 finished 45s 1080p Anime Studio clips queued with @TikTok Manager for Jan 3+.',
  },
]

/** Newest first. */
export const feed: FeedEntry[] = [
  {
    id: 'echotide-v4-live',
    title: 'ECHOTIDE v4 live',
    detail:
      'Live creature history, wild hunting and orca pod defense, and upgraded ocean light, reef and creature detail. Built by Claude Opus 5.6 Medium in 2 h 5 min; 60/60 Playwright.',
    date: 'Dec 27, 2026',
    label: 'Shipped',
    tone: 'live',
    url: 'https://echotide-dolphin.vercel.app',
  },
  {
    id: 'echotide-v3-live',
    title: 'ECHOTIDE v3 live',
    detail:
      'Camera-relative dolphin & crab controls, Dash on every form, and new Octopus, Squid and Giant Squid. Built by Claude Opus 5.6 Medium; 49/49 Playwright.',
    date: TODAY,
    label: 'Shipped',
    tone: 'live',
    url: 'https://echotide-dolphin.vercel.app',
  },
  {
    id: 'hourly-cadence',
    title: 'Evening upgrade loop wrapped',
    detail: 'ECHOTIDE v2 and v3 shipped tonight from Mo’s notes. Hourly loop ended at 11:00 PM PT.',
    date: TODAY,
    label: 'Done',
    tone: 'live',
  },
  {
    id: 'echotide-v2-live',
    title: 'ECHOTIDE v2 live',
    detail:
      'Dolphin flips & breach tricks, orca pods & sharks, coastal island with birds & insects, 5 playable countries, silky desktop + mobile touch. Built by Claude Opus 5.6 Medium; 33/33 Playwright.',
    date: TODAY,
    label: 'Shipped',
    tone: 'live',
    url: 'https://echotide-dolphin.vercel.app',
  },
  {
    id: 'hub-v1',
    title: "Mo's Games Hub v1.0 launch",
    detail: 'All 8 live games, screenshots, changelogs, active builds, and model usage in one place.',
    date: TODAY,
    label: 'Shipped',
    tone: 'live',
  },
  {
    id: 'echotide-v2-kickoff',
    title: 'ECHOTIDE v2 kicked off',
    detail: 'Breach flips, killer whale pods, sharks, ocean-to-land transitions, and globe travel. Shipped as v2 the same evening.',
    date: TODAY,
    label: 'Done',
    tone: 'live',
  },
  {
    id: 'echotide-v1',
    title: 'ECHOTIDE v1.0 live',
    detail: '7 playable scales with in-world creature possession. 18/18 live Playwright tests.',
    date: TODAY,
    label: 'Shipped',
    tone: 'live',
    url: 'https://echotide-dolphin.vercel.app',
  },
  {
    id: 'last-print-v1',
    title: 'THE LAST PRINT v1.0 live',
    detail: '7 continuous scale layers on a living woodblock inkworld. 9/9 Playwright passing.',
    date: TODAY,
    label: 'Shipped',
    tone: 'live',
    url: 'https://the-last-print-inkworld.vercel.app',
  },
  {
    id: 'thunderseed-v1',
    title: 'THUNDERSEED v1.0 live',
    detail: '7 zero-cut scale layers from a 20 km stormfront to 1 nm and back. 14/14 Playwright passing.',
    date: TODAY,
    label: 'Shipped',
    tone: 'live',
    url: 'https://thunderseed-stormflight.vercel.app',
  },
  {
    id: 'grocery-wave',
    title: 'Grocery Store Games 5-game wave live',
    detail: 'Checkout VR, Store Shift Tycoon, Bag Rush Mobile, Grocery Shift (Opus), and Grocery Shift (Gemini).',
    date: TODAY,
    label: 'Shipped',
    tone: 'live',
  },
]

export const modelUsage: ModelUsage[] = [
  {
    id: 'claude',
    name: OPUS,
    role: 'Primary Builder',
    meters: [
      { label: 'Session', usedPercent: 0, value: '0% used', note: 'After v4; window reset at 12:50 AM PT (4% before). Resets 5:50 AM PT' },
      { label: 'Weekly', usedPercent: 6, value: '6% used', note: 'Unchanged across the v4 build. Resets Jan 1, 9:00 AM PT' },
    ],
  },
  {
    id: 'codex',
    name: 'Codex GPT 6.3 Astra Light',
    role: 'Review Reserve',
    meters: [
      { label: '5h window', usedPercent: 30, value: '30% used' },
      { label: 'Weekly', usedPercent: 11, value: '11% used' },
    ],
  },
  {
    id: 'gemini',
    name: GEMINI,
    role: 'Secondary Reserve',
    meters: [{ label: 'Weekly', usedPercent: 7, value: '93% remaining', note: '7% used' }],
  },
  {
    id: 'higgsfield',
    name: 'Higgsfield Generations',
    meters: [],
    statusText: '1,228.5 Ultra credits untouched',
    detail:
      'Recent 45s 1080p Anime Studio & Seedance 2.6 runs billed at 0 credits. 15 finished 45s 1080p Anime Studio clips queued with @TikTok Manager for Jan 3+. 0-credit 9:16 ECHOTIDE trailer kicking off tonight.',
  },
]
