import {
  choices,
  displayAnswer,
  sections,
  validateSection,
  visible,
  type Answers,
} from '../web/src/form-data'
import { cards } from '../shared/cards.json'

export function profileFrom(raw: unknown) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw))
    throw Error('Fiche attendue.')
  const answers = raw as Answers
  const profile: Record<string, string> = {}
  for (const [index, section] of sections.entries()) {
    for (const q of section.questions) {
      if (!visible(q, answers)) continue
      const v = answers[q.label]
      if (v === undefined || v === '') continue
      const multi = q.type === 'Cases à cocher'
      const valid = multi
        ? Array.isArray(v) && v.every((x) => typeof x === 'string')
        : q.type === 'Case à cocher'
          ? typeof v === 'boolean'
          : typeof v === 'string'
      if (!valid) throw Error('Valeur incorrecte pour ' + q.label)
      const opts = choices(q)
      const values = Array.isArray(v) ? v : [v]
      if (
        values.some(
          (x) =>
            String(x).length > 500 ||
            (opts.length && !opts.some((o) => o.code === x)),
        )
      )
        throw Error('Choix inconnu ou trop long pour ' + q.label)
      if (index < sections.length - 1 && q.label !== 'Paris gagnés') {
        profile[q.label] = displayAnswer(q, answers)
      }
    }
    const error = validateSection(index, answers)
    if (error) throw Error(error)
  }
  profile['Niveau de lecture'] = String(
    cards.find((c) => c.code === answers.Lecture)?.value ?? '',
  )
  return profile
}
