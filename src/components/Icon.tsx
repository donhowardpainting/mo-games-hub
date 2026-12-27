import type { GameIcon } from '../data/projects'

const paths = {
  play: <path d="M7 4.5v15l12-7.5z" fill="currentColor" />,
  code: <path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />,
  external: <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />,
  search: <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  left: <path d="m15 5-7 7 7 7" />,
  right: <path d="m9 5 7 7-7 7" />,
  refresh: <path d="M20 11a8 8 0 1 0-2.300 6.200M20 4v7h-7" />,
  send: <path d="M4 12 20 4l-5 16-4-7zM11 13l9-9" />,
  down: <path d="m5 9 7 7 7-7" />,
  expand: <path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />,
  cart: <path d="M2 4h3l2.5 11h10L20 7H6M9 20h.01M16 20h.01" />,
  store: <path d="M4 10v10h16V10M3 9l2-5h14l2 5c0 3-4 3-4.5 0C16 12 12.500 12 12 9c-.5 3-4 3-4.500 0C7 12 3 12 3 9ZM10 20v-5h4v5" />,
  bag: <path d="M5 8h14l1 12H4zM9 11V7a3 3 0 0 1 6 0v4" />,
  shelves: <path d="M4 3v18M20 3v18M4 9h16M4 16h16M7 9V5h4v4M14 9V6h3v3M7 16v-3h3v3M13 16v-4h4v4" />,
  headset: <path d="M4 8h16a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-4l-2.500-3h-3L8 18H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1ZM7 8V6h10v2" />,
} satisfies Record<GameIcon | string, React.ReactNode>

export type IconName = keyof typeof paths

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      className="icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}
