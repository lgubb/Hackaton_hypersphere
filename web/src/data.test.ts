import { expect, test } from 'vitest'
import { readFileSync } from 'node:fs'
// @ts-expect-error The generator is also the standalone Node CLI.
import { generate } from '../../scripts/formulaire.mjs'
import data from '../../shared/cards.json'
import { cards, sheets } from './data'
test('chaque carte et réponse a un code unique', () => {
  const codes = [
    ...cards.flatMap((c) => [c.code, ...(c.options ?? []).map((o) => o.code)]),
    ...data.relations.map((o) => o.code),
    ...Object.values(data.forms)
      .flat()
      .flatMap((p) =>
        p.questions.flatMap((q) =>
          'options' in q ? (q.options?.map((o) => o.code) ?? []) : [],
        ),
      ),
  ]
  expect(new Set(codes).size).toBe(codes.length)
  expect(cards.filter((c) => c.family === 'scene')).toHaveLength(12)
})
test('libellés uniques et guide Tally à jour', () => {
  const labels = Object.values(data.forms)
    .flat()
    .flatMap((p) => p.questions.map((q) => q.label))
  expect(new Set(labels).size).toBe(labels.length)
  expect(generate(data)).toBe(
    readFileSync(
      new URL('../../docs/formulaire-tally.md', import.meta.url),
      'utf8',
    ),
  )
})
test('retournement sur le bord long, y compris les emplacements vides', () => {
  const [first, last] = sheets(cards.slice(0, 11))
  expect(first.back).toEqual([2, 1, 0, 5, 4, 3, 8, 7, 6].map((i) => cards[i]))
  expect(last.back).toEqual([
    null,
    cards[10],
    cards[9],
    null,
    null,
    null,
    null,
    null,
    null,
  ])
})
