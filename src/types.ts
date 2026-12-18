export type Topic = 'science' | 'film' | 'history' | 'geography' | 'flags' | 'poi' | 'general'

export type Question = {
  id: string
  topic: Topic
  difficulty: 1 | 2 | 3
  question: string
  options: string[]
  answer: number
  explanation: string
  image: string | null
  optionImages: string[] | null
  tags: string[]
}

export type Level = {
  id: number
  world: number
  worldName: string
  name: string
  topics: Topic[]
  timePerQuestion: number
  questions: string[]
  xpReward: number
  coinReward: number
}

export type World = { id: number; name: string; blurb: string; topics: Topic[] }

export type TopicStat = { answered: number; correct: number }

export type Progress = {
  version: number
  name: string
  xp: number
  coins: number
  stars: Record<string, number>
  achievements: string[]
  stats: {
    answered: number
    correct: number
    byTopic: Partial<Record<Topic, TopicStat>>
  }
  seen: string[]
  daily: { date: string; score: number; total: number } | null
  streakDays: number
  lastPlayed: string | null
  settings: { sound: boolean; haptics: boolean }
}

export type QuizMode =
  | { kind: 'level'; levelId: number }
  | { kind: 'topic'; topic: Topic }
  | { kind: 'marathon' }
  | { kind: 'daily' }

export type AnswerRecord = {
  question: Question
  picked: number | null
  correct: boolean
  timedOut: boolean
}

export type QuizResult = {
  mode: QuizMode
  answers: AnswerRecord[]
  xp: number
  coins: number
  stars: number
  maxStreak: number
  perfect: boolean
  passed: boolean
}
