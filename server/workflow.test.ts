import { test, expect, vi } from 'vitest'
import { randomUUID } from 'node:crypto'
import { example } from '../web/src/form-data'
import { profileFrom } from './profile'
import { generate } from './workflow'
import { newChapter } from './storage'
import { type Letter, type Story, type Verdict } from '../shared/story'

const sheet = {
  ...example(),
  'Accord parental': true,
  'Tout est correct': true,
}
const letter: Letter = {
  title: 'La barque',
  hook: 'Un bruit !',
  scene: 'Nina à bord',
  passages: [{ reader: 'enfant', speaker: 'Nina', text: 'Je rame !' }],
  choices: ['Ramer', 'Accoster'],
  memory: { summary: 'Nina part.', facts: [], openThreads: [] },
}
function verdict(
  points: number[],
  target: 'texte' | 'image' | 'les deux' = 'texte',
  blocking = false,
): Verdict {
  return {
    criteria: points.map((p) => ({ points: p, evidence: 'Détail observé' })),
    issues: [{ target, blocking, correction: 'Corriger ce détail' }],
  }
}
const good = verdict([30, 25, 20, 15, 10])
function fixture(reviews: Verdict[]) {
  const story: Story = {
    id: randomUUID(),
    profile: profileFrom(sheet),
    chapters: [newChapter(1)],
  }
  const ai = {
    write: vi.fn(async () => structuredClone(letter)),
    draw: vi.fn(
      async (_s: Story, role: 'portrait' | 'illustration') =>
        role + randomUUID(),
    ),
    review: vi.fn(async () => reviews.shift()!),
  }
  return {
    story,
    ai,
    ch: story.chapters[0],
    run: () => generate(story, ai, () => {}),
  }
}
test('le serveur résout les cartes et filtre les coordonnées et compléments cachés', () => {
  const profile = profileFrom({
    ...sheet,
    'Objet fétiche — autre idée': 'cachée',
  })
  expect(profile).toMatchObject({
    Traits: 'curieuse, observatrice, persévérante',
    'Objet fétiche': 'longue-vue',
    'Niveau de lecture': 'intermediaire',
  })
  expect(JSON.stringify(profile)).not.toMatch(
    /example.org|cachée|Paris gagnés|Accord parental/,
  )
  expect(() => profileFrom({ ...sheet, 'Tout est correct': 'true' })).toThrow()
  expect(() => profileFrom({ ...sheet, Pinceau: 'inventé' })).toThrow()
})
test('un problème visuel puis une réplique difficile relancent uniquement la bonne étape', async () => {
  const { run, ai, ch } = fixture([
    verdict([20, 20, 10, 10, 8], 'image'),
    verdict([20, 20, 18, 8, 8]),
    good,
  ])
  await run()
  expect(ch.versions).toHaveLength(3)
  expect(ch.versions[0].letter).toEqual(ch.versions[1].letter)
  expect(ch.versions[1].image).toBe(ch.versions[2].image)
  expect(ch.selected).toBe(2)
  expect(ai.write).toHaveBeenCalledTimes(2)
  expect(ai.draw.mock.calls.map((c) => c[1])).toEqual([
    'portrait',
    'illustration',
    'illustration',
  ])
  expect(ch.calls.map((c) => c.version)).toEqual([1, 1, 1, 1, 2, 2, 3, 3])
})
test('une nouvelle scène en correction de texte régénère le dessin', async () => {
  const { run, ai, ch } = fixture([verdict([17, 15, 17, 10, 8]), good])
  ai.write
    .mockResolvedValueOnce(letter)
    .mockResolvedValueOnce({ ...letter, scene: 'Nina au phare' })
  await run()
  expect(ch.versions[0].image).not.toBe(ch.versions[1].image)
})
test('un défaut bloquant empêche le passage au seuil et la limite remet la meilleure version', async () => {
  const { run, ch } = fixture([
    verdict([28, 25, 18, 15, 10], 'image', true),
    verdict([15, 12, 10, 10, 7]),
  ])
  ch.limit = 2
  await run()
  expect(ch.versions).toHaveLength(2)
  expect(ch.selected).toBe(0)
  expect(ch.status).toBe('prête')
  expect(ch.step).toContain('Limite')
})
test('le seuil exact passe, le portrait et le texte survivent à une panne de dessin', async () => {
  const { run, ai, ch } = fixture([verdict([25, 20, 18, 10, 7])])
  ai.draw
    .mockResolvedValueOnce('portrait')
    .mockRejectedValueOnce(Error('hors ligne'))
  await run()
  expect(ch.status).toBe('erreur')
  expect(ch.error).toContain('illustration')
  await run()
  expect(ch.versions).toHaveLength(1)
  expect(ch.status).toBe('prête')
  expect(ai.write).toHaveBeenCalledTimes(1)
  expect(ch.calls.filter((c) => c.status === 'erreur')).toHaveLength(1)
})

test('une proposition refusée déclenche une réécriture même à 100/100', async () => {
  const refused: Verdict = {
    ...good,
    memoryReview: {
      summary: 'Nina rame.',
      decisions: [
        {
          index: 0,
          approved: false,
          reason: 'Nina rame, elle ne reçoit pas de clé.',
        },
      ],
    },
  }
  const { run, ai, ch } = fixture([refused, structuredClone(good)])
  ai.write.mockResolvedValueOnce({
    ...letter,
    memory: {
      summary: 'Nina rame.',
      changes: [
        { key: 'objet_cle', value: 'Nina possède la clé', quote: 'Je rame !' },
      ],
    },
  })
  await run()
  expect(ai.write).toHaveBeenCalledTimes(2)
  expect(ch.selected).toBe(1)
  expect(ch.versions[0].verdict.issues).toContainEqual({
    target: 'texte',
    blocking: true,
    correction: 'objet_cle — Nina rame, elle ne reçoit pas de clé.',
  })
})
