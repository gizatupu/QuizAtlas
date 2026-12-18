import type { Topic } from '../types'

type GlyphName =
  | 'science'
  | 'film'
  | 'history'
  | 'geography'
  | 'flags'
  | 'poi'
  | 'general'
  | 'calendar'
  | 'infinity'
  | 'trophy'
  | 'target'
  | 'crown'
  | 'sparkles'
  | 'check'
  | 'cross'
  | 'clock'
  | 'skip'
  | 'scissors'
  | 'compass'
  | 'mountain'
  | 'globe'
  | 'diamond'
  | 'medal'
  | 'hourglass'
  | 'map'
  | 'sprout'
  | 'lock'
  | 'trend'
  | 'pencil'
  | 'flame'
  | 'coin'
  | 'star'

const PATHS: Record<GlyphName, JSX.Element> = {
  science: (
    <>
      <path d="M9.5 3h5M10.5 3v5.2L5.6 17a2.6 2.6 0 0 0 2.2 4h8.4a2.6 2.6 0 0 0 2.2-4L13.5 8.2V3" />
      <path d="M7.6 14.5h8.8" />
      <circle cx="10.6" cy="17.4" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="13.8" cy="18.6" r="0.7" fill="currentColor" stroke="none" />
    </>
  ),
  film: (
    <>
      <rect x="3" y="4.5" width="18" height="15" rx="2.4" />
      <path d="m3 9 18-3.2M8.2 8.2 6.8 4.8M13 7.4 11.6 4M17.8 6.6 16.4 3.2" />
      <path d="M10 12.2v5l4.2-2.5z" fill="currentColor" stroke="none" />
    </>
  ),
  history: (
    <>
      <path d="M3.5 9.2 12 4l8.5 5.2M5 9.8V19h14V9.8M3.5 21h17" />
      <path d="M9 12.6v4.2M15 12.6v4.2" />
    </>
  ),
  geography: (
    <>
      <circle cx="12" cy="12" r="8.4" />
      <path d="M3.6 12h16.8M12 3.6c2.4 2.3 3.6 5.2 3.6 8.4S14.4 18.1 12 20.4C9.6 18.1 8.4 15.2 8.4 12S9.6 5.9 12 3.6z" />
    </>
  ),
  flags: (
    <>
      <path d="M6 21V3.6M6 4.4h11.4l-2 3.8 2 3.8H6" />
    </>
  ),
  poi: (
    <>
      <path d="M12 2.8 21 8v2H3V8z" />
      <path d="M5.4 10.2V19M9.8 10.2V19M14.2 10.2V19M18.6 10.2V19M3 21h18" />
    </>
  ),
  general: (
    <>
      <path d="M9.2 17.4h5.6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2h5.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.4" y="5" width="17.2" height="15.4" rx="2.4" />
      <path d="M3.4 10h17.2M8 3.2v3.6M16 3.2v3.6" />
      <circle cx="8.4" cy="14" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="12" cy="14" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="15.6" cy="14" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  infinity: <path d="M7.2 15.6c2 0 3-1.6 4.8-3.6s2.8-3.6 4.8-3.6a3.6 3.6 0 0 1 0 7.2c-2 0-3-1.6-4.8-3.6S9.2 8.4 7.2 8.4a3.6 3.6 0 0 0 0 7.2z" />,
  trophy: (
    <>
      <path d="M8 4h8v5a4 4 0 0 1-8 0z" />
      <path d="M8 5.2H5.4a2.6 2.6 0 0 0 2.6 4.4M16 5.2h2.6a2.6 2.6 0 0 1-2.6 4.4M12 13v4M8.6 20.6h6.8l-.8-3.4H9.4z" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8.4" />
      <circle cx="12" cy="12" r="4.6" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
    </>
  ),
  crown: (
    <>
      <path d="M3 8.4l3.4 2.2L12 4.4l5.6 6.2L21 8.4l-1.8 9.2H4.8z" />
      <path d="M4.8 20.4h14.4" />
    </>
  ),
  sparkles: (
    <>
      <path d="M12 3.2 13.6 8 18.4 9.6 13.6 11.2 12 16 10.4 11.2 5.6 9.6 10.4 8z" />
      <path d="M18.4 15.2l.8 2.4 2.4.8-2.4.8-.8 2.4-.8-2.4-2.4-.8 2.4-.8z" />
    </>
  ),
  check: <path d="m4.8 12.6 4.6 4.6L19.2 7.4" />,
  cross: <path d="m6 6 12 12M18 6 6 18" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.4" />
      <path d="M12 7.6V12l3.2 2" />
    </>
  ),
  skip: (
    <>
      <path d="M5 5.4 15 12 5 18.6z" />
      <path d="M19 5.4v13.2" />
    </>
  ),
  scissors: (
    <>
      <circle cx="6.4" cy="6.4" r="2.6" />
      <circle cx="6.4" cy="17.6" r="2.6" />
      <path d="M8.4 8.2 20 19M8.4 15.8 20 5" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="8.4" />
      <path d="m15.4 8.6-2 4.8-4.8 2 2-4.8z" />
    </>
  ),
  mountain: (
    <>
      <path d="m2.8 19.4 6.2-11 4 6.6 2.4-3.6 5.8 8z" />
      <path d="m7.2 11.2 1.8 1.4 1.8-1.4" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="8.4" />
      <path d="M3.8 9.6h16.4M3.8 14.4h16.4M12 3.6c-2.2 2.4-3.3 5.2-3.3 8.4s1.1 6 3.3 8.4c2.2-2.4 3.3-5.2 3.3-8.4S14.2 6 12 3.6z" />
    </>
  ),
  diamond: <path d="M6.4 3.6h11.2L21 9.2 12 20.8 3 9.2z M3 9.2h18M9 3.6 7.2 9.2 12 20.8M15 3.6l1.8 5.6L12 20.8" />,
  medal: (
    <>
      <circle cx="12" cy="15" r="5.4" />
      <path d="M8.4 10.2 5.4 3.6h13.2l-3 6.6M12 12.8l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" />
    </>
  ),
  hourglass: (
    <>
      <path d="M7 3.6h10M7 20.4h10M8 3.6c0 4 4 5 4 8.4 0-3.4 4-4.4 4-8.4M8 20.4c0-4 4-5 4-8.4 0 3.4 4 4.4 4 8.4" />
    </>
  ),
  map: (
    <>
      <path d="m3 6.4 6-2.4 6 2.4 6-2.4v13.2l-6 2.4-6-2.4-6 2.4z" />
      <path d="M9 4v13.2M15 6.4v13.2" />
    </>
  ),
  sprout: (
    <>
      <path d="M12 20.4v-7.2" />
      <path d="M12 13.2C12 9.6 9.4 7 5.6 7c0 3.8 2.8 6.2 6.4 6.2zM12 13.2c0-3.2 2.4-5.6 6.4-5.6 0 3.4-2.6 5.6-6.4 5.6z" />
    </>
  ),
  lock: (
    <>
      <rect x="4.8" y="10.4" width="14.4" height="9.8" rx="2.4" />
      <path d="M8.2 10.4V8a3.8 3.8 0 0 1 7.6 0v2.4" />
    </>
  ),
  trend: <path d="m3.6 16.8 5.2-5.2 3.2 3.2 6-6M18 8.8h3.2V12" />,
  pencil: (
    <>
      <path d="M16.4 3.6 20.4 7.6 8.8 19.2 3.6 20.4l1.2-5.2z" />
      <path d="m14.4 5.6 4 4" />
    </>
  ),
  flame: <path d="M13.2 2.2c.4 3-1.4 4.4-2.8 6-1.6 1.9-2.9 3.6-2.9 6.2A6.5 6.5 0 0 0 19 14.9c0-2.1-.8-3.5-1.9-4.9-.3 1.2-.9 2-1.8 2.5.3-3.4-.4-6.7-2.1-10.3z" />,
  coin: (
    <>
      <circle cx="12" cy="12" r="8.2" />
      <path d="M12 7.6v8.8M14.6 9.4c-.5-.8-1.4-1.2-2.6-1.2-1.4 0-2.4.7-2.4 1.9 0 2.6 5 1.4 5 4 0 1.2-1 1.9-2.5 1.9-1.2 0-2.2-.4-2.7-1.2" />
    </>
  ),
  star: <path d="m12 3.6 2.6 5.4 5.9.8-4.3 4.1 1.1 5.9-5.3-2.9-5.3 2.9 1.1-5.9L3.5 9.8l5.9-.8z" />,
}

const TOPIC_GLYPH: Record<Topic, GlyphName> = {
  science: 'science',
  film: 'film',
  history: 'history',
  geography: 'geography',
  flags: 'flags',
  poi: 'poi',
  general: 'general',
}

export function Glyph({
  name,
  size = 18,
  filled = false,
  strokeWidth = 1.7,
}: {
  name: GlyphName
  size?: number
  filled?: boolean
  strokeWidth?: number
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ display: 'block' }}
    >
      {PATHS[name]}
    </svg>
  )
}

export function TopicGlyph({ topic, size = 18 }: { topic: Topic; size?: number }) {
  return <Glyph name={TOPIC_GLYPH[topic]} size={size} />
}

export type { GlyphName }
