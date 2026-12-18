import { useEffect, useState } from 'react'
import type { Progress, QuizResult } from '../types'
import { TOPIC_META, getLevel, nextLevelId } from '../lib/bank'
import { accuracy, playerLevel } from '../lib/game'
import { Confetti } from '../components/Confetti'
import { StarIcon } from '../components/Icons'
import { Glyph } from '../components/Glyph'

type Props = {
  result: QuizResult
  progress: Progress
  leveledUp: number | null
  onNext: () => void
  onRetry: () => void
  onHome: () => void
}

export function ResultScreen({ result, progress, leveledUp, onNext, onRetry, onHome }: Props) {
  const total = result.answers.length
  const correct = result.answers.filter((a) => a.correct).length
  const acc = accuracy(total, correct)
  const level = result.mode.kind === 'level' ? getLevel(result.mode.levelId) : undefined
  const nextId = level ? nextLevelId(level.id) : null
  const [confetti, setConfetti] = useState(0)
  const [showAll, setShowAll] = useState(false)

  useEffect(() => {
    if (result.passed && result.stars > 0) {
      setConfetti(Date.now())
    }
  }, [result])

  const wrong = result.answers.filter((a) => !a.correct)
  const shown = showAll ? result.answers : wrong.slice(0, 4)

  const badge = result.mode.kind === 'topic' ? 'target' : result.passed ? (result.stars === 3 ? 'crown' : 'sparkles') : 'compass'
  const title =
    result.mode.kind === 'topic'
      ? 'Practice complete'
      : result.passed
        ? result.stars === 3
          ? 'Perfect run'
          : 'Level cleared'
        : 'Out of hearts'

  return (
    <div className="result-screen">
      <Confetti trigger={confetti} />
      <div className="result-hero">
        <div className="result-badge">
          <Glyph name={badge as 'target' | 'crown' | 'sparkles' | 'compass'} size={44} />
        </div>
        <h1>{title}</h1>
        <p>
          {level
            ? `${level.name} · Chapter ${level.world}`
            : result.mode.kind === 'daily'
              ? 'Daily challenge'
              : result.mode.kind === 'marathon'
                ? 'Marathon run'
                : `${TOPIC_META[result.mode.kind === 'topic' ? result.mode.topic : 'general'].label} practice`}
        </p>
        {result.mode.kind === 'level' && (
          <div className="big-stars">
            {[0, 1, 2].map((i) => (
              <span key={i} className={`star${i < result.stars ? ' on' : ''}`} style={{ animationDelay: `${i * 0.13}s` }}>
                <StarIcon size={34} filled={i < result.stars} />
              </span>
            ))}
          </div>
        )}
      </div>

      {leveledUp && (
        <div
          className="card"
          style={{
            padding: '13px 16px',
            marginBottom: 12,
            background: 'linear-gradient(120deg, rgba(251,191,36,.2), rgba(139,92,246,.14))',
            borderColor: 'rgba(251,191,36,.35)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <span style={{ color: 'var(--amber)' }}>
            <Glyph name="sparkles" size={20} />
          </span>
          <div>
            <div className="bold" style={{ fontSize: 14 }}>Player level {leveledUp} reached</div>
            <div className="tiny muted">Keep going to unlock a new rank title.</div>
          </div>
        </div>
      )}

      <div className="stat-grid">
        <div className="stat">
          <div className="v" style={{ color: 'var(--lime)' }}>+{result.xp}</div>
          <div className="l">XP</div>
        </div>
        <div className="stat">
          <div className="v" style={{ color: 'var(--amber)' }}>+{result.coins}</div>
          <div className="l">Coins</div>
        </div>
        <div className="stat">
          <div className="v">{acc}%</div>
          <div className="l">Accuracy</div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 14, padding: 16 }}>
        <div className="row between">
          <span className="small muted">Correct answers</span>
          <span className="bold">
            {correct}/{total}
          </span>
        </div>
        <div className="bar" style={{ marginTop: 8, ['--accent' as string]: 'var(--grad-cool)' }}>
          <i style={{ width: `${acc}%`, background: 'linear-gradient(90deg,#22d3ee,#34d399)' }} />
        </div>
        <div className="row between" style={{ marginTop: 14 }}>
          <span className="small muted">Best streak</span>
          <span className="bold" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <span style={{ color: 'var(--rose)' }}><Glyph name="flame" size={14} filled /></span> {result.maxStreak}
          </span>
        </div>
        {result.perfect && (
          <div className="pill" style={{ marginTop: 12, color: 'var(--lime)', borderColor: 'rgba(163,230,53,.4)' }}>
            <Glyph name="diamond" size={14} /> Perfect bonus +25 XP
          </div>
        )}
      </div>

      {shown.length > 0 && (
        <>
          <div className="section-head">
            <h2>{wrong.length ? 'Review your misses' : 'Answer review'}</h2>
            {wrong.length > 4 && (
              <button className="small" style={{ color: 'var(--cyan)' }} onClick={() => setShowAll((v) => !v)}>
                {showAll ? 'Show less' : `Show all ${wrong.length}`}
              </button>
            )}
          </div>
          <div className="review">
            {shown.map((a, i) => (
              <div key={i} className={`review-item${a.correct ? '' : ' bad'}`}>
                <div className="rq">{a.question.question}</div>
                <div className="ra">
                  {a.correct ? 'You answered ' : a.timedOut ? 'You ran out of time. ' : 'You answered '}
                  <b>{a.question.options[a.question.answer]}</b>
                  {!a.correct && a.picked !== null && <> (you chose {a.question.options[a.picked]})</>}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <div className="center tiny muted" style={{ marginTop: 14 }}>
        {progress.xp.toLocaleString()} XP total · player level {playerLevel(progress.xp).level}
      </div>

      <div style={{ marginTop: 16, display: 'grid', gap: 10 }}>
        {result.mode.kind === 'level' && result.passed && nextId && (
          <button className="btn btn-primary btn-block" onClick={onNext}>
            Next level →
          </button>
        )}
        <button className={`btn ${result.mode.kind === 'level' && result.passed && nextId ? 'btn-ghost' : 'btn-primary'} btn-block`} onClick={onRetry}>
          Play again
        </button>
        <button className="btn btn-ghost btn-block" onClick={onHome}>
          Back to home
        </button>
      </div>
    </div>
  )
}
