import catalogue from '../../shared/cards.json'
import { cards, pages, type Option, type Question } from './data'

export type Answer = string | string[] | boolean
export type Answers = Record<string, Answer>
export const sections = [
  {
    title: 'Identité',
    heading: 'Qui part à l’aventure ?',
    note: 'Un prénom pour la vie de tous les jours, un nom pour les histoires.',
    questions: pages[1].questions,
  },
  {
    title: 'Apparence',
    heading: 'À quoi ressemble ton héros ?',
    note: 'Choisis ses couleurs et l’objet qui l’accompagne.',
    questions: pages[2].questions,
  },
  {
    title: 'Équipage',
    heading: 'Qui embarque avec toi ?',
    note: 'Ajoute jusqu’à quatre proches. Les animaux et les amis imaginaires sont les bienvenus.',
    questions: pages[3].questions,
  },
  {
    title: 'Goûts',
    heading: 'De quoi as-tu envie ?',
    note: 'Retrouve tes trésors, ton monde et le style de tes illustrations.',
    questions: pages[4].questions,
  },
  {
    title: 'Traversée',
    heading: 'Tes choix sur l’île',
    note: 'Ouvre une situation pour revoir ou changer ta réponse.',
    questions: pages[5].questions,
  },
  {
    title: 'Portrait',
    heading: 'Quels mots te ressemblent ?',
    note: 'Choisis jusqu’à trois traits pour ton héros.',
    questions: pages[6].questions,
  },
  {
    title: 'Relecture',
    heading: 'Relire la fiche ensemble',
    note: 'Retrouvez vos choix, puis validez la fiche en famille.',
    questions: [...pages[0].questions, ...pages[7].questions],
  },
]
const optionMap = new Map<string, Option>()
for (const o of catalogue.relations) optionMap.set(o.code, o)
for (const c of cards) {
  optionMap.set(c.code, { code: c.code, label: c.label ?? c.title })
  for (const o of c.options ?? []) optionMap.set(o.code, o)
}
export function choices(q: Question): Option[] {
  return [
    ...(q.refs ?? []).map((code) => optionMap.get(code)!),
    ...(q.options ?? []),
  ]
}
const scenarios = cards.filter((c) => c.family === 'scene')
export function example(): Answers {
  const answers: Answers = {
    "Prénom de l'enfant": 'Nina',
    'Nom de héros': 'Nina des marées',
    Âge: '8',
    Accord: 'A2',
    Cheveux: 'H3',
    'Couleur des cheveux': 'HC2',
    'Couleur de peau': 'HP4',
    Lunettes: 'L0',
    'Objet fétiche': 'O6',
    'Proche 1 — prénom': 'Léa',
    'Proche 1 — lien': 'R3',
    'Proche 2 — prénom': 'Biscuit',
    'Proche 2 — lien': 'R7',
    Trésors: ['I2', 'I5'],
    Lecture: 'P2',
    Monde: 'M3',
    Pinceau: 'B1',
    Traits: ['C1', 'C7', 'C9'],
    'Paris gagnés': '7',
    'Email du parent': 'parent.nina@example.org',
  }
  const picked = ['B', 'C', 'B', 'A', 'C', 'A', 'B', 'C', 'A', 'B', 'C', 'B']
  scenarios.forEach((card, i) => {
    answers[card.code + ' — ' + card.title] = card.code + '-' + picked[i]
  })
  return answers
}
const parentByOption = new Map<string, string>()
for (const section of sections) {
  for (const q of section.questions) {
    for (const o of choices(q)) parentByOption.set(o.code, q.label)
  }
}
export function visible(q: Question, a: Answers) {
  if (!q.when) return true
  const parent = parentByOption.get(q.when)
  const value = parent ? a[parent] : undefined
  return Array.isArray(value) ? value.includes(q.when) : value === q.when
}
export function displayAnswer(q: Question, a: Answers): string {
  const value = a[q.label]
  if (!value) return ''
  if (value === true) return 'Oui'
  const options = choices(q)
  return (Array.isArray(value) ? value : [value])
    .map((code) => {
      if (q.label === 'Traits') {
        const agreement = ({ A1: 'il', A2: 'elle', A3: 'iel' } as const)[
          String(a.Accord) as 'A1' | 'A2' | 'A3'
        ]
        const trait = catalogue.cards.find((c) => c.code === code)
        if (agreement && trait?.agreement) return trait.agreement[agreement]
      }
      return options.find((o) => o.code === code)?.label ?? code
    })
    .join(', ')
}
export function validateSection(index: number, a: Answers): string {
  for (const q of sections[index].questions) {
    if (!visible(q, a)) continue
    const v = a[q.label]
    if (
      (q.required || q.when) &&
      (v === undefined || v === false || String(v).trim() === '')
    )
      return 'À compléter : ' + q.label + '.'
    if (v === undefined || v === '') continue
    if (q.type === 'Nombre') {
      const n = Number(v)
      const upper =
        q.label === 'Paris gagnés'
          ? scenarios.filter((c) => {
              const answer = a[c.code + ' — ' + c.title]
              return answer && answer !== c.code + '-0'
            }).length
          : q.max
      if (
        !Number.isInteger(n) ||
        n < (q.min ?? 0) ||
        (upper !== undefined && n > upper)
      )
        return (
          q.label +
          ' doit être compris entre ' +
          (q.min ?? 0) +
          ' et ' +
          upper +
          '.'
        )
    }
    if (q.type === 'Email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v)))
      return 'Vérifiez l’adresse email du parent.'
    if (Array.isArray(v) && q.max && v.length > q.max)
      return q.max + ' choix maximum pour ' + q.label + '.'
  }
  return ''
}
