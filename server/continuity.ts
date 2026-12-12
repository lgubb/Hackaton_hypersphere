import type { Letter, MemoryChange, Story, Verdict } from '../shared/story'

function normalize(text: string) {
  return text.normalize('NFC').replace(/\s+/gu, ' ').trim()
}

// A selected version can still contain rejected proposals when the revision limit is reached.
export function checkChanges(letter: Letter, verdict: Verdict) {
  const changes = letter.memory.changes ?? []
  const excerpts = [letter.hook, ...letter.passages.map((p) => p.text)].map(
    normalize,
  )
  const approved: MemoryChange[] = []
  const corrections: string[] = []
  for (const [index, change] of changes.entries()) {
    const decisions =
      verdict.memoryReview?.decisions.filter((d) => d.index === index) ?? []
    const evidence = normalize(change.quote)
    let reason: string | undefined
    if (changes.some((other, i) => i !== index && other.key === change.key))
      reason = 'Garder uniquement l’état final de cette entrée.'
    else if (!evidence || !excerpts.some((text) => text.includes(evidence)))
      reason =
        'Citer exactement un passage lu en famille qui établit ce changement.'
    else if (decisions.length !== 1)
      reason = 'Le relecteur doit statuer une fois sur ce changement.'
    else if (!decisions[0].approved) reason = decisions[0].reason
    if (reason !== undefined) corrections.push(change.key + ' — ' + reason)
    else approved.push(change)
  }
  return { approved, corrections }
}

export function chapterContext(story: Story) {
  const current = story.chapters.at(-1)!
  const facts = new Map<string, MemoryChange & { chapter: number }>()
  const history = []
  let previousLetter
  for (const chapter of story.chapters.slice(0, -1)) {
    const version = chapter.versions[chapter.selected]
    if (chapter.status !== 'prête' || !version) continue
    const { memory, ...published } = version.letter
    previousLetter = published
    for (const change of checkChanges(version.letter, version.verdict).approved)
      facts.set(change.key, { ...change, chapter: chapter.number })
    history.push({
      chapitre: chapter.number,
      choix: chapter.choice,
      avis: chapter.feedback,
      resume: version.verdict.memoryReview?.summary ?? memory.summary,
      // Preserve older context as dated notes, without assigning it verified status.
      ...(!version.verdict.memoryReview && {
        faitsAnciens: memory.facts,
        questionsAnciennes: memory.openThreads,
      }),
    })
  }
  return {
    fiche: story.profile,
    chapitre: current.number,
    saison: 12,
    choix: current.choice,
    avis: current.feedback,
    continuite: [...facts.values()],
    historique: history,
    lettrePrecedente: previousLetter,
    seuil: current.threshold,
  }
}
