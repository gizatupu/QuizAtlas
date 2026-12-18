import { useEffect, useState } from 'react'

const COLORS = ['#8b5cf6', '#22d3ee', '#34d399', '#fbbf24', '#f472b6', '#60a5fa']

export function Confetti({ count = 42, trigger }: { count?: number; trigger: number }) {
  const [pieces, setPieces] = useState<{ id: number; left: number; delay: number; dur: number; color: string; rot: number }[]>([])

  useEffect(() => {
    if (!trigger) return
    const next = Array.from({ length: count }, (_, i) => ({
      id: trigger * 1000 + i,
      left: Math.random() * 100,
      delay: Math.random() * 0.5,
      dur: 1.9 + Math.random() * 1.6,
      color: COLORS[i % COLORS.length],
      rot: Math.random() * 360,
    }))
    setPieces(next)
    const timer = setTimeout(() => setPieces([]), 4200)
    return () => clearTimeout(timer)
  }, [trigger, count])

  if (!pieces.length) return null
  return (
    <>
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti"
          style={{
            left: `${p.left}%`,
            background: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.dur}s`,
            transform: `rotate(${p.rot}deg)`,
          }}
        />
      ))}
    </>
  )
}
