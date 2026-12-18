import { useState } from 'react'
import type { Progress } from '../types'
import { LEVELS, TOPIC_META, TOPICS, TOTAL_QUESTIONS } from '../lib/bank'
import { ACHIEVEMENTS, accuracy, levelThreshold, playerLevel, rankFor, topicMastery } from '../lib/game'
import { bestStreak } from '../lib/storage'
import { APK_URL } from '../lib/links'
import { CoinIcon, FlameIcon } from '../components/Icons'
import { Glyph, TopicGlyph, type GlyphName } from '../components/Glyph'

type Props = {
  progress: Progress
  onToggleSound: () => void
  onToggleHaptics: () => void
  onReset: () => void
  onRename: (name: string) => void
}

export function ProfileScreen({ progress, onToggleSound, onToggleHaptics, onReset, onRename }: Props) {
  const { level, into, span } = playerLevel(progress.xp)
  const acc = accuracy(progress.stats.answered, progress.stats.correct)
  const completed = Object.keys(progress.stars).length
  const totalStars = Object.values(progress.stars).reduce((a, b) => a + b, 0)
  const unlocked = ACHIEVEMENTS.filter((a) => a.progress(progress) >= a.goal).length
  const [confirmReset, setConfirmReset] = useState(false)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(progress.name)

  const circumference = 2 * Math.PI * 52
  const dash = (Math.min(1, into / span) * circumference).toFixed(1)

  return (
    <div className="screen">
      <div className="row between" style={{ padding: '4px 2px 0' }}>
        <h1 style={{ fontSize: 26, fontWeight: 800 }}>Profile</h1>
        <span className="pill">
          <span style={{ color: 'var(--amber)' }}><Glyph name="medal" size={13} /></span> {unlocked}/{ACHIEVEMENTS.length} badges
        </span>
      </div>

      <div className="card profile-hero">
        <div className="ring-wrap">
          <svg width="116" height="116">
            <circle cx="58" cy="58" r="52" stroke="rgba(255,255,255,.09)" strokeWidth="8" fill="none" />
            <circle
              cx="58"
              cy="58"
              r="52"
              stroke="url(#ringGrad)"
              strokeWidth="8"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={`${dash} ${circumference}`}
            />
            <defs>
              <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#8b5cf6" />
                <stop offset="55%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#22d3ee" />
              </linearGradient>
            </defs>
          </svg>
          <div className="ring-center">
            <div className="lv">{level}</div>
            <div className="lb">level</div>
          </div>
        </div>
        {editing ? (
          <div className="row gap-8" style={{ justifyContent: 'center' }}>
            <input
              value={draft}
              maxLength={18}
              onChange={(e) => setDraft(e.target.value)}
              style={{
                background: 'rgba(255,255,255,.07)',
                border: '1px solid var(--border-strong)',
                borderRadius: 10,
                padding: '8px 12px',
                color: 'var(--text)',
                fontSize: 14,
                width: 170,
                textAlign: 'center',
              }}
            />
            <button
              className="btn btn-primary"
              style={{ padding: '8px 14px', fontSize: 13 }}
              onClick={() => {
                onRename(draft.trim() || 'Explorer')
                setEditing(false)
              }}
            >
              Save
            </button>
          </div>
        ) : (
          <h2 style={{ fontSize: 20 }}>
            {progress.name}{' '}
            <button className="tiny" style={{ color: 'var(--cyan)', marginLeft: 6 }} onClick={() => setEditing(true)}>
              edit
            </button>
          </h2>
        )}
        <p className="muted small" style={{ margin: '4px 0 0' }}>
          {rankFor(level)} · {into}/{span} XP to next level
        </p>
        <div className="row gap-8" style={{ justifyContent: 'center', marginTop: 12 }}>
          <span className="coin-pill">
            <CoinIcon size={13} /> {progress.coins.toLocaleString()}
          </span>
          <span className="flame-pill">
            <FlameIcon size={13} /> {progress.streakDays} day streak
          </span>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat">
          <div className="v">{progress.stats.answered.toLocaleString()}</div>
          <div className="l">Answered</div>
        </div>
        <div className="stat">
          <div className="v">{acc}%</div>
          <div className="l">Accuracy</div>
        </div>
        <div className="stat">
          <div className="v">{bestStreak()}</div>
          <div className="l">Best streak</div>
        </div>
      </div>

      <div className="stat-grid" style={{ marginTop: 10 }}>
        <div className="stat">
          <div className="v">
            {completed}/{LEVELS.length}
          </div>
          <div className="l">Levels</div>
        </div>
        <div className="stat">
          <div className="v">
            {totalStars}/{LEVELS.length * 3}
          </div>
          <div className="l">Stars</div>
        </div>
        <div className="stat">
          <div className="v">{progress.xp.toLocaleString()}</div>
          <div className="l">Total XP</div>
        </div>
      </div>

      <div className="section-head">
        <h2>Topic mastery</h2>
        <span>{TOTAL_QUESTIONS.toLocaleString()} questions</span>
      </div>

      {TOPICS.map((topic) => {
        const meta = TOPIC_META[topic]
        const mastery = topicMastery(progress, topic)
        const stat = progress.stats.byTopic[topic]
        return (
          <div key={topic} className="topic-stat-row" style={{ ['--accent' as string]: meta.color }}>
            <div className="ts-icon"><TopicGlyph topic={topic} size={17} /></div>
            <div className="ts-body">
              <div className="row between">
                <span className="t">{meta.label}</span>
                <span className="tiny muted">{mastery}%</span>
              </div>
              <div className="s">
                {stat?.correct ?? 0} correct of {stat?.answered ?? 0} answered
              </div>
              <div className="bar">
                <i style={{ width: `${mastery}%` }} />
              </div>
            </div>
          </div>
        )
      })}

      <div className="section-head">
        <h2>Achievements</h2>
        <span>
          {unlocked}/{ACHIEVEMENTS.length}
        </span>
      </div>

      <div className="ach-grid">
        {ACHIEVEMENTS.map((a) => {
          const value = Math.min(a.goal, a.progress(progress))
          const done = value >= a.goal
          return (
            <div key={a.id} className={`ach${done ? ' unlocked' : ''}`} title={a.blurb}>
              <div className="ai" style={{ display: 'flex', justifyContent: 'center', color: done ? 'var(--amber)' : 'var(--muted-2)' }}>
                <Glyph name={done ? (a.icon as GlyphName) : 'lock'} size={22} />
              </div>
              <div className="an">{a.title}</div>
              <div className="ap">{done ? 'Unlocked' : `${value}/${a.goal}`}</div>
            </div>
          )
        })}
      </div>

      <div className="section-head">
        <h2>Settings</h2>
      </div>

      <div className="settings-row">
        <span>Sound effects</span>
        <button className={`switch${progress.settings.sound ? ' on' : ''}`} onClick={onToggleSound} aria-label="Toggle sound" />
      </div>
      <div className="settings-row">
        <span>Haptics</span>
        <button className={`switch${progress.settings.haptics ? ' on' : ''}`} onClick={onToggleHaptics} aria-label="Toggle haptics" />
      </div>
      <div className="settings-row" style={{ cursor: 'pointer' }} onClick={() => setConfirmReset(true)}>
        <span style={{ color: 'var(--rose)' }}>Reset all progress</span>
        <span className="muted">→</span>
      </div>

      <div className="section-head">
        <h2>About</h2>
      </div>
      <a
        href={APK_URL}
        className="btn btn-primary btn-block"
        style={{ textDecoration: 'none', marginBottom: 10 }}
        download
      >
        ⬇ Download the Android app
      </a>
      <div className="card" style={{ padding: 16, fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.6 }}>
        <b style={{ color: 'var(--text)' }}>QuizAtlas 1.0</b>
        <br />
        {TOTAL_QUESTIONS.toLocaleString()} questions · {LEVELS.length} levels · {TOPICS.length} topics
        <br />
        Landmark photography from Wikimedia Commons contributors. Flag graphics from flagcdn.com. Country data from the
        mledoze/countries dataset, element data from the Periodic-Table-JSON dataset.
        <br />
        <span className="tiny">Next player XP milestone: {levelThreshold(level + 1).toLocaleString()} XP</span>
      </div>
      <div style={{ height: 24 }} />

      {confirmReset && (
        <div className="modal-backdrop" onClick={() => setConfirmReset(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Reset everything?</h3>
            <p>This clears your XP, coins, stars, streak and achievements on this device. It cannot be undone.</p>
            <div className="row gap-10">
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setConfirmReset(false)}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                style={{ flex: 1, background: 'linear-gradient(135deg,#fb7185,#f43f5e)', color: '#1a0308' }}
                onClick={() => {
                  onReset()
                  setConfirmReset(false)
                }}
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
