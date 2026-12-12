import { Annotation, END, START, StateGraph } from '@langchain/langgraph'
import type { Call, Chapter, Role, Story, Version } from '../shared/story'
import { models, provider } from './provider'
import { checkChanges } from './continuity'
import { saveStory } from './storage'

export function accepted(v: Version, ch: Chapter) {
  return v.score >= ch.threshold && !v.verdict.issues.some((i) => i.blocking)
}

export async function generate(story: Story, ai = provider, save = saveStory) {
  const ch = story.chapters.at(-1)!
  const state = Annotation.Root({
    next: Annotation<'préparer' | 'illustrer' | 'relire' | 'fin'>(),
  })
  const checkpoint = (step: string) => {
    ch.step = step
    save(story)
  }
  async function call<T>(role: Role, run: (audit: Call) => Promise<T>) {
    const audit: Call = {
      role,
      version: ch.versions.length + 1,
      model: models[role],
      ms: 0,
      usd: null,
      status: 'erreur',
    }
    const start = Date.now()
    audit.startedAt = start
    try {
      const result = await run(audit)
      audit.status = 'ok'
      return result
    } catch (e) {
      throw Error(
        role + ' — ' + (e instanceof Error ? e.message : 'Appel interrompu.'),
      )
    } finally {
      audit.ms = Date.now() - start
      ch.calls.push(audit)
      save(story)
    }
  }
  async function write() {
    if (ch.draft.letter) return
    const letter = await call('auteur', (a) => ai.write(story, a))
    const prev = ch.versions.at(-1)
    if (prev && prev.letter.scene !== letter.scene) delete ch.draft.image
    ch.draft.letter = letter
    save(story)
  }
  async function portrait() {
    if (story.portrait) return
    story.portrait = await call('portrait', (a) =>
      ai.draw(story, 'portrait', a),
    )
    save(story)
  }
  const graph = new StateGraph(state)
    .addNode('préparer', async () => {
      checkpoint(
        story.portrait
          ? 'Écriture de la lettre'
          : 'Écriture et portrait du héros',
      )
      const results = await Promise.allSettled([write(), portrait()])
      for (const result of results)
        if (result.status === 'rejected') throw result.reason
      return {
        next: ch.draft.image ? ('relire' as const) : ('illustrer' as const),
      }
    })
    .addNode('illustrer', async () => {
      checkpoint('Illustration de la scène')
      ch.draft.image = await call('illustration', (a) =>
        ai.draw(story, 'illustration', a),
      )
      save(story)
      return {}
    })
    .addNode('relire', async () => {
      checkpoint('Relecture du texte et du dessin')
      const verdict = await call('relecture', (a) => ai.review(story, a))
      for (const correction of checkChanges(ch.draft.letter!, verdict)
        .corrections) {
        verdict.issues.push({ target: 'texte', blocking: true, correction })
      }
      const version: Version = {
        letter: ch.draft.letter!,
        image: ch.draft.image!,
        verdict,
        score: verdict.criteria.reduce((sum, c) => sum + c.points, 0),
      }
      if (version.score < ch.threshold && !verdict.issues.length)
        throw Error('Verdict incomplet : correction manquante.')
      ch.versions.push(version)
      if (accepted(version, ch) || ch.versions.length >= ch.limit) {
        ch.selected = accepted(version, ch)
          ? ch.versions.length - 1
          : ch.versions.reduce(
              (best, v, i, versions) =>
                v.score > versions[best].score ? i : best,
              0,
            )
        ch.status = 'prête'
        delete ch.workerPid
        ch.draft = {}
        checkpoint(
          accepted(version, ch)
            ? 'Lettre prête à lire'
            : 'Limite atteinte · meilleure version retenue',
        )
        return { next: 'fin' as const }
      }
      const text = verdict.issues.some((i) => i.target !== 'image')
      const image = verdict.issues.some((i) => i.target !== 'texte')
      ch.draft = {
        letter: text ? undefined : version.letter,
        image: image ? undefined : version.image,
      }
      checkpoint('Correction de la version ' + ch.versions.length)
      return { next: text ? ('préparer' as const) : ('illustrer' as const) }
    })
    .addConditionalEdges(
      START,
      () =>
        !ch.draft.letter || !story.portrait
          ? 'préparer'
          : ch.draft.image
            ? 'relire'
            : 'illustrer',
      ['préparer', 'relire', 'illustrer'],
    )
    .addConditionalEdges('préparer', (s) => s.next, ['illustrer', 'relire'])
    .addEdge('illustrer', 'relire')
    .addConditionalEdges('relire', (s) => (s.next === 'fin' ? END : s.next), [
      'préparer',
      'illustrer',
      END,
    ])
    .compile()
  try {
    ch.status = 'en cours'
    delete ch.error
    save(story)
    await graph.invoke({}, { recursionLimit: ch.limit * 4 + 8 })
  } catch (e) {
    ch.status = 'erreur'
    delete ch.workerPid
    ch.error = e instanceof Error ? e.message : 'Génération interrompue.'
    save(story)
  }
}
