import { useEffect, useId, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { storyRequest } from './story-api'
import { Icon } from './Cards'
import { Mark } from './Art'
import { Pilou, Star } from './Island'
import { type Question } from './data'
import {
  choices,
  displayAnswer,
  example,
  sections,
  validateSection,
  visible,
  type Answer,
  type Answers,
} from './form-data'
import './form.css'

const draftKey = 'cap-sur-l-ile:formulaire:v1'
type Draft = {
  answers: Answers
  step: number
  confirmed: boolean
  storyId?: string
}
function readDraft(): Draft {
  try {
    const saved = JSON.parse(sessionStorage.getItem(draftKey) ?? 'null')
    if (
      saved &&
      Number.isInteger(saved.step) &&
      sections[saved.step] &&
      saved.answers &&
      typeof saved.answers === 'object' &&
      !Array.isArray(saved.answers) &&
      Object.values(saved.answers).every(
        (v) =>
          typeof v === 'string' ||
          typeof v === 'boolean' ||
          (Array.isArray(v) && v.every((item) => typeof item === 'string')),
      )
    )
      return {
        ...saved,
        confirmed: saved.confirmed === true && !!saved.storyId,
      }
  } catch {
    /* The example is available when browser storage is unavailable. */
  }
  return { answers: example(), step: 0, confirmed: false }
}

type InputProps = {
  q: Question
  answers: Answers
  update: (label: string, value: Answer) => void
}
function Field({ q, answers, update }: InputProps) {
  const id = useId()
  const v = answers[q.label] ?? ''
  const set = (value: Answer) => update(q.label, value)
  const options = choices(q)
  const label = q.label.replace(/^S\d+ — /, '')
  if (q.type === 'Case à cocher')
    return (
      <label className="consent-field">
        <input
          type="checkbox"
          checked={v === true}
          onChange={(e) => set(e.target.checked)}
        />
        <span>
          <b>{label}</b>
          {q.label === 'Tout est correct' ? 'J’ai relu cette fiche.' : q.text}
        </span>
      </label>
    )
  if (q.type === 'Liste déroulante')
    return (
      <label className="text-field">
        {label}
        <select value={String(v)} onChange={(e) => set(e.target.value)}>
          <option value="">Choisir un lien</option>
          {options.map((o) => (
            <option key={o.code} value={o.code}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
    )
  if (options.length) {
    const multi = q.type === 'Cases à cocher'
    const selected = Array.isArray(v) ? v : [String(v)]
    return (
      <fieldset className="choice-field">
        <legend>
          {label}
          {multi && (
            <small>
              {' '}
              {selected.filter(Boolean).length} / {q.max}
            </small>
          )}
        </legend>
        <div className="choice-list">
          {options.map((o) => {
            const active = selected.includes(o.code)
            const disabled =
              multi &&
              !active &&
              selected.filter(Boolean).length >= (q.max ?? Infinity)
            return (
              <label
                className={'choice' + (active ? ' picked' : '')}
                key={o.code}
              >
                <input
                  type={multi ? 'checkbox' : 'radio'}
                  name={id}
                  value={o.code}
                  checked={active}
                  disabled={disabled}
                  onChange={() =>
                    set(
                      multi
                        ? active
                          ? selected.filter((s) => s !== o.code)
                          : [...selected.filter(Boolean), o.code]
                        : o.code,
                    )
                  }
                />
                {o.color && <i style={{ background: o.color }} />}
                {o.icon && <Mark name={o.icon} size={21} />}
                <span>
                  {q.label === 'Traits'
                    ? displayAnswer(q, { ...answers, Traits: [o.code] })
                    : o.label}
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>
    )
  }
  return (
    <label className="text-field" htmlFor={id}>
      {label}
      <input
        id={id}
        type={
          q.type === 'Nombre' ? 'number' : q.type === 'Email' ? 'email' : 'text'
        }
        min={q.min}
        max={q.max}
        value={String(v)}
        required={q.required || !!q.when}
        onChange={(e) => set(e.target.value)}
      />
    </label>
  )
}
function Review({
  answers,
  edit,
}: {
  answers: Answers
  edit: (index: number) => void
}) {
  return (
    <div className="review-sections">
      {sections.slice(0, -1).map((s, i) => (
        <details key={s.title}>
          <summary>
            {s.title}
            <Icon name="down" size={16} />
          </summary>
          <dl>
            {s.questions
              .filter((q) => visible(q, answers) && displayAnswer(q, answers))
              .map((q) => (
                <div key={q.label}>
                  <dt>{q.label.replace(/^S\d+ — /, '')}</dt>
                  <dd>{displayAnswer(q, answers)}</dd>
                </div>
              ))}
          </dl>
          <button type="button" className="edit-link" onClick={() => edit(i)}>
            Modifier cette rubrique
          </button>
        </details>
      ))}
    </div>
  )
}

export function DigitalForm() {
  const navigate = useNavigate()
  const sending = useRef(false)
  const [busy, setBusy] = useState(false)
  const [draft, setDraft] = useState(readDraft)
  const [error, setError] = useState('')
  const [openScene, setOpenScene] = useState(0)
  const sectionHeading = useRef<HTMLHeadingElement>(null)
  const { step, answers, confirmed } = draft
  const section = sections[step],
    last = step === sections.length - 1
  const name = String(answers["Prénom de l'enfant"] ?? '').trim()
  useEffect(() => {
    try {
      sessionStorage.setItem(draftKey, JSON.stringify(draft))
    } catch {
      /* Keep the current form editable. */
    }
  }, [draft])
  function move(next: number) {
    setError('')
    setDraft((d) => ({ ...d, step: next, confirmed: false }))
    requestAnimationFrame(() => sectionHeading.current?.focus())
  }
  function update(label: string, value: Answer) {
    setError('')
    setDraft((d) => {
      const next = { ...d.answers, [label]: value }
      if (label !== 'Tout est correct') next['Tout est correct'] = false
      return { ...d, answers: next, confirmed: false, storyId: undefined }
    })
  }
  async function advance() {
    if (sending.current) return
    const indexes = last ? sections.map((_, i) => i) : [step]
    for (const i of indexes) {
      const problem = validateSection(i, answers)
      if (problem) {
        move(i)
        if (i === 4) {
          const question = sections[4].questions.find(
            (q) =>
              q.when &&
              visible(q, answers) &&
              !String(answers[q.label] ?? '').trim(),
          )
          if (question)
            setOpenScene(
              Math.floor(sections[4].questions.indexOf(question) / 2),
            )
        }
        setError(problem)
        return
      }
    }
    if (!last) return move(step + 1)
    sending.current = true
    setBusy(true)
    setError('')
    const storyId = draft.storyId || crypto.randomUUID()
    const pending = { ...draft, storyId }
    setDraft(pending)
    try {
      try {
        sessionStorage.setItem(draftKey, JSON.stringify(pending))
      } catch {
        /* Optional draft. */
      }
      await storyRequest('', { id: storyId, answers })
      const confirmedDraft = { ...pending, confirmed: true }
      try {
        sessionStorage.setItem(draftKey, JSON.stringify(confirmedDraft))
      } catch {
        /* Optional draft. */
      }
      setDraft(confirmedDraft)
      navigate('/histoires/' + storyId)
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'La fiche n’a pas pu être transmise.',
      )
    } finally {
      sending.current = false
      setBusy(false)
    }
  }
  const field = (q: Question) =>
    visible(q, answers) ? (
      <Field key={q.label} q={q} answers={answers} update={update} />
    ) : null
  return (
    <div className="digital-book">
      <header className="form-banner">
        <div>
          <h1>{name ? 'Le carnet de ' + name : 'Le carnet d’aventure'}</h1>
          <p>Un exemple fictif prérempli, à modifier en famille.</p>
        </div>
        <svg viewBox="0 0 165 115" aria-hidden="true">
          <circle cx="87" cy="68" r="48" fill="#426567" />
          <Star x={25} y={31} r={4} />
          <Star x={145} y={21} r={3} />
          <Pilou x={76} y={38} s={0.85} />
        </svg>
      </header>
      <div className="form-layout">
        <nav className="step-menu" aria-label="Rubriques du formulaire">
          {sections.map((s, i) => (
            <button
              type="button"
              key={s.title}
              className={i === step ? 'current' : ''}
              aria-current={i === step ? 'step' : undefined}
              onClick={() => move(i)}
            >
              <span>{i + 1}</span>
              {s.title}
            </button>
          ))}
        </nav>
        <div className="entry-panel">
          <div className="form-progress">
            <span>
              Étape {step + 1} sur {sections.length}
            </span>
            <progress
              max={sections.length}
              value={step + 1}
              aria-label="Progression"
            />
          </div>
          <h2 tabIndex={-1} ref={sectionHeading}>
            {confirmed ? 'La fiche est prête' : section.heading}
          </h2>
          {confirmed ? (
            <>
              <p role="status">
                Votre fiche est enregistrée.{' '}
                <Link to={'/histoires/' + draft.storyId}>
                  Ouvrir l’histoire
                </Link>
              </p>
              <Review answers={answers} edit={move} />
              <button
                type="button"
                className="print-button"
                onClick={() => move(0)}
              >
                Reprendre la fiche
              </button>
            </>
          ) : (
            <>
              <p className="section-note">{section.note}</p>
              <form
                noValidate
                onSubmit={(e) => {
                  e.preventDefault()
                  advance()
                }}
              >
                {last && <Review answers={answers} edit={move} />}
                {step === 4 ? (
                  <div className="scenario-list">
                    {section.questions
                      .filter((q) => q.refs)
                      .map((q, i) => (
                        <div key={q.label} className="scenario">
                          <button
                            type="button"
                            className="scenario-title"
                            aria-expanded={openScene === i}
                            onClick={() =>
                              setOpenScene(openScene === i ? -1 : i)
                            }
                          >
                            <span>
                              <b>{q.label.split(' — ')[1]}</b>
                              <small>
                                {displayAnswer(q, answers) ||
                                  'Choisir une réponse'}
                              </small>
                            </span>
                            <Icon name="down" size={17} />
                          </button>
                          {openScene === i && (
                            <div className="scenario-options">
                              {field(q)}
                              {field(section.questions[2 * i + 1])}
                            </div>
                          )}
                        </div>
                      ))}
                    {field(section.questions[section.questions.length - 1])}
                  </div>
                ) : (
                  <div className={'form-fields fields-' + step}>
                    {section.questions.map(field)}
                  </div>
                )}
                {error && (
                  <p role="alert" className="form-error">
                    {error}
                  </p>
                )}
                <div className="form-actions">
                  {step > 0 && (
                    <button
                      type="button"
                      className="tour-prev"
                      onClick={() => move(step - 1)}
                    >
                      Précédent
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={busy}
                    className="print-button"
                  >
                    {busy
                      ? 'Création en cours…'
                      : last
                        ? 'Valider la fiche'
                        : 'Continuer'}
                    <Icon name="arrow" size={16} />
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
