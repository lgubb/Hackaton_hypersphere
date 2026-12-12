import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import {
  criteria,
  feedbackOptions,
  type Call,
  type Chapter,
  type Feedback,
  type Story,
  type Version,
} from '../../shared/story'
import { storyRequest } from './story-api'
import './stories.css'

function cost(calls: Call[], rate: number) {
  const sum = calls.reduce((n, c) => n + (c.usd ?? 0), 0) * rate
  const unknown = calls.filter((c) => c.usd === null).length
  return (
    sum.toLocaleString('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 3,
    }) + (unknown ? ' + ' + unknown + ' coût(s) inconnu(s)' : '')
  )
}
function Metrics({ chapter, version }: { chapter: Chapter; version?: number }) {
  const calls = chapter.calls.filter((c) => !version || c.version === version)
  const starts = calls.map((c) => c.startedAt)
  const elapsed =
    calls.length && starts.every((t) => t !== undefined)
      ? Math.round(
          (Math.max(...calls.map((c) => c.startedAt! + c.ms)) -
            Math.min(...(starts as number[]))) /
            1000,
        )
      : undefined
  return (
    <p className="cost-line">
      {elapsed !== undefined && calls.length > 0
        ? elapsed + ' s écoulées · '
        : ''}
      {calls.length} appels · {cost(calls, chapter.eurPerUsd)} ·{' '}
      {Math.round(calls.reduce((n, c) => n + c.ms, 0) / 1000)} s d’appels
      cumulés
    </p>
  )
}
type StoryRow = {
  id: string
  name: string
  number: number
  status: string
  title?: string
  image?: string
  choice: string
  demo: boolean
}

function StoryGallery({ rows }: { rows: StoryRow[] }) {
  return (
    <div className="story-gallery">
      {rows.map((r) => (
        <Link className="story-row" key={r.id} to={'/histoires/' + r.id}>
          {r.image && <img className="story-cover" src={r.image} alt="" />}
          <strong>{r.title || r.name}</strong>
          <span>
            {r.name} · Lettre {r.number} · {r.status}
          </span>
          {r.choice && <small>Choix de la famille · {r.choice}</small>}
        </Link>
      ))}
    </div>
  )
}

export function Stories() {
  const [rows, setRows] = useState<StoryRow[]>()
  const main = rows?.filter((row) => !row.demo) ?? []
  const demos = rows?.filter((row) => row.demo) ?? []
  const [error, setError] = useState('')
  useEffect(() => {
    storyRequest<NonNullable<typeof rows>>('')
      .then(setRows)
      .catch((e) => setError(e.message))
  }, [])
  return (
    <section className="letters">
      <h1>Les histoires</h1>
      <p>
        <Link to="/formulaire">Ouvrir la fiche du héros</Link>
      </p>
      {error && <p role="alert">{error}</p>}
      {!rows && !error && <p>Chargement…</p>}
      {rows && main.length === 0 && (
        <p>La première lettre commence avec une fiche validée.</p>
      )}
      <StoryGallery rows={main} />
      {demos.length > 0 && (
        <details>
          <summary>Essais de démo ({demos.length})</summary>
          <StoryGallery rows={demos} />
        </details>
      )}
    </section>
  )
}
function PaperLetter({
  version,
  number,
  name,
}: {
  version: Version
  number: number
  name: string
}) {
  const l = version.letter
  return (
    <article className="paper-letter">
      <header>
        <small>
          Lettre {number} sur 12 · Pour {name}
        </small>
        <h2>{l.title}</h2>
        <p className="letter-hook">{l.hook}</p>
      </header>
      <img className="letter-art" src={version.image} alt={l.scene} />
      {l.passages.map((p, i) => (
        <div key={i} className={'voice voice-' + p.reader}>
          <strong>
            {p.reader === 'parent'
              ? 'À lire par le parent'
              : 'À lire par l’enfant'}{' '}
            · {p.speaker}
          </strong>
          <p>{p.text}</p>
        </div>
      ))}
      {l.choices.length > 0 && (
        <section className="letter-choices">
          <h3>Et maintenant, que décides-tu ?</h3>
          <ol>
            {l.choices.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ol>
        </section>
      )}
    </article>
  )
}
function History({ ch }: { ch: Chapter }) {
  return (
    <details className="letter-history">
      <summary>Versions et appels ({ch.versions.length})</summary>
      {ch.versions.map((v, i) => (
        <section key={i}>
          <h3>
            Version {i + 1} · {v.score}/100
          </h3>
          <Metrics chapter={ch} version={i + 1} />
          <ul>
            {v.verdict.criteria.map((c, k) => (
              <li key={k}>
                <b>
                  {criteria[k][0]} {c.points}/{criteria[k][1]}
                </b>{' '}
                — {c.evidence}
              </li>
            ))}
          </ul>
          {v.verdict.issues.map((s, k) => (
            <p key={k}>
              {s.blocking ? 'Bloquant · ' : ''}
              {s.target} — {s.correction}
            </p>
          ))}
        </section>
      ))}
      {ch.calls.map((c, i) => (
        <p key={i}>
          V{c.version} · {c.role} · {c.model} · {(c.ms / 1000).toFixed(1)} s ·{' '}
          {c.status} · {cost([c], ch.eurPerUsd)}
        </p>
      ))}
    </details>
  )
}
export function StoryPage() {
  const { id } = useParams()
  return <Reader key={id} id={id!} />
}
function Reader({ id }: { id: string }) {
  const [story, setStory] = useState<Story>()
  const [chapter, setChapter] = useState(-1)
  const [choice, setChoice] = useState(''),
    [feedback, setFeedback] = useState<Feedback>('')
  const [busy, setBusy] = useState(false),
    [error, setError] = useState('')
  const [refresh, setRefresh] = useState(0)
  useEffect(() => {
    let live = true,
      timer: ReturnType<typeof setTimeout>
    async function read() {
      try {
        const s = await storyRequest<Story>('/' + id)
        if (!live) return
        setStory(s)
        if (s.chapters.at(-1)?.status === 'en cours')
          timer = setTimeout(read, 1500)
      } catch (e) {
        if (live) setError((e as Error).message)
      }
    }
    void read()
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [id, refresh])
  const ch = story?.chapters.at(chapter)
  async function action(kind: 'retry' | 'next') {
    if (!ch || busy) return
    setBusy(true)
    setError('')
    try {
      await storyRequest('/' + id + '/' + kind, {
        chapter: ch.number,
        choice,
        feedback,
      })
      setChapter(-1)
      setChoice('')
      setFeedback('')
      setRefresh((n) => n + 1)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  if (!story || !ch)
    return <p role="status">{error || 'Ouverture de l’histoire…'}</p>
  const retained = ch.versions[ch.selected]
  const total = story.chapters.reduce(
    (sum, c) =>
      sum + c.calls.reduce((n, a) => n + (a.usd ?? 0) * c.eurPerUsd, 0),
    0,
  )
  const partial = story.chapters.some((c) =>
    c.calls.some((a) => a.usd === null),
  )
  return (
    <section className="letters">
      <div className="screen-only">
        <Link to="/histoires">← Toutes les histoires</Link>
        <h1>
          {story.profile['Nom de héros'] || story.profile["Prénom de l'enfant"]}
        </h1>
        {story.chapters.length > 1 && (
          <details>
            <summary>Lettres déjà générées</summary>
            <label>
              Chapitre{' '}
              <select
                value={ch.number}
                onChange={(e) => {
                  setChapter(Number(e.target.value) - 1)
                  setChoice('')
                  setFeedback('')
                }}
              >
                {story.chapters.map((c) => (
                  <option key={c.number} value={c.number}>
                    Lettre {c.number} · {c.status}
                  </option>
                ))}
              </select>
            </label>
          </details>
        )}
        <p role="status">
          <b>{ch.step}</b>
          {ch.status === 'en cours' && '…'}
        </p>
        {error && <p role="alert">{error}</p>}
        {ch.status === 'erreur' && (
          <p role="alert">
            {ch.error}{' '}
            <button disabled={busy} onClick={() => action('retry')}>
              Reprendre la génération
            </button>
          </p>
        )}
        <Metrics chapter={ch} />
        <small>
          Histoire entière · {total.toFixed(3)} €{partial ? ' (partiel)' : ''}
        </small>
      </div>
      {retained && (
        <>
          <div className="screen-only letter-tools">
            <button onClick={() => window.print()}>Imprimer la lettre</button>
          </div>
          <PaperLetter
            version={retained}
            number={ch.number}
            name={story.profile["Prénom de l'enfant"]}
          />
        </>
      )}
      <aside className="screen-only letter-desk">
        {story.portrait && (
          <details>
            <summary>Portrait de référence</summary>
            <img
              src={story.portrait}
              alt="Portrait original du héros"
              width="220"
            />
          </details>
        )}
        <History ch={ch} />
        {ch.status === 'prête' &&
          ch.number === story.chapters.length &&
          ch.number < 12 && (
            <section>
              <h3>Le choix de la famille</h3>
              <label>
                Action choisie{' '}
                <input
                  list="options-suite"
                  value={choice}
                  maxLength={500}
                  placeholder="Choisir ou écrire une action"
                  onChange={(e) => setChoice(e.target.value)}
                />
              </label>
              <datalist id="options-suite">
                {retained.letter.choices.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </datalist>
              {retained.letter.choices.map((c) => (
                <button key={c} onClick={() => setChoice(c)}>
                  {c}
                </button>
              ))}
              <label>
                La dernière lettre était{' '}
                <select
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value as Feedback)}
                >
                  <option value="">Sans avis</option>
                  {feedbackOptions.map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
              </label>
              <button
                disabled={busy || !choice.trim()}
                onClick={() => action('next')}
              >
                Générer la suite
              </button>
            </section>
          )}
      </aside>
    </section>
  )
}
