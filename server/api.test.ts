import { afterAll, expect, test, vi } from 'vitest'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { Readable } from 'node:stream'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { example } from '../web/src/form-data'

const folder = mkdtempSync(join(tmpdir(), 'cap-lettres-'))
vi.stubEnv('STORY_DATA_DIR', folder)
const { storyAPI } = await import('./api')
const { readStory, listStories } = await import('./storage')
const run = vi.fn(async () => {})
const api = storyAPI(run)
async function post(path: string, data: unknown) {
  const req = Object.assign(
    Readable.from([Buffer.from(JSON.stringify(data))]),
    {
      method: 'POST',
      url: path,
      headers: { 'content-type': 'application/json' },
    },
  )
  let status = 0,
    result: { id?: string; error?: string } = {}
  const res = {
    writeHead: (s: number) => {
      status = s
    },
    end: (v: string) => {
      result = JSON.parse(v)
    },
  }
  await api(req as IncomingMessage, res as unknown as ServerResponse, () => {})
  return { status, result }
}
afterAll(() => {
  vi.unstubAllEnvs()
  rmSync(folder, { recursive: true, force: true })
})
test('les doubles soumissions et les deux copies préservent la version canonique', async () => {
  const id = randomUUID(),
    path = '/api/stories/' + id
  const body = {
    id,
    answers: {
      ...example(),
      'Tout est correct': true,
      'Accord parental': true,
    },
  }
  const creates = await Promise.all([
    post('/api/stories', body),
    post('/api/stories', body),
  ])
  expect(creates.map((x) => x.result.id)).toEqual([id, id])
  expect(run).toHaveBeenCalledTimes(1)
  expect(
    (await post(path + '/next', { chapter: 1, choice: 'La mer' })).status,
  ).toBe(409)
  const story = readStory(id)!
  // Existing installations can have a selected version waiting for the old approval.
  const stored = { ...story, chapters: [{ ...story.chapters[0], status: 'à relire' }] }
  writeFileSync(join(folder, id + '.json'), JSON.stringify(stored))
  expect(readStory(id)!.chapters[0].status).toBe('prête')
  const selection = { chapter: 1, choice: 'La mer', feedback: 'trop dure' }
  const a = await post(path + '/branch', selection)
  const b = await post(path + '/branch', { ...selection, choice: 'La colline' })
  expect(a.result.id).not.toBe(b.result.id)
  expect((await post(path + '/branch', selection)).result.id).toBe(a.result.id)
  expect(readStory(id)!.chapters).toHaveLength(1)
  const next = await Promise.all([
    post(path + '/next', selection),
    post(path + '/next', selection),
  ])
  expect(next.map((x) => x.result.id)).toEqual([id, id])
  expect(readStory(id)!.chapters).toHaveLength(2)
  expect(run).toHaveBeenCalledTimes(4)
  expect(
    listStories()
      .filter((row) => !row.demo)
      .map((row) => row.id),
  ).toEqual([id])
  expect(
    listStories()
      .filter((row) => row.demo)
      .map((row) => row.id)
      .sort(),
  ).toEqual([a.result.id, b.result.id].sort())
})
