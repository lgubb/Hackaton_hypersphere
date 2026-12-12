export const criteria = [
  ['Envie de lire', 30],
  ['Choix et continuité', 25],
  ['Héros et style', 20],
  ['Niveau de lecture', 15],
  ['Voix et accord texte-image', 10],
] as const
export const feedbackOptions = ['trop dure', 'parfaite', 'trop facile'] as const
export type Feedback = '' | (typeof feedbackOptions)[number]
export type Role = 'auteur' | 'portrait' | 'illustration' | 'relecture'
export type MemoryChange = { key: string; value: string; quote: string }
export type MemoryReview = {
  summary: string
  decisions: { index: number; approved: boolean; reason: string }[]
}
export type Letter = {
  title: string
  hook: string
  passages: { reader: 'parent' | 'enfant'; speaker: string; text: string }[]
  choices: string[]
  scene: string
  memory: {
    summary: string
    changes?: MemoryChange[]
    // Older letters recorded free-form notes.
    facts?: string[]
    openThreads?: string[]
  }
}
export type Verdict = {
  memoryReview?: MemoryReview
  criteria: { points: number; evidence: string }[]
  issues: {
    target: 'texte' | 'image' | 'les deux'
    blocking: boolean
    correction: string
  }[]
}
export type Version = {
  letter: Letter
  image: string
  verdict: Verdict
  score: number
}
export type Call = {
  role: Role
  version: number
  model: string
  ms: number
  usd: number | null
  startedAt?: number
  status: 'ok' | 'erreur'
  generationId?: string
}
export type Chapter = {
  number: number
  choice: string
  feedback: Feedback
  status: 'en cours' | 'erreur' | 'prête'
  step: string
  workerPid?: number
  error?: string
  versions: Version[]
  selected: number
  threshold: number
  limit: number
  eurPerUsd: number
  calls: Call[]
  draft: { letter?: Letter; image?: string }
}
export type Story = {
  demo?: boolean
  id: string
  profile: Record<string, string>
  portrait?: string
  chapters: Chapter[]
}
