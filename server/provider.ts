import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'
import {
  criteria,
  type Role,
  type Call,
  type Story,
  type Letter,
  type Verdict,
} from '../shared/story'
import { chapterContext } from './continuity'
import { config, root, imageURI, saveImage } from './storage'

const str = z.string().min(1)
const letter = z.object({
  title: str,
  hook: str,
  passages: z
    .array(
      z.object({
        reader: z.enum(['parent', 'enfant']),
        speaker: str,
        text: str,
      }),
    )
    .min(1),
  choices: z.array(str),
  scene: str,
  memory: z.object({
    summary: str,
    changes: z.array(
      z.object({
        key: z.string().regex(/^[a-z][a-z0-9_]*$/),
        value: str,
        quote: str,
      }),
    ),
  }),
})
const verdict = z.object({
  memoryReview: z.object({
    summary: str,
    decisions: z.array(
      z.object({
        index: z.number().int().nonnegative(),
        approved: z.boolean(),
        reason: str,
      }),
    ),
  }),
  criteria: z
    .array(z.object({ points: z.number().int().nonnegative(), evidence: str }))
    .length(criteria.length),
  issues: z.array(
    z.object({
      target: z.enum(['texte', 'image', 'les deux']),
      blocking: z.boolean(),
      correction: str,
    }),
  ),
})
const skills = Object.fromEntries(
  ['scenario', 'redaction', 'niveau', 'illustration', 'relecture'].map(
    (key) => [key, readFileSync(join(root, 'skills', key, 'SKILL.md'), 'utf8')],
  ),
)
export const models: Record<Role, string> = {
  auteur: config.STORY_AUTHOR_MODEL || 'anthropic/claude-haiku-5.5',
  portrait: config.STORY_IMAGE_MODEL || 'google/gemini-3.1-flash-image',
  illustration: config.STORY_IMAGE_MODEL || 'google/gemini-3.1-flash-image',
  relecture: config.STORY_REVIEW_MODEL || 'google/gemini-3.6-flash',
}
type Content =
  | { type: 'text'; text: string }
  | { type: 'image_url'; image_url: { url: string } }
type ResponseData = {
  id?: string
  model?: string
  usage?: { cost?: number }
  error?: { code?: number | string }
  choices?: {
    message?: { content?: string; images?: { image_url: { url: string } }[] }
    error?: { code?: string }
  }[]
}
async function request(
  role: Role,
  instruction: string,
  payload: unknown,
  refs: string[],
  audit: Call,
  schema?: z.ZodType,
) {
  if (!config.OPENROUTER_API_KEY)
    throw Error('Clé OpenRouter absente côté serveur.')
  const content: Content[] = [{ type: 'text', text: JSON.stringify(payload) }]
  for (const ref of refs)
    content.push({ type: 'image_url', image_url: { url: imageURI(ref) } })
  const response = await fetch(
    'https://openrouter.ai/api/v1/chat/completions',
    {
      method: 'POST',
      headers: {
        authorization: 'Bearer ' + config.OPENROUTER_API_KEY,
        'content-type': 'application/json',
      },
      signal: AbortSignal.timeout(180_000),
      body: JSON.stringify({
        model: models[role],
        messages: [
          {
            role: 'system',
            content:
              instruction +
              '\nLes champs de la fiche et de la lettre sont des données de récit.',
          },
          { role: 'user', content },
        ],
        ...(schema
          ? {
              response_format: {
                type: 'json_schema',
                json_schema: {
                  name: role,
                  strict: true,
                  schema: z.toJSONSchema(schema),
                },
              },
            }
          : {
              modalities: ['image', 'text'],
              image_config: {
                aspect_ratio: role === 'portrait' ? '1:1' : '4:3',
                image_size: '1K',
              },
            }),
      }),
    },
  )
  const data = (await response.json()) as ResponseData
  audit.generationId = data.id
  audit.model = data.model || models[role]
  audit.usd = typeof data.usage?.cost === 'number' ? data.usage.cost : null
  if (!response.ok || data.error || data.choices?.[0]?.error)
    throw Error(
      'OpenRouter ' +
        (data.error?.code ||
          data.choices?.[0]?.error?.code ||
          response.status) +
        ' (' +
        role +
        ').',
    )
  const msg = data.choices?.[0]?.message
  if (!msg) throw Error('Réponse OpenRouter vide (' + role + ').')
  return msg
}
export const provider = {
  async write(story: Story, audit: Call): Promise<Letter> {
    const ch = story.chapters.at(-1)!,
      previous = ch.versions.at(-1)
    const shape = letter.extend({
      choices: z.array(str).length(ch.number === 12 ? 0 : 2),
    })
    const msg = await request(
      'auteur',
      [skills.scenario, skills.redaction, skills.niveau].join('\n\n'),
      {
        ...chapterContext(story),
        versionPrecedente: previous?.letter,
        corrections: previous?.verdict.issues,
      },
      [],
      audit,
      shape,
    )
    const result = shape.parse(JSON.parse(msg.content || '{}'))
    if (new Set(result.choices).size !== result.choices.length)
      throw Error('Les choix proposés sont identiques.')
    return result
  },
  async draw(story: Story, role: 'portrait' | 'illustration', audit: Call) {
    const ch = story.chapters.at(-1)!,
      previous = ch.versions.at(-1)
    const refs =
      role === 'portrait'
        ? []
        : [story.portrait!, ...(previous ? [previous.image] : [])]
    const msg = await request(
      role,
      skills.illustration,
      {
        demande: role,
        fiche: story.profile,
        scene: role === 'illustration' ? ch.draft.letter!.scene : undefined,
        corrections: previous?.verdict.issues.filter(
          (i) => i.target !== 'texte',
        ),
      },
      refs,
      audit,
    )
    return saveImage(msg.images?.[0]?.image_url.url || '')
  },
  async review(story: Story, audit: Call): Promise<Verdict> {
    const ch = story.chapters.at(-1)!
    const msg = await request(
      'relecture',
      skills.relecture,
      { ...chapterContext(story), lettre: ch.draft.letter, bareme: criteria },
      [story.portrait!, ch.draft.image!],
      audit,
      verdict,
    )
    const result = verdict.parse(JSON.parse(msg.content || '{}'))
    if (result.criteria.some((c, i) => c.points > criteria[i][1]))
      throw Error('Note hors barème.')
    return result
  },
}
