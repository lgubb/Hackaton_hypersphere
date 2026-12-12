import { expect, test } from 'vitest'
import { newChapter } from './storage'
import { completedRunCosts, spent } from '../shared/run-cost'
import type { Chapter, Story } from '../shared/story'

function ready(number: number, title: string): Chapter {
  const ch = newChapter(number)
  ch.status = 'prête'
  ch.selected = 0
  ch.calls = [
    {
      role: 'relecture',
      version: 1,
      model: 'ancien',
      usd: 0.013,
      ms: 200,
      startedAt: 400,
      status: 'ok',
    },
  ]
  ch.versions = [
    {
      letter: {
        title,
        scene: 'phare',
        hook: 'Un signal !',
        passages: [],
        choices: [],
        memory: { summary: title },
      },
      image: '/api/images/' + title,
      score: 85,
      verdict: { criteria: [], issues: [] },
    },
  ]
  return ch
}
test('les comparaisons comptent les corrections et une seule fois les chapitres copiés dans les branches', () => {
  const first = ready(1, 'La mer')
  const second = ready(2, 'Le phare')
  second.calls.push({
    role: 'auteur',
    version: 2,
    model: 'nouveau',
    usd: null,
    ms: 100,
    startedAt: 900,
    status: 'erreur',
  })
  const root: Story = { id: 'a', profile: {}, chapters: [first] }
  const branch: Story = {
    id: 'b',
    profile: {},
    chapters: [structuredClone(first), second, newChapter(3)],
  }
  const runs = completedRunCosts([branch, root])
  expect(runs.map((r) => r.title)).toEqual(['Le phare', 'La mer'])
  expect(runs[0].charges.map((c) => c.model)).toEqual(['ancien', 'nouveau'])
  expect(spent(runs[0].charges)).toEqual({ usd: 0.013, missing: 1 })
  expect(spent([{ role: 'auteur', model: 'test', usd: 0 }])).toEqual({
    usd: 0,
    missing: 0,
  })
})
