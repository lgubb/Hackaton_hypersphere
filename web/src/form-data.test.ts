import { expect, test } from 'vitest'
import {
  example,
  sections,
  validateSection,
  visible,
  displayAnswer,
} from './form-data'
test('le profil de Nina remplit les six rubriques enfant et laisse la validation au parent', () => {
  const answers = example()
  expect(
    sections.slice(0, -1).map((_, i) => validateSection(i, answers)),
  ).toEqual(Array(6).fill(''))
  expect(validateSection(6, answers)).toContain('Accord parental')
  expect(displayAnswer(sections[5].questions[0], answers)).toBe(
    'curieuse, observatrice, persévérante',
  )
})
test('un complément libre dépend seulement du choix associé', () => {
  const q = sections[1].questions.at(-1)!
  const answers = example()
  answers['Nom de héros'] = 'O-X'
  expect(visible(q, answers)).toBe(false)
  answers['Objet fétiche'] = 'O-X'
  expect(visible(q, answers)).toBe(true)
  expect(validateSection(1, answers)).toContain('autre idée')
  answers[q.label] = 'une plume'
  expect(validateSection(1, answers)).toBe('')
})
test('contrôle le nombre de paris selon les situations jouées', () => {
  const answers = example()
  for (const q of sections[4].questions.filter((q) => q.refs))
    answers[q.label] = q.label.split(' ')[0] + '-0'
  expect(validateSection(4, answers)).toContain('Paris gagnés')
  answers['Paris gagnés'] = '0'
  expect(validateSection(4, answers)).toBe('')
})
