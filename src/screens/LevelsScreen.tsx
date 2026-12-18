import { useMemo, useRef, useState } from 'react'
import type { Progress } from '../types'
import { LEVELS, WORLDS } from '../lib/bank'
import { LockIcon, StarIcon } from '../components/Icons'

type Props = {
  progress: Progress
  onStartLevel: (id: number) => void
}

export function LevelsScreen({ progress, onStartLevel }: Props) {
  const completed = Object.keys(progress.stars).length
  const [activeWorld, setActiveWorld] = useState(() => {
    const firstOpen = LEVELS.find((l) => !progress.stars[String(l.id)])
    return firstOpen ? firstOpen.world : 1
  })
  const refs = useRef<Record<number, HTMLDivElement | null>>({})

  const grouped = useMemo(
    () =>
      WORLDS.map((w) => ({
        world: w,
        levels: LEVELS.filter((l) => l.world === w.id),
      })),
    [],
  )

  const jumpTo = (worldId: number) => {
    setActiveWorld(worldId)
    refs.current[worldId]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const isUnlocked = (id: number) => id === 1 || Boolean(progress.stars[String(id - 1)]) || Boolean(progress.stars[String(id)])

  return (
    <div className="screen">
      <div className="row between" style={{ padding: '4px 2px 0' }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800 }}>The Journey</h1>
          <p className="muted small" style={{ margin: '4px 0 0' }}>
            {completed} of {LEVELS.length} levels cleared · {Object.values(progress.stars).reduce((a, b) => a + b, 0)} stars
          </p>
        </div>
        <div className="pill" style={{ padding: '9px 13px' }}>
          <span style={{ color: 'var(--amber)' }}>★</span> {Object.values(progress.stars).reduce((a, b) => a + b, 0)}/300
        </div>
      </div>

      <div className="world-strip" style={{ marginTop: 14 }}>
        {WORLDS.map((w) => (
          <button
            key={w.id}
            className={`world-chip${activeWorld === w.id ? ' active' : ''}`}
            onClick={() => jumpTo(w.id)}
          >
            {w.id}. {w.name}
          </button>
        ))}
      </div>

      {grouped.map(({ world, levels }) => {
        const done = levels.filter((l) => progress.stars[String(l.id)]).length
        return (
          <div
            key={world.id}
            className="world-block"
            ref={(el) => {
              refs.current[world.id] = el
            }}
            style={{ scrollMarginTop: 12 }}
          >
            <div className="world-title">
              <span className="num">Chapter {world.id}</span>
              <span className="pill" style={{ marginLeft: 'auto', padding: '4px 9px', fontSize: 10.5 }}>
                {done}/{levels.length}
              </span>
            </div>
            <h2>{world.name}</h2>
            <p className="world-blurb">{world.blurb}</p>

            <div className="level-path">
              {levels.map((lvl, idx) => {
                const stars = progress.stars[String(lvl.id)] ?? 0
                const unlocked = isUnlocked(lvl.id)
                const isCurrent = unlocked && !stars
                const side = idx % 2 === 0 ? 'left' : 'right'
                return (
                  <div className="level-row" key={lvl.id}>
                    <div className={`level-meta ${side}`}>
                      <div className="lname">{lvl.name}</div>
                      <div className="stars">
                        {[0, 1, 2].map((i) => (
                          <span key={i} className={`star${i < stars ? ' on' : ''}`}>
                            <StarIcon size={11} filled={i < stars} />
                          </span>
                        ))}
                      </div>
                    </div>
                    <button
                      className={`level-node${stars ? ' done' : ''}${isCurrent ? ' current' : ''}${unlocked ? '' : ' locked'}`}
                      onClick={() => unlocked && onStartLevel(lvl.id)}
                      disabled={!unlocked}
                      aria-label={`Level ${lvl.id} ${lvl.name}`}
                    >
                      {unlocked ? lvl.id : <LockIcon size={17} />}
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
      <div style={{ height: 20 }} />
    </div>
  )
}
