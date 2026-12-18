type IconProps = { size?: number; active?: boolean }

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
})

export function HomeIcon({ size = 22 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />
    </svg>
  )
}

export function MapIcon({ size = 22 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="m3 6.5 6-2.5 6 2.5 6-2.5v13l-6 2.5-6-2.5-6 2.5z" />
      <path d="M9 4v13M15 6.5v13" />
    </svg>
  )
}

export function PlayIcon({ size = 22 }: IconProps) {
  return (
    <svg {...base(size)}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m10 8.5 6 3.5-6 3.5z" />
    </svg>
  )
}

export function UserIcon({ size = 22 }: IconProps) {
  return (
    <svg {...base(size)}>
      <circle cx="12" cy="8.5" r="3.6" />
      <path d="M4.8 20c.6-3.5 3.6-5.6 7.2-5.6s6.6 2.1 7.2 5.6" />
    </svg>
  )
}

export function HeartIcon({ size = 14, filled = true }: { size?: number; filled?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.8}>
      <path d="M12 20s-7-4.6-7-9.2A4 4 0 0 1 12 7a4 4 0 0 1 7 3.8C19 15.4 12 20 12 20z" />
    </svg>
  )
}

export function StarIcon({ size = 13, filled = true }: { size?: number; filled?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round">
      <path d="m12 3.6 2.6 5.4 5.9.8-4.3 4.1 1.1 5.9-5.3-2.9-5.3 2.9 1.1-5.9L3.5 9.8l5.9-.8z" />
    </svg>
  )
}

export function LockIcon({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)}>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </svg>
  )
}

export function FlameIcon({ size = 13 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M13.2 2.2c.4 3-1.4 4.4-2.8 6-1.6 1.9-2.9 3.6-2.9 6.2A6.5 6.5 0 0 0 19 14.9c0-2.1-.8-3.5-1.9-4.9-.3 1.2-.9 2-1.8 2.5.3-3.4-.4-6.7-2.1-10.3z" />
    </svg>
  )
}

export function CoinIcon({ size = 14 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}>
      <circle cx="12" cy="12" r="8.2" />
      <path d="M12 7.6v8.8M14.6 9.4c-.5-.8-1.4-1.2-2.6-1.2-1.4 0-2.4.7-2.4 1.9 0 2.6 5 1.4 5 4 0 1.2-1 1.9-2.5 1.9-1.2 0-2.2-.4-2.7-1.2" />
    </svg>
  )
}

export function CloseIcon({ size = 18 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  )
}

export function ArrowIcon({ size = 18 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="M5 12h13M13 6.5 19 12l-6 5.5" />
    </svg>
  )
}
