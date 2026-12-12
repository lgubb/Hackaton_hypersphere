import type { ReactNode } from 'react'
import { FormLink, PrintAction } from './Paper'
import { cards, pages, type Question } from './data'
const box = <span className="box" aria-hidden="true" />
function Choices({ q }: { q: Question }) {
  return (
    <div className="book-line">
      <b>{q.label}</b>
      <div className="checks">
        {[...(q.refs ?? []), ...(q.options ?? []).map((o) => o.code)].map(
          (code) => (
            <span key={code}>
              {box}
              {code}
              {code.startsWith('A')
                ? ' ' + q.options?.find((o) => o.code === code)?.label
                : ''}
              {code.startsWith('H') && code.length === 3 && (
                <i
                  style={{
                    background: cards
                      .find((c) => c.code === code.slice(0, 2))
                      ?.options?.find((o) => o.code === code)?.color,
                  }}
                />
              )}
            </span>
          ),
        )}
      </div>
    </div>
  )
}
function Write({ label }: { label: string }) {
  return (
    <div className="write-line">
      <b>{label}</b>
      <i />
    </div>
  )
}
function BookSection({
  index,
  children,
}: {
  index: number
  children: ReactNode
}) {
  return (
    <section className="book-section">
      <h2>
        <span>{index + 1}</span>
        {pages[index].title}
      </h2>
      {children}
    </section>
  )
}
export function Logbook() {
  const situations = cards.filter((c) => c.family === 'scene')
  return (
    <div className="paper-view">
      <article className="logbook">
        <div className="regmark m1" />
        <div className="regmark m2" />
        <div className="regmark m3" />
        <div className="regmark m4" />
        <div className="paper-top">
          <span>Cap sur l’île</span>
          <PrintAction />
        </div>
        <h1>Carnet de bord</h1>
        <p className="log-intro">
          Cochez les cartes choisies. Gardez la colonne « Pari » secrète
          jusqu’au choix de l’enfant.
        </p>
        <BookSection index={0}>
          <Write label={pages[0].questions[0].label} />
          <div className="consent">
            {box}
            <b>{pages[0].questions[1].label}.</b> {pages[0].questions[1].text}
          </div>
        </BookSection>
        <BookSection index={1}>
          <div className="two-cols">
            {pages[1].questions.slice(0, 2).map((q) => (
              <Write key={q.label} label={q.label} />
            ))}
          </div>
          <div className="two-cols">
            <Choices q={pages[1].questions[2]} />
            <Write label={pages[1].questions[3].label} />
          </div>
        </BookSection>
        <BookSection index={2}>
          {pages[2].questions.map((q) =>
            q.when ? (
              <Write key={q.label} label={q.label} />
            ) : (
              <Choices key={q.label} q={q} />
            ),
          )}
        </BookSection>
        <BookSection index={3}>
          <div className="two-cols companions">
            {[0, 2, 4, 6].map((n, i) => (
              <div key={n}>
                <b>E{i + 1}</b>
                <Write label="Prénom" />
                <Write label="Lien" />
              </div>
            ))}
          </div>
        </BookSection>
        <BookSection index={4}>
          {pages[4].questions.map((q) =>
            q.when ? (
              <Write key={q.label} label={q.label} />
            ) : (
              <Choices key={q.label} q={q} />
            ),
          )}
        </BookSection>
        <BookSection index={5}>
          <div className="crossings">
            {[situations.slice(0, 6), situations.slice(6)].map((group, i) => (
              <table key={i}>
                <thead>
                  <tr>
                    <th>Carte</th>
                    <th>Enfant</th>
                    <th>Pari</th>
                  </tr>
                </thead>
                <tbody>
                  {group.map((c) => (
                    <tr key={c.code}>
                      <th>{c.code}</th>
                      {['ABCX0', 'ABC'].map((opts) => (
                        <td key={opts}>
                          {opts.split('').map((k) => (
                            <span key={k}>{k}</span>
                          ))}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ))}
          </div>
          <Write label="Autre idée (code + réponse)" />
          <div className="won">
            {pages[5].questions.at(-1)!.label} : ______ / 12
          </div>
        </BookSection>
        <BookSection index={6}>
          <div className="portrait">
            <b>{pages[6].questions[0].label}</b>
            {[1, 2, 3].map((i) => (
              <span key={i}>C____</span>
            ))}
            <small>
              {pages[6].questions[0].refs?.[0]} à{' '}
              {pages[6].questions[0].refs?.at(-1)}
            </small>
          </div>
        </BookSection>
        <BookSection index={7}>
          <div className="consent">
            {box}
            {pages[7].questions[0].text}
          </div>
        </BookSection>
        <FormLink />
      </article>
    </div>
  )
}
