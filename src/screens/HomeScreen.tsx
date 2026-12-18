import type { Progress, Topic } from '../types'
import { LEVELS, TOPIC_COUNTS, TOPIC_META, TOPICS, TOTAL_QUESTIONS, todayKey } from '../lib/bank'
import { accuracy, playerLevel, rankFor, topicMastery } from '../lib/game'
import { CoinIcon, FlameIcon, StarIcon } from '../components/Icons'
import { Glyph, TopicGlyph } from '../components/Glyph'

type Props = {
  progress: Progress
  onStartLevel: (id: number) => void
  onStartTopic: (topic: Topic) => void
  onStartDaily: () => void
  onStartMarathon: () => void
  onOpenLevels: () => void
  onOpenProfile: () => void
}

export function HomeScreen({ progress, onStartLevel, onStartTopic, onStartDaily, onStartMarathon, onOpenLevels, onOpenProfile }: Props) {
  const { level, into, span } = playerLevel(progress.xp)
  const completed = Object.keys(progress.stars).length
  const nextLevel = LEVELS.find((l) => !progress.stars[String(l.id)]) ?? LEVELS[LEVELS.length - 1]
  const dailyDone = progress.daily?.date === todayKey()
  const acc = accuracy(progress.stats.answered, progress.stats.correct)
  const totalStars = Object.values(progress.stars).reduce((a, b) => a + b, 0)

  return (
    <div className="screen">
      <div className="topbar">
        <button className="avatar" onClick={onOpenProfile} aria-label="Profile">
          {progress.name.slice(0, 1).toUpperCase()}
        </button>
        <div className="hello">
          <div className="name">Hey, {progress.name}</div>
          <div className="rank">
            <span>{rankFor(level)}</span>
            <span>·</span>
            <span>Level {level}</span>
          </div>
        </div>
        <div className="coin-pill">
          <CoinIcon size={13} />
          {progress.coins.toLocaleString()}
        </div>
        <div className="flame-pill">
          <FlameIcon size={13} />
          {progress.streakDays}
        </div>
      </div>

      <div className="card hero">
        <div className="hero-label">
          Chapter {nextLevel.world} · {nextLevel.worldName}
        </div>
        <h1>{completed === 0 ? 'Your journey begins' : `Level ${nextLevel.id}: ${nextLevel.name}`}</h1>
        <p>
          {completed === 0
            ? `${LEVELS.length} levels, ${TOTAL_QUESTIONS.toLocaleString()} questions across 7 topics.`
            : `${completed} of ${LEVELS.length} levels cleared · ${totalStars} stars earned`}
        </p>
        <div className="xp-track">
          <div className="xp-fill" style={{ width: `${Math.min(100, (into / span) * 100)}%` }} />
        </div>
        <div className="row between" style={{ marginTop: 7 }}>
          <span className="tiny muted">
            {into} / {span} XP to level {level + 1}
          </span>
          <span className="tiny muted">{acc}% accuracy</span>
        </div>
        <div className="hero-actions">
          <button className="btn btn-primary" onClick={() => onStartLevel(nextLevel.id)}>
            {completed === 0 ? 'Start playing' : 'Continue'} →
          </button>
          <button className="btn btn-ghost" onClick={onOpenLevels} style={{ flex: '0 0 auto' }}>
            Journey
          </button>
        </div>
      </div>

      <div className="section-head">
        <h2>Today</h2>
        <span>resets at midnight</span>
      </div>

      <button
        className="mode-card"
        onClick={onStartDaily}
        style={{ ['--icon-bg' as string]: 'linear-gradient(150deg, rgba(251,191,36,.28), rgba(251,113,133,.14))' }}
      >
        <div className="mode-icon"><Glyph name="calendar" size={20} /></div>
        <div style={{ flex: 1 }}>
          <h3>{dailyDone ? 'Daily challenge complete' : 'Daily challenge'}</h3>
          <p>
            {dailyDone
              ? `You scored ${progress.daily?.score}/${progress.daily?.total} today · replay for practice`
              : 'Ten questions, every topic, one shot at glory'}
          </p>
        </div>
        <div className="row gap-8">{dailyDone ? <StarIcon size={16} /> : <span className="pill" style={{ padding: '5px 9px' }}>+50 XP</span>}</div>
      </button>

      <div className="row gap-10" style={{ marginTop: 10 }}>
        <button className="mode-card" style={{ flex: 1, padding: 13 }} onClick={onStartMarathon}>
          <div className="mode-icon" style={{ ['--icon-bg' as string]: 'rgba(139,92,246,.24)', width: 38, height: 38 }}>
            <Glyph name="infinity" size={19} />
          </div>
          <div>
            <h3 style={{ fontSize: 13 }}>Marathon</h3>
            <p>Endless · 3 lives</p>
          </div>
        </button>
        <button className="mode-card" style={{ flex: 1, padding: 13 }} onClick={() => onStartTopic('flags')}>
          <div className="mode-icon" style={{ ['--icon-bg' as string]: 'rgba(167,139,250,.24)', width: 38, height: 38 }}>
            <Glyph name="flags" size={19} />
          </div>
          <div>
            <h3 style={{ fontSize: 13 }}>Flags</h3>
            <p>{TOPIC_COUNTS.flags} questions</p>
          </div>
        </button>
      </div>

      <div className="section-head">
        <h2>Explore topics</h2>
        <span>{TOTAL_QUESTIONS.toLocaleString()} questions</span>
      </div>

      <div className="topic-grid">
        {TOPICS.map((topic) => {
          const meta = TOPIC_META[topic]
          const mastery = topicMastery(progress, topic)
          return (
            <button
              key={topic}
              className="topic-tile"
              onClick={() => onStartTopic(topic)}
              style={{ ['--tint' as string]: `${meta.color}55`, ['--accent' as string]: meta.color }}
            >
              <div className="topic-icon"><TopicGlyph topic={topic} size={19} /></div>
              <h3>{meta.label}</h3>
              <div className="count">{TOPIC_COUNTS[topic].toLocaleString()} questions</div>
              <div className="mastery">
                <i style={{ width: `${mastery}%` }} />
              </div>
            </button>
          )
        })}
        <button className="topic-tile" onClick={onOpenLevels} style={{ ['--tint' as string]: 'rgba(139,92,246,.4)' }}>
          <div className="topic-icon"><Glyph name="trophy" size={19} /></div>
          <h3>All 100 levels</h3>
          <div className="count">
            {completed}/{LEVELS.length} cleared
          </div>
          <div className="mastery">
            <i style={{ width: `${completed}%` }} />
          </div>
        </button>
      </div>

      <div className="section-head">
        <h2>Your atlas</h2>
        <span>live</span>
      </div>
      <div className="bank-card">
        <div style={{ color: "var(--cyan)" }}><Glyph name="globe" size={22} /></div>
        <div>
          <b>{TOTAL_QUESTIONS.toLocaleString()} questions</b> across {TOPICS.length} topics and {LEVELS.length} levels — and the bank keeps
          growing.
          <div style={{ marginTop: 4 }}>
            {progress.stats.answered.toLocaleString()} answered · {progress.stats.correct.toLocaleString()} correct
          </div>
        </div>
      </div>
    </div>
  )
}
