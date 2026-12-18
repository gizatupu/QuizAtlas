import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { AnswerRecord, Progress, QuizMode, QuizResult, Question } from '../types'
import { LEVEL_QUESTIONS, LEVELS, TOPIC_META, dailyQuestions, getLevel, marathonQuestions, practiceQuestions, todayKey } from '../lib/bank'
import { starsFor } from '../lib/game'
import { haptic, sfx } from '../lib/sound'
import { CloseIcon, HeartIcon } from '../components/Icons'
import { Glyph, TopicGlyph } from '../components/Glyph'

type Props = {
  mode: QuizMode
  progress: Progress
  onExit: () => void
  onFinish: (result: QuizResult) => void
  onSpend: (coins: number) => boolean
  notify: (message: string) => void
}

type State = {
  idx: number
  picked: number | null
  locked: boolean
  eliminated: number[]
  hearts: number
  streak: number
  maxStreak: number
  answers: AnswerRecord[]
  timeLeft: number
  xp: number
  coins: number
  skipped: number
}

const LETTERS = ['A', 'B', 'C', 'D']

export function QuizScreen({ mode, progress, onExit, onFinish, onSpend, notify }: Props) {
  const level = mode.kind === 'level' ? getLevel(mode.levelId) : undefined

  const questions = useMemo<Question[]>(() => {
    if (mode.kind === 'level') return LEVEL_QUESTIONS[mode.levelId] ?? []
    if (mode.kind === 'daily') return dailyQuestions()
    if (mode.kind === 'marathon') return marathonQuestions(40, progress.seen)
    return practiceQuestions(mode.topic, 20, progress.seen)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode])

  const perQuestion = mode.kind === 'level' ? level?.timePerQuestion ?? 20 : mode.kind === 'topic' ? 0 : mode.kind === 'daily' ? 20 : 18
  const heartsEnabled = mode.kind !== 'topic'
  const startHearts = heartsEnabled ? 3 : 0

  const [st, setSt] = useState<State>({
    idx: 0,
    picked: null,
    locked: false,
    eliminated: [],
    hearts: startHearts,
    streak: 0,
    maxStreak: 0,
    answers: [],
    timeLeft: perQuestion,
    xp: 0,
    coins: 0,
    skipped: 0,
  })
  const [confirmExit, setConfirmExit] = useState(false)
  const [floatXp, setFloatXp] = useState<{ id: number; amount: number } | null>(null)
  const finishedRef = useRef(false)
  const advanceRef = useRef<number | null>(null)
  const answeredRef = useRef(-1)
  const soundOn = progress.settings.sound
  const hapticsOn = progress.settings.haptics

  const q = questions[st.idx]

  const play = useCallback(
    (kind: 'correct' | 'wrong' | 'tap' | 'coin') => {
      if (!soundOn) return
      sfx[kind]()
    },
    [soundOn],
  )

  const buzz = useCallback(
    (pattern: number | number[]) => {
      if (hapticsOn) haptic(pattern)
    },
    [hapticsOn],
  )

  const finish = useCallback(
    (s: State, completed: boolean) => {
      if (finishedRef.current) return
      finishedRef.current = true
      if (advanceRef.current) window.clearTimeout(advanceRef.current)
      const total = questions.length
      const mistakes = s.answers.filter((a) => !a.correct).length
      const correctCount = s.answers.filter((a) => a.correct).length
      const passed = mode.kind === 'topic' ? true : s.hearts > 0 && completed
      const stars = mode.kind === 'level' ? starsFor(mistakes, total) : 0
      let xp = s.xp
      let coins = s.coins
      if (mode.kind === 'level' && passed && level) {
        xp += level.xpReward
        coins += level.coinReward
      }
      if (mode.kind === 'daily' && progress.daily?.date !== todayKey()) {
        xp += 50
        coins += 25
      }
      if (mistakes === 0 && s.answers.length === total && mode.kind !== 'topic') {
        xp += 25
      }
      if (mode.kind === 'marathon') {
        xp += correctCount * 2
        coins += Math.floor(correctCount / 3) * 5
      }
      onFinish({
        mode,
        answers: s.answers,
        xp,
        coins,
        stars,
        maxStreak: s.maxStreak,
        perfect: mistakes === 0 && s.answers.length === total,
        passed,
      })
    },
    [level, mode, onFinish, progress.daily, questions.length],
  )

  const advance = useCallback(
    (s: State) => {
      if (s.hearts <= 0 && heartsEnabled) return finish(s, false)
      if (s.idx + 1 >= questions.length) return finish(s, true)
      setSt({
        ...s,
        idx: s.idx + 1,
        picked: null,
        locked: false,
        eliminated: [],
        timeLeft: perQuestion,
      })
    },
    [finish, heartsEnabled, perQuestion, questions.length],
  )

  const answer = useCallback(
    (index: number | null) => {
      if (st.locked || finishedRef.current || answeredRef.current === st.idx) return
      answeredRef.current = st.idx
      const current = questions[st.idx]
      if (!current) return
      const correct = index !== null && index === current.answer
      const record: AnswerRecord = {
        question: current,
        picked: index,
        correct,
        timedOut: index === null,
      }
      const streak = correct ? st.streak + 1 : 0
      const bonus = correct ? Math.min(streak, 5) * 2 : 0
      const gainedXp = correct ? 10 + current.difficulty * 5 + bonus : 0
      const gainedCoins = correct ? 4 + current.difficulty * 2 : 0
      const next: State = {
        ...st,
        picked: index,
        locked: true,
        hearts: correct || !heartsEnabled ? st.hearts : st.hearts - 1,
        streak,
        maxStreak: Math.max(st.maxStreak, streak),
        answers: [...st.answers, record],
        xp: st.xp + gainedXp,
        coins: st.coins + gainedCoins,
        skipped: st.skipped,
      }
      setSt(next)
      if (correct) {
        play('correct')
        buzz(14)
        setFloatXp({ id: Date.now(), amount: gainedXp })
      } else {
        play('wrong')
        buzz([16, 40, 16])
      }
      if (correct) {
        advanceRef.current = window.setTimeout(() => advance(next), 2400)
      }
    },
    [advance, buzz, heartsEnabled, play, questions, st],
  )

  useEffect(() => {
    if (perQuestion === 0) return
    if (st.locked) return
    const id = window.setInterval(() => {
      setSt((s) => (s.locked ? s : { ...s, timeLeft: Math.max(0, s.timeLeft - 0.1) }))
    }, 100)
    return () => window.clearInterval(id)
  }, [perQuestion, st.locked, st.idx])

  useEffect(() => {
    if (perQuestion > 0 && st.timeLeft <= 0 && !st.locked && !finishedRef.current) {
      answer(null)
    }
  }, [answer, perQuestion, st.locked, st.timeLeft])

  useEffect(() => {
    return () => {
      if (advanceRef.current) window.clearTimeout(advanceRef.current)
    }
  }, [])

  const skip = () => {
    if (st.locked || answeredRef.current === st.idx) return
    answeredRef.current = st.idx
    if (!onSpend(60)) return notify('Not enough coins for a skip')
    play('coin')
    buzz(10)
    const next: State = {
      ...st,
      locked: true,
      picked: null,
      streak: 0,
      skipped: st.skipped + 1,
      answers: [...st.answers, { question: q, picked: null, correct: false, timedOut: false }],
    }
    setSt(next)
    advanceRef.current = window.setTimeout(() => advance(next), 500)
  }

  const fifty = () => {
    if (st.locked || st.eliminated.length) return
    if (!onSpend(40)) return notify('Not enough coins for 50:50')
    const wrong = [0, 1, 2, 3].filter((i) => i !== q.answer)
    const removed = wrong.sort(() => Math.random() - 0.5).slice(0, 2)
    setSt({ ...st, eliminated: removed })
    play('coin')
    buzz(10)
  }

  const freeze = () => {
    if (st.locked || perQuestion === 0) return
    if (!onSpend(30)) return notify('Not enough coins for extra time')
    setSt({ ...st, timeLeft: st.timeLeft + 12 })
    play('coin')
    buzz(10)
  }

  const exitNow = () => {
    if (advanceRef.current) window.clearTimeout(advanceRef.current)
    onExit()
  }

  if (!q) {
    return (
      <div className="quiz">
        <div className="empty">No questions available.</div>
        <button className="btn btn-ghost" onClick={onExit}>
          Back
        </button>
      </div>
    )
  }

  const meta = TOPIC_META[q.topic]
  const progressPct = ((st.idx + (st.locked ? 1 : 0)) / questions.length) * 100
  const timerPct = perQuestion > 0 ? (st.timeLeft / perQuestion) * 100 : 100
  const timerClass = st.timeLeft <= 4 ? 'danger' : st.timeLeft <= 8 ? 'warn' : ''
  const feedbackGood = st.picked !== null && st.picked === q.answer

  return (
    <div className="quiz">
      <div className="quiz-head">
        <button className="icon-btn" onClick={() => (mode.kind === 'level' || mode.kind === 'marathon' ? setConfirmExit(true) : exitNow())} aria-label="Quit">
          <CloseIcon size={16} />
        </button>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
        {heartsEnabled ? (
          <div className="hearts">
            {[0, 1, 2].map((i) => (
              <span key={i} className={`heart${i < st.hearts ? '' : ' off'}`}>
                <HeartIcon size={14} filled={i < st.hearts} />
              </span>
            ))}
          </div>
        ) : (
          <span className="pill" style={{ padding: '5px 9px', fontSize: 10.5 }}>
            {st.idx + 1}/{questions.length}
          </span>
        )}
      </div>

      {perQuestion > 0 && (
        <div className="timer-track">
          <div className={`timer-fill ${timerClass}`} style={{ width: `${timerPct}%` }} />
        </div>
      )}

      <div className="quiz-body">
        <div className="q-meta">
          <span className="chip topic" style={{ ['--accent' as string]: meta.color }}>
            <TopicGlyph topic={q.topic} size={13} /> {meta.label}
          </span>
          <span className="chip">
            <span className="difficulty">
              {[1, 2, 3].map((d) => (
                <span key={d} className={`dot${d <= q.difficulty ? ' on' : ''}`} />
              ))}
            </span>
            {q.difficulty === 1 ? 'Easy' : q.difficulty === 2 ? 'Medium' : 'Hard'}
          </span>
          {st.streak >= 2 && (
            <span className="combo">
              <Glyph name="flame" size={12} filled /> {st.streak} streak · x{Math.min(3, 1 + Math.floor(st.streak / 2))}
            </span>
          )}
          {floatXp && (
            <span className="xp-float" key={floatXp.id}>
              +{floatXp.amount} XP
            </span>
          )}
        </div>

        <div className="q-card">
          <div className="q-text">{q.question}</div>
          {q.image && !q.optionImages && (
            <div className={`q-image${q.topic === 'flags' ? ' flag' : ''}`}>
              <img src={q.image} alt="Quiz illustration" loading="eager" />
            </div>
          )}
        </div>

        {q.optionImages ? (
          <div className="option-grid-images">
            {q.options.map((opt, i) => {
              const isCorrect = i === q.answer
              const isPicked = st.picked === i
              const cls = !st.locked ? '' : isCorrect ? 'correct' : isPicked ? 'wrong' : 'dim'
              return (
                <button
                  key={opt + i}
                  className={`flag-option ${cls}`}
                  disabled={st.locked}
                  onClick={() => answer(i)}
                  aria-label={opt}
                >
                  <img src={q.optionImages?.[i]} alt={`Flag option ${LETTERS[i]}`} loading="eager" />
                  <span>{st.locked ? opt : LETTERS[i]}</span>
                </button>
              )
            })}
          </div>
        ) : (
          <div className="options">
            {q.options.map((opt, i) => {
              const isCorrect = i === q.answer
              const isPicked = st.picked === i
              const dimmed = st.eliminated.includes(i)
              const cls = dimmed
                ? 'dim'
                : !st.locked
                  ? ''
                  : isCorrect
                    ? 'correct'
                    : isPicked
                      ? 'wrong'
                      : 'dim'
              return (
                <button
                  key={opt + i}
                  className={`option ${cls}`}
                  disabled={st.locked || dimmed}
                  onClick={() => answer(i)}
                >
                  <span className="key">{LETTERS[i]}</span>
                  <span style={{ flex: 1 }}>{opt}</span>
                </button>
              )
            })}
          </div>
        )}

        {!st.locked && (
          <div className="powerups">
            <button className="powerup" onClick={fifty} disabled={Boolean(st.eliminated.length)}>
              <span className="ico"><Glyph name="scissors" size={15} /></span>
              50:50 · 40
            </button>
            <button className="powerup" onClick={freeze} disabled={perQuestion === 0}>
              <span className="ico"><Glyph name="clock" size={15} /></span>
              +12s · 30
            </button>
            <button className="powerup" onClick={skip}>
              <span className="ico"><Glyph name="skip" size={15} /></span>
              Skip · 60
            </button>
          </div>
        )}

        {st.locked && (
          <div className={`feedback ${feedbackGood ? 'good' : 'bad'}`} aria-live="polite">
            <div className="title">
              {feedbackGood ? (
                <>
                  <span style={{ color: 'var(--emerald)' }}><Glyph name="check" size={16} /></span> Correct
                </>
              ) : st.picked === null ? (
                <>
                  <span style={{ color: 'var(--amber)' }}><Glyph name="clock" size={16} /></span> Time up
                </>
              ) : (
                <>
                  <span style={{ color: 'var(--rose)' }}><Glyph name="cross" size={16} /></span> Not quite
                </>
              )}
              {feedbackGood && st.streak >= 3 && <span className="pill" style={{ marginLeft: 'auto', padding: '3px 8px', fontSize: 10 }}>
                  <Glyph name="flame" size={11} filled /> {st.streak} streak
                </span>}
            </div>
            {!feedbackGood && (
              <div className="explain">
                Correct answer: <b style={{ color: 'var(--emerald)' }}>{q.options[q.answer]}</b>
              </div>
            )}
            {q.explanation && <div className="explain">{q.explanation}</div>}
            <button className="btn btn-primary btn-block" onClick={() => advance(st)}>
              Continue →
            </button>
          </div>
        )}
      </div>

      {confirmExit && (
        <div className="modal-backdrop" onClick={() => setConfirmExit(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Leave this run?</h3>
            <p>Your progress in this {mode.kind === 'level' ? 'level' : 'marathon'} will not be saved.</p>
            <div className="row gap-10">
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setConfirmExit(false)}>
                Keep playing
              </button>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={exitNow}>
                Quit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
