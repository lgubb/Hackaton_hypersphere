import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  writeFileSync,
} from 'node:fs'
import { resolve, join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { parseEnv } from 'node:util'
import type { Chapter, Feedback, Story } from '../shared/story'

export const root = fileURLToPath(new URL('../', import.meta.url))
const localFile = join(root, '.env')
const local = existsSync(localFile)
  ? parseEnv(readFileSync(localFile, 'utf8'))
  : {}
// Accept the existing local key file without executing any shell instructions.
const envrc = join(root, '.envrc')
const keyFile = existsSync(envrc) ? readFileSync(envrc, 'utf8') : ''
export const config: Record<string, string | undefined> = {
  ...local,
  ...process.env,
  OPENROUTER_API_KEY:
    process.env.OPENROUTER_API_KEY ||
    local.OPENROUTER_API_KEY ||
    keyFile.match(/\bsk-or-v1-[a-zA-Z0-9_-]+/)?.[0],
}
export const storage = resolve(
  config.STORY_DATA_DIR || join(root, '.story-data'),
)
const images = join(storage, 'images')
export function saveStory(story: Story) {
  mkdirSync(storage, { recursive: true })
  const dest = join(storage, story.id + '.json')
  const tmp = dest + '.tmp'
  writeFileSync(tmp, JSON.stringify(story), { mode: 0o600 })
  renameSync(tmp, dest)
}
export function readStory(id: string): Story | undefined {
  if (!/^[a-f0-9-]{36}$/.test(id)) return
  const path = join(storage, id + '.json')
  if (!existsSync(path)) return
  const story: Story = JSON.parse(readFileSync(path, 'utf8'))
  // Previously, both final states already had their reference version selected.
  for (const chapter of story.chapters) {
    if (['à relire', 'validée'].includes(chapter.status)) {
      chapter.status = 'prête'
      chapter.step = chapter.step.startsWith('Limite atteinte')
        ? 'Limite atteinte · meilleure version retenue'
        : 'Lettre prête à lire'
    }
  }
  return story
}
export function readStories(): Story[] {
  if (!existsSync(storage)) return []
  return readdirSync(storage)
    .filter((x) => x.endsWith('.json'))
    .map((x) => readStory(x.slice(0, -5))!)
    .filter(Boolean)
}
export function listStories() {
  return readStories().map((s) => {
    const ch = s.chapters.at(-1)!
    const version = ch.versions[ch.selected]
    return {
      id: s.id,
      demo: s.demo === true,
      name: s.profile['Nom de héros'],
      number: ch.number,
      status: ch.status,
      title: version?.letter.title,
      image: version?.image,
      choice: ch.choice,
    }
  })
}
export function saveImage(uri: string) {
  const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=\s]+)$/.exec(
    uri,
  )
  if (!match) throw Error('OpenRouter a rendu une image illisible.')
  mkdirSync(images, { recursive: true })
  const name = randomUUID() + '.' + match[1]
  writeFileSync(join(images, name), Buffer.from(match[2], 'base64'))
  return '/api/images/' + name
}
export function readImage(url: string) {
  const match = /^\/api\/images\/([a-f0-9-]{36}\.(png|jpeg|webp))$/.exec(url)
  if (!match || !existsSync(join(images, match[1])))
    throw Error('Image introuvable.')
  return {
    mime: 'image/' + match[2],
    data: readFileSync(join(images, match[1])),
  }
}
export function imageURI(url: string) {
  const { mime, data } = readImage(url)
  return 'data:' + mime + ';base64,' + data.toString('base64')
}
function setting(
  key: string,
  fallback: number,
  min: number,
  max: number,
  integer = true,
) {
  const n = Number(config[key] || fallback)
  if (
    !Number.isFinite(n) ||
    n < min ||
    n > max ||
    (integer && !Number.isInteger(n))
  )
    throw Error('Configuration incorrecte : ' + key)
  return n
}
export function newChapter(
  number: number,
  choice = '',
  feedback: Feedback = '',
): Chapter {
  return {
    number,
    choice,
    feedback,
    status: 'en cours',
    step: 'Préparation',
    versions: [],
    selected: -1,
    threshold: setting('STORY_SCORE', 80, 0, 100),
    limit: setting('STORY_MAX_VERSIONS', 3, 1, 12),
    eurPerUsd: setting('STORY_EUR_PER_USD', 0.9, 0.001, 100, false),
    calls: [],
    draft: {},
  }
}
