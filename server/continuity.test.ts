import { expect, test } from 'vitest'
import type { Chapter, MemoryChange, Story, Version } from '../shared/story'
import { chapterContext, checkChanges } from './continuity'
import { newChapter } from './storage'

const key = 'objet_cle_phare'
function version(value: string, text: string, approved = true): Version {
  return {
    letter: {
      title: 'La clé du phare',
      hook: 'Écoute !',
      scene: 'Le ponton',
      passages: [{ reader: 'parent', speaker: 'Narrateur', text }],
      choices: ['Ouvrir', 'Patienter'],
      memory: {
        summary: 'Résumé proposé',
        changes: [{ key, value, quote: text }],
      },
    },
    image: 'image',
    score: 85,
    verdict: {
      criteria: [],
      issues: [],
      memoryReview: {
        summary: 'Résumé relu',
        decisions: [{ index: 0, approved, reason: 'Lecture du passage.' }],
      },
    },
  }
}
function ready(number: number, ...versions: Version[]): Chapter {
  return { ...newChapter(number), status: 'prête', versions, selected: 0 }
}
function story(...chapters: Chapter[]): Story {
  return { id: 'nina', profile: {}, chapters }
}
test('la clé change de main uniquement dans la branche et la version retenues', () => {
  const nina = version('Nina possède la clé.', 'Nina trouve la clé du phare.')
  const lea = version(
    'Léa possède la clé.',
    'Nina donne la clé du phare à Léa.',
  )
  const draft = version('Biscuit possède la clé.', 'Biscuit emporte la clé.')
  const first = ready(1, nina)
  const second = ready(2, lea, draft) // The revision limit selected the earlier version.
  second.choice = 'Confier la clé à Léa'
  second.feedback = 'trop dure'
  const context = chapterContext(
    story(first, second, newChapter(3, 'Ouvrir le phare')),
  )
  expect(context.continuite).toEqual([
    { ...lea.letter.memory.changes![0], chapter: 2 },
  ])
  expect(context.lettrePrecedente?.passages[0].text).toBe(
    lea.letter.passages[0].text,
  )
  expect(context.historique[1]).toMatchObject({
    resume: 'Résumé relu',
    choix: second.choice,
    avis: 'trop dure',
  })
  expect(JSON.stringify(context)).not.toMatch(/Biscuit|Résumé proposé/)
  expect(chapterContext(story(first, newChapter(2))).continuite[0].value).toBe(
    'Nina possède la clé.',
  )
})
test('un refus ou une citation absente laisse intact le fait précédent, même si la lettre est retenue', () => {
  const old = version('Nina possède la clé.', 'Nina prend la clé.')
  const wrong = version('Léa possède la clé.', 'Nina aperçoit Léa.', false)
  const current = newChapter(3)
  for (const approved of [false, true]) {
    wrong.verdict.memoryReview!.decisions[0].approved = approved
    if (approved)
      wrong.letter.memory.changes![0].quote = 'Nina donne la clé à Léa.'
    const context = chapterContext(
      story(ready(1, old), ready(2, wrong), current),
    )
    expect(context.continuite).toEqual([
      { ...old.letter.memory.changes![0], chapter: 1 },
    ])
    expect(context.lettrePrecedente).not.toHaveProperty('memory')
  }
})
test('une question résolue remplace sa valeur ouverte ; une décision absente ou ambiguë est refusée', () => {
  const question = version('Ouverte : qui sonne ?', 'Qui sonne la cloche ?')
  question.letter.memory.changes![0].key = 'mystere_cloche'
  const answer = version(
    'Résolue : Léa sonne.',
    'Léa tire la corde de la cloche.',
  )
  const change: MemoryChange = {
    ...answer.letter.memory.changes![0],
    key: 'mystere_cloche',
  }
  answer.letter.memory.changes = [change]
  expect(
    chapterContext(story(ready(1, question), ready(2, answer), newChapter(3)))
      .continuite,
  ).toEqual([{ ...change, chapter: 2 }])
  const decision = answer.verdict.memoryReview!.decisions[0]
  for (const decisions of [[], [decision, decision]]) {
    answer.verdict.memoryReview!.decisions = decisions
    expect(checkChanges(answer.letter, answer.verdict).approved).toEqual([])
  }
})
test('les anciennes lettres gardent leurs notes datées et le premier chapitre commence sans mémoire', () => {
  const old = version('Nina a la clé.', 'Nina a la clé.')
  old.letter.memory = {
    summary: 'Un ancien chapitre.',
    facts: ['Nina a la clé.'],
    openThreads: ['Qui attend ?'],
  }
  delete old.verdict.memoryReview
  const context = chapterContext(story(ready(1, old), newChapter(2)))
  expect(context.continuite).toEqual([])
  expect(context.historique[0]).toMatchObject({
    resume: 'Un ancien chapitre.',
    faitsAnciens: ['Nina a la clé.'],
    questionsAnciennes: ['Qui attend ?'],
  })
  expect(chapterContext(story(newChapter(1))).historique).toEqual([])
})
