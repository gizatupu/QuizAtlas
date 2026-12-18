import type { Progress, Topic } from '../types'
import { TOPIC_COUNTS, TOPIC_META, TOPICS, TOTAL_QUESTIONS, todayKey } from '../lib/bank'
import { bestStreak } from '../lib/storage'
import { topicMastery } from '../lib/game'
import { StarIcon } from '../components/Icons'
import { Glyph, TopicGlyph } from '../components/Glyph'

type Props = {
  progress: Progress
  onStartTopic: (topic: Topic) => void
  onStartDaily: () => void
  onStartMarathon: () => void
}

export function PlayScreen({ progress, onStartTopic, onStartDaily, onStartMarathon }: Props) {
  const dailyDone = progress.daily?.date === todayKey()

  return (
    <div className="screen">
      <h1 style={{ fontSize: 26, fontWeight: 800, padding: '4px 2px 0' }}>Play</h1>
      <p className="muted small" style={{ margin: '4px 0 16px' }}>
        Pick a mode. Every answer earns XP and coins.
      </p>

      <button
        className="card"
        onClick={onStartDaily}
        style={{
          width: '100%',
          padding: 20,
          textAlign: 'left',
          background: 'linear-gradient(150deg, rgba(251,191,36,.18), rgba(251,113,133,.07))',
          borderColor: 'rgba(251,191,36,.28)',
          marginBottom: 12,
        }}
      >
        <div className="row between">
          <span className="hero-label" style={{ color: '#fcd34d' }}>
            Daily challenge
          </span>
          <span className="pill" style={{ padding: '4px 9px', fontSize: 10.5 }}>
            {dailyDone ? 'played' : '+50 XP bonus'}
          </span>
        </div>
        <h2 style={{ fontSize: 21, marginTop: 8 }}>{dailyDone ? 'Come back tomorrow' : '10 questions. All topics.'}</h2>
        <p className="muted small" style={{ margin: '6px 0 0' }}>
          {dailyDone
            ? `Today's score: ${progress.daily?.score}/${progress.daily?.total}. You can replay it as practice.`
            : 'Everyone gets the same set. Keep your streak alive.'}
        </p>
        <div className="row gap-8" style={{ marginTop: 14 }}>
          <span className="pill">
            <span style={{ color: 'var(--rose)' }}><Glyph name="flame" size={12} filled /></span> {progress.streakDays} day streak
          </span>
          <span className="pill">
            <Glyph name="calendar" size={12} /> {new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
          </span>
        </div>
      </button>

      <button className="mode-card" onClick={onStartMarathon} style={{ marginBottom: 12 }}>
        <div className="mode-icon" style={{ ['--icon-bg' as string]: 'rgba(139,92,246,.26)' }}><Glyph name="infinity" size={20} /></div>
        <div style={{ flex: 1 }}>
          <h3>Marathon</h3>
          <p>Endless run. Three lives, rising difficulty, best streak {bestStreak()}.</p>
        </div>
        <span className="mode-arrow">→</span>
      </button>

      <div className="section-head">
        <h2>Topic practice</h2>
        <span>{TOTAL_QUESTIONS.toLocaleString()} questions</span>
      </div>

      {TOPICS.map((topic) => {
        const meta = TOPIC_META[topic]
        const mastery = topicMastery(progress, topic)
        const stat = progress.stats.byTopic[topic]
        return (
          <button
            key={topic}
            className="topic-stat-row"
            onClick={() => onStartTopic(topic)}
            style={{ width: '100%', textAlign: 'left', ['--accent' as string]: meta.color }}
          >
            <div className="ts-icon"><TopicGlyph topic={topic} size={17} /></div>
            <div className="ts-body">
              <div className="row between">
                <span className="t">{meta.label}</span>
                <span className="tiny muted">{mastery}% mastery</span>
              </div>
              <div className="s">
                {TOPIC_COUNTS[topic].toLocaleString()} questions · {stat?.answered ?? 0} answered
              </div>
              <div className="bar">
                <i style={{ width: `${mastery}%` }} />
              </div>
            </div>
            <StarIcon size={15} filled={mastery >= 80} />
          </button>
        )
      })}

      <div className="bank-card" style={{ marginTop: 16 }}>
        <div style={{ color: "var(--cyan)" }}><Glyph name="trend" size={22} /></div>
        <div>
          New questions are added regularly. Practice mode always serves fresh questions first, so the bank grows with you.
        </div>
      </div>
    </div>
  )
}
