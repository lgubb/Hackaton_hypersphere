import type { IncomingMessage, ServerResponse } from 'node:http'
import { createHash } from 'node:crypto'
import { feedbackOptions, type Feedback, type Story } from '../shared/story'
import { completedRunCosts } from '../shared/run-cost'
import { profileFrom } from './profile'
import {
  readStory,
  saveStory,
  listStories,
  readStories,
  newChapter,
  readImage,
} from './storage'
import { generate } from './workflow'

class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
  }
}
async function body(req: IncomingMessage) {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json')
    throw new HttpError(415, 'JSON attendu.')
  let size = 0
  const chunks: Buffer[] = []
  for await (const chunk of req) {
    size += chunk.length
    if (size > 64_000) throw new HttpError(413, 'Fiche trop longue.')
    chunks.push(chunk)
  }
  try {
    const data = JSON.parse(Buffer.concat(chunks).toString())
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error()
    return data
  } catch {
    throw new HttpError(400, 'JSON incorrect.')
  }
}
// Vite can reload its middleware while an existing graph is still running.
const runtime = globalThis as typeof globalThis & { capStoryRuns?: Set<string> }
const active = (runtime.capStoryRuns ??= new Set<string>())

function otherWorkerAlive(pid?: number) {
  if (!pid || pid === process.pid) return false
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}

export function storyAPI(run = generate) {
  function start(story: Story) {
    if (active.has(story.id)) return
    active.add(story.id)
    story.chapters.at(-1)!.workerPid = process.pid
    void run(story).finally(() => active.delete(story.id))
  }
  return async (
    req: IncomingMessage,
    res: ServerResponse,
    next: () => void,
  ) => {
    const path = (req.url || '').split('?')[0]
    if (!path.startsWith('/api/')) return next()
    const json = (data: unknown, status = 200) => {
      res.writeHead(status, {
        'content-type': 'application/json',
        'cache-control': 'no-store',
      })
      res.end(JSON.stringify(data))
    }
    try {
      if (req.method === 'GET' && path.startsWith('/api/images/')) {
        let image
        try {
          image = readImage(path)
        } catch {
          throw new HttpError(404, 'Image introuvable.')
        }
        res.writeHead(200, {
          'content-type': image.mime,
          'cache-control': 'private, max-age=86400',
        })
        res.end(image.data)
        return
      }
      if (req.method === 'GET' && path === '/api/stories/costs')
        return json(completedRunCosts(readStories()))
      if (req.method === 'GET' && path === '/api/stories')
        return json(listStories())
      if (
        req.method === 'POST' &&
        req.headers.origin &&
        new URL(req.headers.origin).host !== req.headers.host
      )
        throw new HttpError(403, 'Origine non autorisée.')
      if (req.method === 'POST' && path === '/api/stories') {
        const input = await body(req)
        if (
          typeof input.id !== 'string' ||
          !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(input.id || '')
        )
          throw new HttpError(400, 'Identifiant incorrect.')
        let profile
        try {
          profile = profileFrom(input.answers)
        } catch (e) {
          throw new HttpError(400, (e as Error).message)
        }
        const existing = readStory(input.id)
        if (existing) {
          if (JSON.stringify(profile) !== JSON.stringify(existing.profile))
            throw new HttpError(409, 'Cette fiche a changé.')
          return json({ id: existing.id })
        }
        const story = {
          id: input.id,
          profile,
          demo: input.demo === true,
          chapters: [newChapter(1)],
        }
        saveStory(story)
        start(story)
        return json({ id: story.id }, 202)
      }
      const match =
        /^\/api\/stories\/([a-f0-9-]{36})(?:\/(next|retry|branch))?$/.exec(path)
      if (!match) throw new HttpError(404, 'Page introuvable.')
      // Read the body before reading mutable state so simultaneous submissions serialize.
      const input = req.method === 'POST' ? await body(req) : {}
      const story = readStory(match[1])
      if (!story) throw new HttpError(404, 'Histoire introuvable.')
      const ch = story.chapters.at(-1)!
      if (!match[2] && req.method === 'GET') {
        if (
          ch.status === 'en cours' &&
          !active.has(story.id) &&
          !otherWorkerAlive(ch.workerPid)
        ) {
          ch.status = 'erreur'
          ch.error = 'Session interrompue. Reprenez la génération.'
          saveStory(story)
        }
        return json(story)
      }
      if (req.method !== 'POST') throw new HttpError(405, 'Méthode incorrecte.')
      const base = story.chapters.find((c) => c.number === input.chapter)
      if (!base) throw new HttpError(409, 'Chapitre introuvable.')
      if (match[2] === 'retry' && base === ch && ch.status === 'erreur') {
        start(story)
        return json({ id: story.id }, 202)
      }
      if (
        (match[2] === 'next' || match[2] === 'branch') &&
        base.status === 'prête' &&
        base.number < 12
      ) {
        const choice =
          typeof input.choice === 'string' ? input.choice.trim() : ''
        const feedback: Feedback = input.feedback ?? ''
        if (
          !choice ||
          choice.length > 500 ||
          (feedback !== '' && !feedbackOptions.some((x) => x === feedback))
        )
          throw new HttpError(400, 'Choix ou avis incorrect.')
        if (match[2] === 'branch') {
          const hash = createHash('sha256')
            .update(JSON.stringify([story.id, base.number, choice, feedback]))
            .digest('hex')
          const id = [
            hash.slice(0, 8),
            hash.slice(8, 12),
            hash.slice(12, 16),
            hash.slice(16, 20),
            hash.slice(20, 32),
          ].join('-')
          if (readStory(id)) return json({ id })
          story.demo = true
          story.id = id
          story.chapters = story.chapters.slice(0, base.number)
        } else if (base !== ch) {
          const following = story.chapters[base.number]
          if (following.choice === choice && following.feedback === feedback)
            return json({ id: story.id })
          throw new HttpError(409, 'Une suite existe déjà pour ce chapitre.')
        }
        story.chapters.push(newChapter(base.number + 1, choice, feedback))
        saveStory(story)
        start(story)
        return json({ id: story.id }, 202)
      }
      throw new HttpError(409, 'Action indisponible à cette étape.')
    } catch (e) {
      json(
        {
          error:
            e instanceof HttpError
              ? e.message
              : 'Erreur de stockage ou de configuration du serveur.',
        },
        e instanceof HttpError ? e.status : 500,
      )
    }
  }
}
