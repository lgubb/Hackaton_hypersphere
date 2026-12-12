import { afterEach, expect, test, vi } from 'vitest'
import type { Call, Story } from '../shared/story'
import { newChapter } from './storage'
import { provider } from './provider'

vi.mock('./storage', async (original) => {
  const storage = await original<typeof import('./storage')>()
  return {
    ...storage,
    config: { ...storage.config, OPENROUTER_API_KEY: 'test' },
    imageURI: (name: string) => 'image-fictive:' + name,
  }
})
afterEach(() => vi.unstubAllGlobals())

test('les deux appels OpenRouter utilisent le même état et le relecteur reçoit les propositions du texte', async () => {
  const text = 'Nina confie la clé à Léa.'
  const change = { key: 'objet_cle', value: 'Léa porte la clé.', quote: text }
  const letter = {
    title: 'La clé',
    hook: 'À toi !',
    passages: [{ reader: 'parent' as const, speaker: 'Parent', text }],
    choices: ['Ouvrir', 'Attendre'],
    scene: 'Les deux amies au phare.',
    memory: { summary: 'La clé change de main.', changes: [change] },
  }
  const review = {
    criteria: [30, 25, 20, 15, 10].map((points) => ({
      points,
      evidence: text,
    })),
    issues: [],
    memoryReview: {
      summary: 'Léa a reçu la clé.',
      decisions: [{ index: 0, approved: true, reason: text }],
    },
  }
  const first = newChapter(1)
  first.status = 'prête'
  first.selected = 0
  first.versions = [{ letter, image: 'scene-1', verdict: review, score: 100 }]
  const second = newChapter(2, 'Ouvrir', 'parfaite')
  const story: Story = {
    id: 'nina',
    profile: {},
    portrait: 'portrait',
    chapters: [first, second],
  }
  const audit: Call = {
    model: 'test',
    role: 'auteur',
    version: 1,
    ms: 0,
    usd: null,
    status: 'ok',
  }
  const response = (value: unknown) =>
    Response.json({
      choices: [{ message: { content: JSON.stringify(value) } }],
    })
  const mock = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(response(letter))
    .mockResolvedValueOnce(response(review))
  vi.stubGlobal('fetch', mock)
  second.draft = {
    letter: await provider.write(story, audit),
    image: 'scene-2',
  }
  await provider.review(story, { ...audit, role: 'relecture' })
  const bodies = mock.mock.calls.map(([, init]) =>
    JSON.parse(String(init?.body)),
  )
  const inputs = bodies.map((body) =>
    JSON.parse(body.messages[1].content[0].text),
  )
  for (const input of inputs) {
    expect(input.continuite).toEqual([{ ...change, chapter: 1 }])
    expect(input.lettrePrecedente.passages[0].text).toBe(text)
    expect(input.choix).toBe('Ouvrir')
  }
  expect(inputs[1].lettre.memory.changes).toEqual([change])
  expect(bodies[1].response_format.json_schema.schema.required).toContain(
    'memoryReview',
  )
})
