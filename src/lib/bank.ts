import rawQuestions from '../data/questions.json'
import rawLevels from '../data/levels.json'
import type { Level, Question, Topic, World } from '../types'

export const QUESTIONS = rawQuestions as Question[]
export const WORLDS = rawLevels.worlds as World[]
export const LEVELS = rawLevels.levels as Level[]

export const BY_ID = new Map<string, Question>(QUESTIONS.map((q) => [q.id, q]))

export const BY_TOPIC = QUESTIONS.reduce<Record<string, Question[]>>((acc, q) => {
  ;(acc[q.topic] ||= []).push(q)
  return acc
}, {})

export const TOPICS: Topic[] = ['science', 'film', 'history', 'geography', 'flags', 'poi', 'general']

export const TOPIC_META: Record<Topic, { label: string; blurb: string; color: string; icon: string }> = {
  science: { label: 'Science', blurb: 'Elements, space and the human body', color: '#22D3EE', icon: 'science' },
  film: { label: 'Film', blurb: 'Directors, decades and cinema classics', color: '#F472B6', icon: 'film' },
  history: { label: 'History', blurb: 'Empires, revolutions and turning points', color: '#FBBF24', icon: 'history' },
  geography: { label: 'Geography', blurb: 'Capitals, borders and currencies', color: '#34D399', icon: 'geography' },
  flags: { label: 'Flags', blurb: 'Every flag on the planet', color: '#A78BFA', icon: 'flags' },
  poi: { label: 'Landmarks', blurb: 'Wonders and points of interest', color: '#FB923C', icon: 'poi' },
  general: { label: 'General', blurb: 'Books, music, sport and more', color: '#60A5FA', icon: 'general' },
}

export const TOPIC_COUNTS = TOPICS.reduce<Record<string, number>>((acc, t) => {
  acc[t] = BY_TOPIC[t]?.length ?? 0
  return acc
}, {})

export const TOTAL_QUESTIONS = QUESTIONS.length

export const LEVEL_QUESTIONS: Record<number, Question[]> = LEVELS.reduce<Record<number, Question[]>>((acc, lvl) => {
  acc[lvl.id] = lvl.questions.map((id) => BY_ID.get(id)).filter((q): q is Question => Boolean(q))
  return acc
}, {})

export function getLevel(id: number): Level | undefined {
  return LEVELS.find((l) => l.id === id)
}

export function nextLevelId(id: number): number | null {
  return id < LEVELS.length ? id + 1 : null
}

export function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function shuffle<T>(items: T[], rand: () => number): T[] {
  const out = items.slice()
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export function todayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function dailyQuestions(date = new Date()): Question[] {
  const seed = Number(todayKey(date).replace(/-/g, ''))
  const rand = mulberry32(seed)
  const picked: Question[] = []
  const used = new Set<string>()
  const order = shuffle(TOPICS, rand)
  const pools = new Map(order.map((t) => [t, shuffle(BY_TOPIC[t] ?? [], rand)]))
  const take = (topic: Topic) => {
    const pool = pools.get(topic) ?? []
    const q = pool.shift()
    if (q && !used.has(q.id)) {
      used.add(q.id)
      picked.push(q)
    }
  }
  for (const topic of order) take(topic)
  for (const topic of order) {
    if (picked.length >= 10) break
    take(topic)
  }
  return shuffle(picked, rand).slice(0, 10)
}

export function practiceQuestions(topic: Topic, count: number, seen: string[]): Question[] {
  const pool = BY_TOPIC[topic] ?? []
  const seenSet = new Set(seen)
  const fresh = pool.filter((q) => !seenSet.has(q.id))
  const source = fresh.length >= count ? fresh : pool
  const rand = mulberry32(Date.now() % 100000)
  return shuffle(source, rand).slice(0, count)
}

export function marathonQuestions(count: number, seen: string[]): Question[] {
  const seenSet = new Set(seen)
  const rand = mulberry32(Date.now() % 100000)
  const out: Question[] = []
  const used = new Set<string>()
  for (let i = 0; i < count; i++) {
    const tier = i < 5 ? 1 : i < 12 ? 2 : 3
    const pool = QUESTIONS.filter((q) => q.difficulty === tier && !used.has(q.id))
    const fresh = pool.filter((q) => !seenSet.has(q.id))
    const source = fresh.length ? fresh : pool
    const q = source[Math.floor(rand() * source.length)]
    if (!q) break
    used.add(q.id)
    out.push(q)
  }
  return out
}
