import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export function generate(data) {
  const options = new Map(data.relations.map((o) => [o.code, o.label]))
  for (const card of data.cards) {
    options.set(card.code, card.label ?? card.title)
    for (const o of card.options ?? []) options.set(o.code, o.label)
  }
  const lines = [
    '# Formulaires Tally',
    '',
    'Document généré depuis `shared/cards.json`. Recopier les libellés et les options à l’identique.',
  ]
  for (const [form, pages] of Object.entries(data.forms)) {
    lines.push(
      '',
      '## ' + (form === 'onboarding' ? 'Première lettre' : 'Après la lettre'),
    )
    pages.forEach(({ title, questions }, index) => {
      lines.push('', '### ' + (index + 1) + '. ' + title)
      if (title === 'Vérification')
        lines.push(
          '',
          'Placer au-dessus de la case un récapitulatif des réponses précédentes avec les mentions @ de Tally.',
        )
      for (const q of questions) {
        lines.push(
          '',
          '**' +
            q.label +
            '** — ' +
            q.type +
            ', ' +
            (q.required ? 'obligatoire' : 'facultatif'),
        )
        if (q.when) lines.push('Afficher uniquement si ' + q.when + '.')
        if (q.max !== undefined)
          lines.push(
            (q.min !== undefined ? 'Minimum ' + q.min + '. ' : '') +
              'Maximum ' +
              q.max +
              '.',
          )
        if (q.text) lines.push(q.text)
        if (q.type === 'Champ caché')
          lines.push('Préremplir via le lien de la lettre.')
        for (const code of q.refs ?? []) {
          if (!options.has(code)) throw Error('Code inconnu ' + code)
          lines.push('- ' + code + ' · ' + options.get(code))
        }
        for (const o of q.options ?? [])
          lines.push('- ' + o.code + ' · ' + o.label)
      }
    })
  }
  lines.push(
    '',
    '## Réglages Tally',
    '',
    'Configurer le webhook vers `https://<mon-backend>/webhooks/tally/onboarding` pour la première lettre et `https://<mon-backend>/webhooks/tally/apres-lettre` pour le suivi. Définir un secret de signature. Activer les conditions des champs « autre idée ». Limiter Trésors à 2 choix et Traits à 3.',
  )
  return lines.join('\n') + '\n'
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  writeFileSync(
    'docs/formulaire-tally.md',
    generate(JSON.parse(readFileSync('shared/cards.json', 'utf8'))),
  )
}
