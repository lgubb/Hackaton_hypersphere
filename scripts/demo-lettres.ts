import { randomUUID } from 'node:crypto'
import { example } from '../web/src/form-data'

// Reuses the same HTTP entry point and job owner as the form.
async function main() {
  const origin = new URL(process.argv[2] || 'http://127.0.0.1:5173')
  if (!['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname))
    throw Error('Une adresse locale est attendue.')
  const response = await fetch(new URL('/api/stories', origin), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      id: randomUUID(),
      demo: true,
      answers: {
        ...example(),
        'Accord parental': true,
        'Tout est correct': true,
      },
    }),
  })
  const result = (await response.json()) as { id?: string; error?: string }
  if (!response.ok || !result.id)
    throw Error(result.error || 'Génération indisponible.')
  console.log(new URL('/histoires/' + result.id, origin).href)
}
main().catch((e) => {
  console.error(e.message)
  process.exitCode = 1
})
