import type { Progress } from '../types'

const KEY = 'quizatlas.progress.v1'

export const defaultProgress = (): Progress => ({
  version: 1,
  name: 'Explorer',
  xp: 0,
  coins: 120,
  stars: {},
  achievements: [],
  stats: { answered: 0, correct: 0, byTopic: {} },
  seen: [],
  daily: null,
  streakDays: 0,
  lastPlayed: null,
  settings: { sound: true, haptics: true },
})

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaultProgress()
    const parsed = JSON.parse(raw) as Partial<Progress>
    const base = defaultProgress()
    return {
      ...base,
      ...parsed,
      stats: { ...base.stats, ...(parsed.stats || {}), byTopic: { ...(parsed.stats?.byTopic || {}) } },
      settings: { ...base.settings, ...(parsed.settings || {}) },
    }
  } catch {
    return defaultProgress()
  }
}

export function saveProgress(p: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p))
  } catch {
    /* storage full or unavailable */
  }
}

export function resetProgress(): Progress {
  const fresh = defaultProgress()
  saveProgress(fresh)
  localStorage.removeItem('qa.bestStreak')
  return fresh
}

export function bestStreak(): number {
  return Number(localStorage.getItem('qa.bestStreak') || 0)
}

export function setBestStreak(n: number) {
  if (n > bestStreak()) localStorage.setItem('qa.bestStreak', String(n))
}

export function dayDiff(a: string, b: string): number {
  const da = new Date(a + 'T00:00:00')
  const db = new Date(b + 'T00:00:00')
  return Math.round((db.getTime() - da.getTime()) / 86400000)
}
