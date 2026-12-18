import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Progress, QuizMode, QuizResult, Topic } from './types'
import { HomeScreen } from './screens/HomeScreen'
import { LevelsScreen } from './screens/LevelsScreen'
import { PlayScreen } from './screens/PlayScreen'
import { ProfileScreen } from './screens/ProfileScreen'
import { QuizScreen } from './screens/QuizScreen'
import { ResultScreen } from './screens/ResultScreen'
import { HomeIcon, MapIcon, PlayIcon, UserIcon } from './components/Icons'
import { ACHIEVEMENTS, playerLevel } from './lib/game'
import { dayDiff, loadProgress, resetProgress, saveProgress, setBestStreak } from './lib/storage'
import { todayKey } from './lib/bank'

type Route = 'home' | 'levels' | 'play' | 'profile'

export default function App() {
  const [progress, setProgress] = useState<Progress>(() => loadProgress())
  const [route, setRoute] = useState<Route>('home')
  const [quizMode, setQuizMode] = useState<QuizMode | null>(null)
  const [result, setResult] = useState<QuizResult | null>(null)
  const [leveledUp, setLeveledUp] = useState<number | null>(null)
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null)

  useEffect(() => {
    saveProgress(progress)
  }, [progress])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [route, quizMode, result])

  const notify = useCallback((message: string) => {
    setToast({ id: Date.now(), message })
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2400)
    return () => clearTimeout(t)
  }, [toast])

  const startLevel = (id: number) => setQuizMode({ kind: 'level', levelId: id })
  const startTopic = (topic: Topic) => setQuizMode({ kind: 'topic', topic })
  const startDaily = () => setQuizMode({ kind: 'daily' })
  const startMarathon = () => setQuizMode({ kind: 'marathon' })

  const spend = useCallback((coins: number) => {
    let ok = false
    setProgress((prev) => {
      if (prev.coins < coins) return prev
      ok = true
      return { ...prev, coins: prev.coins - coins }
    })
    return ok
  }, [])

  const applyResult = useCallback((res: QuizResult) => {
    setBestStreak(res.maxStreak)
    setProgress((prev) => {
      const next: Progress = {
        ...prev,
        xp: prev.xp + res.xp,
        coins: prev.coins + res.coins,
        stars: { ...prev.stars },
        achievements: [...prev.achievements],
        stats: { answered: prev.stats.answered, correct: prev.stats.correct, byTopic: { ...prev.stats.byTopic } },
        seen: [...prev.seen],
      }

      if (res.mode.kind === 'level' && res.passed) {
        const key = String(res.mode.levelId)
        next.stars[key] = Math.max(next.stars[key] ?? 0, res.stars)
      }

      for (const a of res.answers) {
        next.stats.answered += 1
        const topic = a.question.topic
        const stat = next.stats.byTopic[topic] ?? { answered: 0, correct: 0 }
        stat.answered += 1
        if (a.correct) {
          next.stats.correct += 1
          stat.correct += 1
        }
        next.stats.byTopic[topic] = stat
        next.seen.push(a.question.id)
      }
      if (next.seen.length > 4000) next.seen = next.seen.slice(-4000)

      const today = todayKey()
      if (res.mode.kind === 'daily') {
        const score = res.answers.filter((a) => a.correct).length
        const prevScore = prev.daily?.date === today ? prev.daily.score : -1
        if (score > prevScore) next.daily = { date: today, score, total: res.answers.length }
      }

      if (prev.lastPlayed !== today) {
        next.streakDays = prev.lastPlayed && dayDiff(prev.lastPlayed, today) === 1 ? prev.streakDays + 1 : 1
        next.lastPlayed = today
      }

      const earned = new Set(next.achievements)
      if (res.perfect) earned.add('perfect')
      for (const a of ACHIEVEMENTS) {
        if (a.progress({ ...next, achievements: [...earned] }) >= a.goal) earned.add(a.id)
      }
      next.achievements = [...earned]

      const fresh = next.achievements.filter((id) => !prev.achievements.includes(id))
      if (fresh.length) {
        const names = fresh.map((id) => ACHIEVEMENTS.find((a) => a.id === id)?.title ?? id)
        setTimeout(() => notify(`Achievement unlocked: ${names.join(', ')}`), 600)
      }

      return next
    })
  }, [notify])

  const handleFinish = useCallback(
    (res: QuizResult) => {
      const before = playerLevel(progress.xp).level
      const after = playerLevel(progress.xp + res.xp).level
      setLeveledUp(after > before ? after : null)
      applyResult(res)
      setResult(res)
    },
    [applyResult, progress.xp],
  )

  const exitQuiz = () => setQuizMode(null)

  const retry = () => {
    if (!result) return
    setQuizMode(result.mode)
    setResult(null)
    setLeveledUp(null)
  }

  const nextLevel = () => {
    if (!result || result.mode.kind !== 'level') return
    setQuizMode({ kind: 'level', levelId: Math.min(100, result.mode.levelId + 1) })
    setResult(null)
    setLeveledUp(null)
  }

  const goHome = () => {
    setResult(null)
    setQuizMode(null)
    setLeveledUp(null)
    setRoute('home')
  }

  const navItems = useMemo(
    () => [
      { id: 'home' as Route, label: 'Home', icon: <HomeIcon size={20} /> },
      { id: 'levels' as Route, label: 'Journey', icon: <MapIcon size={20} /> },
      { id: 'play' as Route, label: 'Play', icon: <PlayIcon size={20} /> },
      { id: 'profile' as Route, label: 'Profile', icon: <UserIcon size={20} /> },
    ],
    [],
  )

  const inQuiz = Boolean(quizMode && !result)

  return (
    <div className="app">
      {result ? (
        <ResultScreen result={result} progress={progress} leveledUp={leveledUp} onNext={nextLevel} onRetry={retry} onHome={goHome} />
      ) : inQuiz && quizMode ? (
        <QuizScreen
          mode={quizMode}
          progress={progress}
          onExit={exitQuiz}
          onFinish={handleFinish}
          onSpend={spend}
          notify={notify}
        />
      ) : route === 'home' ? (
        <HomeScreen
          progress={progress}
          onStartLevel={startLevel}
          onStartTopic={startTopic}
          onStartDaily={startDaily}
          onStartMarathon={startMarathon}
          onOpenLevels={() => setRoute('levels')}
          onOpenProfile={() => setRoute('profile')}
        />
      ) : route === 'levels' ? (
        <LevelsScreen progress={progress} onStartLevel={startLevel} />
      ) : route === 'play' ? (
        <PlayScreen progress={progress} onStartTopic={startTopic} onStartDaily={startDaily} onStartMarathon={startMarathon} />
      ) : (
        <ProfileScreen
          progress={progress}
          onToggleSound={() => setProgress((p) => ({ ...p, settings: { ...p.settings, sound: !p.settings.sound } }))}
          onToggleHaptics={() => setProgress((p) => ({ ...p, settings: { ...p.settings, haptics: !p.settings.haptics } }))}
          onReset={() => setProgress(resetProgress())}
          onRename={(name) => setProgress((p) => ({ ...p, name }))}
        />
      )}

      {!inQuiz && !result && (
        <nav className="nav">
          <div className="nav-inner">
            {navItems.map((item) => (
              <button
                key={item.id}
                className={`nav-btn${route === item.id ? ' active' : ''}`}
                onClick={() => setRoute(item.id)}
              >
                <span className="ni">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </div>
        </nav>
      )}

      {toast && (
        <div className="toast" key={toast.id}>
          {toast.message}
        </div>
      )}
    </div>
  )
}
