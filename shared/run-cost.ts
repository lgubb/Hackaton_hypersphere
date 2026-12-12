import type { Call, Role, Story } from './story'

type Charge = Pick<Call, 'role' | 'model' | 'usd'>
export type RunCost = {
  key: string
  title: string
  chapter: number
  versions: number
  score: number
  eurPerUsd: number
  time: number
  charges: Charge[]
}

export function completedRunCosts(stories: Story[]): RunCost[] {
  const runs = new Map<string, RunCost>()
  for (const story of stories) {
    for (const ch of story.chapters) {
      const version = ch.versions[ch.selected]
      if (ch.status !== 'prête' || !version) continue
      // Branches inherit the same generation log and the same reference illustration.
      const key =
        ch.calls.find((c) => c.generationId)?.generationId ?? version.image
      if (runs.has(key)) continue
      const time = Math.max(
        0,
        ...ch.calls.map(
          (c) =>
            c.startedAt ??
            Number(c.generationId?.match(/^gen-(\d+)-/)?.[1] ?? 0) * 1000,
        ),
      )
      runs.set(key, {
        key,
        title: version.letter.title,
        chapter: ch.number,
        versions: ch.versions.length,
        score: version.score,
        eurPerUsd: ch.eurPerUsd,
        time,
        charges: ch.calls.map(({ role, model, usd }) => ({ role, model, usd })),
      })
    }
  }
  return [...runs.values()].sort((a, b) => b.time - a.time)
}

export function spent(charges: Charge[]) {
  return {
    usd: charges.reduce((sum, c) => sum + (c.usd ?? 0), 0),
    missing: charges.filter((c) => c.usd === null).length,
  }
}
export const costRoles: Record<Role, string> = {
  auteur: 'Écriture',
  portrait: 'Portrait initial',
  illustration: 'Illustration',
  relecture: 'Relecture',
}
