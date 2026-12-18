import type { Progress, Topic } from '../types'

export function levelThreshold(level: number): number {
  if (level <= 1) return 0
  return Math.round(180 * Math.pow(level - 1, 1.35))
}

export function playerLevel(xp: number): { level: number; into: number; span: number; next: number } {
  let level = 1
  while (level < 200 && xp >= levelThreshold(level + 1)) level++
  const base = levelThreshold(level)
  const next = levelThreshold(level + 1)
  return { level, into: xp - base, span: Math.max(1, next - base), next }
}

export const RANKS = [
  'Curious Mind',
  'Fact Finder',
  'Quiz Cadet',
  'Trivia Scout',
  'Knowledge Hunter',
  'Atlas Explorer',
  'Brain Ranger',
  'Mastermind',
  'Sage',
  'Grand Archivist',
  'World Oracle',
]

export function rankFor(level: number): string {
  const idx = Math.min(RANKS.length - 1, Math.floor((level - 1) / 5))
  return RANKS[idx]
}

export type Achievement = {
  id: string
  title: string
  blurb: string
  icon: string
  goal: number
  progress: (p: Progress) => number
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-steps', title: 'First Steps', blurb: 'Complete your first level', icon: 'sprout', goal: 1, progress: (p) => Object.keys(p.stars).length },
  { id: 'ten-levels', title: 'Trailblazer', blurb: 'Complete 10 levels', icon: 'compass', goal: 10, progress: (p) => Object.keys(p.stars).length },
  { id: 'fifty-levels', title: 'Pathfinder', blurb: 'Complete 50 levels', icon: 'mountain', goal: 50, progress: (p) => Object.keys(p.stars).length },
  { id: 'hundred-levels', title: 'Atlas Complete', blurb: 'Complete all 100 levels', icon: 'globe', goal: 100, progress: (p) => Object.keys(p.stars).length },
  { id: 'perfect', title: 'Flawless', blurb: 'Finish a level without a single mistake', icon: 'diamond', goal: 1, progress: (p) => (p.achievements.includes('perfect') ? 1 : 0) },
  { id: 'streak-10', title: 'On Fire', blurb: 'Answer 10 questions correctly in a row', icon: 'flame', goal: 10, progress: (p) => Number(localStorage.getItem('qa.bestStreak') || 0) },
  { id: 'answers-100', title: 'Century', blurb: 'Answer 100 questions', icon: 'target', goal: 100, progress: (p) => p.stats.answered },
  { id: 'answers-1000', title: 'Thousand Club', blurb: 'Answer 1,000 questions', icon: 'medal', goal: 1000, progress: (p) => p.stats.answered },
  { id: 'flags-50', title: 'Vexillologist', blurb: 'Answer 50 flag questions correctly', icon: 'flags', goal: 50, progress: (p) => p.stats.byTopic.flags?.correct ?? 0 },
  { id: 'poi-50', title: 'Globetrotter', blurb: 'Answer 50 landmark questions correctly', icon: 'poi', goal: 50, progress: (p) => p.stats.byTopic.poi?.correct ?? 0 },
  { id: 'science-100', title: 'Lab Rat', blurb: 'Answer 100 science questions correctly', icon: 'science', goal: 100, progress: (p) => p.stats.byTopic.science?.correct ?? 0 },
  { id: 'history-100', title: 'Time Traveller', blurb: 'Answer 100 history questions correctly', icon: 'hourglass', goal: 100, progress: (p) => p.stats.byTopic.history?.correct ?? 0 },
  { id: 'film-100', title: 'Film Buff', blurb: 'Answer 100 film questions correctly', icon: 'film', goal: 100, progress: (p) => p.stats.byTopic.film?.correct ?? 0 },
  { id: 'geo-100', title: 'Cartographer', blurb: 'Answer 100 geography questions correctly', icon: 'map', goal: 100, progress: (p) => p.stats.byTopic.geography?.correct ?? 0 },
  { id: 'daily-7', title: 'Daily Habit', blurb: 'Keep a 7 day play streak', icon: 'calendar', goal: 7, progress: (p) => p.streakDays },
  { id: 'coins-1000', title: 'Coin Collector', blurb: 'Hold 1,000 coins', icon: 'coin', goal: 1000, progress: (p) => p.coins },
  { id: 'level-20', title: 'Seasoned', blurb: 'Reach player level 20', icon: 'star', goal: 20, progress: (p) => playerLevel(p.xp).level },
]

export function starsFor(mistakes: number, total: number): number {
  if (mistakes === 0) return 3
  if (mistakes <= Math.max(1, Math.floor(total * 0.2))) return 2
  return 1
}

export function accuracy(answered: number, correct: number): number {
  return answered === 0 ? 0 : Math.round((correct / answered) * 100)
}

export function topicMastery(p: Progress, topic: Topic): number {
  const s = p.stats.byTopic[topic]
  if (!s || s.answered === 0) return 0
  return Math.round((s.correct / s.answered) * 100)
}
