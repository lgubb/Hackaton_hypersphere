import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { cards, families, familyOf, sheets, type Card } from './data'
import { CardArt, Glyph, Mark } from './Art'
import { Island } from './Island'

export function Icon({ name, size = 18 }: { name: string; size?: number }) {
  const paths: Record<string, string> = {
    print: 'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6Zm11-3h1',
    book: 'M3 4q5-2 9 2 4-4 9-2v14q-5-2-9 2-4-4-9-2Zm9 2v14',
    stack: 'm3 8 9-5 9 5-9 5Zm0 5 9 5 9-5m-18 5 9 5 9-5',
    notebook: 'M5 3h14v18H5Zm3 0v18m3-12h5m-5 4h4',
    arrow: 'M3 12h16m-6-6 6 6-6 6',
    down: 'm6 9 6 6 6-6',
    flip: 'M3 9a9 9 0 0 1 16-3l2 3m0-5v5h-5M21 15a9 9 0 0 1-16 3l-2-3m0 5v-5h5',
    close: 'm5 5 14 14m0-14L5 19',
    clock: 'M12 5v7l4 2 M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
    people:
      'M2 20q0-7 6-7t6 7m0-7q7-4 8 6M11 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0m8 1a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    filter: 'M3 7h18M6 12h12m-9 5h6',
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  )
}
export function CompassLogo() {
  return (
    <svg aria-hidden="true" viewBox="0 0 52 52" width="43" height="43">
      <circle cx="26" cy="26" r="22" fill="#204853" />
      <circle
        cx="26"
        cy="26"
        r="17.4"
        fill="none"
        stroke="#eac576"
        strokeWidth=".9"
      />
      <g transform="rotate(22 26 26)">
        <path
          d="m26 5 4.5 17L45 26l-15 4-4 17-4.5-17L7 26l15-4Z"
          fill="#f3d9a1"
        />
        <path
          d="m26 5 0 21 4.5-4Zm19 21H26l4 4Zm-19 21V26l-4.5 4ZM7 26h19l-4-4Z"
          fill="#c77758"
        />
      </g>
      <circle cx="26" cy="26" r="2.8" fill="#274651" />
    </svg>
  )
}
const featured = ['M1', 'O6', 'S07', 'B1']
const gallery = [
  ...featured.map((code) => cards.find((c) => c.code === code)!),
  ...cards.filter((c) => !featured.includes(c.code)),
]
const varnish = (card: Card): CSSProperties =>
  ({ '--family': familyOf(card).color }) as CSSProperties
export function Face({ card, back = false }: { card: Card; back?: boolean }) {
  const f = familyOf(card),
    writing =
      card.code === 'N' || card.family === 'crew' || card.family === 'course'
  return (
    <article
      className={
        'playing-card ' +
        (back ? 'reverse' : 'front') +
        ' ' +
        (card.family === 'hero' ? 'hero-family' : card.family)
      }
      style={varnish(card)}
    >
      <div className="card-frame">
        <div className="family-band">
          <span>
            <Mark name={f.icon} size={19} />
            {f.label}
          </span>
          <b>{back ? '✦' : card.code}</b>
        </div>
        {back ? (
          <div className="back-body">
            <div className="back-star">✦</div>
            <CardArt card={card} back />
            <strong>Cap sur l’île</strong>
            <span>{f.label}</span>
          </div>
        ) : (
          <>
            {card.art === 'palette' ? (
              <>
                <h3>{card.title}</h3>
                <div className="palette">
                  {card.options!.map((o) => (
                    <div key={o.code}>
                      {card.code === 'HP' ? (
                        <svg viewBox="0 0 100 100" style={{ color: o.color }}>
                          <g className="skin">
                            <Glyph name="hand" />
                          </g>
                        </svg>
                      ) : (
                        <i style={{ background: o.color }} />
                      )}
                      <b>{o.code}</b>
                      <small>{o.label}</small>
                    </div>
                  ))}
                </div>
              </>
            ) : writing ? (
              <div className="writing">
                <h3>{card.title}</h3>
                <p>{card.note}</p>
                <div className="draw-space">
                  <Mark name={card.art === 'crew' ? 'pencil' : card.art} />
                </div>
                {card.family === 'crew' && (
                  <small>
                    Prénom __________________
                    <br />
                    C’est mon/ma ______________
                  </small>
                )}
              </div>
            ) : (
              <>
                <CardArt card={card} />
                <h3>{card.title}</h3>
                {card.family === 'scene' ? (
                  <div className="answers">
                    {card.options!.map((o) => (
                      <div key={o.code}>
                        <Mark name={o.icon!} size={17} />
                        <span>
                          <b>{o.code}</b> {o.label}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  card.note && <p>{card.note}</p>
                )}
              </>
            )}
            {card.family !== 'scene' && (
              <div className="card-tail" aria-hidden="true">
                <i />✧<i />
              </div>
            )}
          </>
        )}
      </div>
    </article>
  )
}
function Hero() {
  return (
    <header className="hero">
      <Island />
      <div className="hero-copy">
        <div className="hero-kicker">
          <span /> Jeu de cartes coopératif
        </div>
        <h1>Cap sur l’île</h1>
        <p>
          Pilou cherche un héros pour rallumer le phare.
          <br className="wide" /> Et si c’était toi ?
        </p>
        <Link className="sun-button" to="/regles">
          <Icon name="book" />
          Lire la règle du jeu
          <Icon name="arrow" size={16} />
        </Link>
      </div>
    </header>
  )
}
function PrintDeck({ deck, duplex }: { deck: Card[]; duplex: boolean }) {
  return (
    <div className="print-deck">
      {sheets(deck).flatMap(({ front, back }, i) =>
        (duplex ? [front, back] : [front]).map((side, j) => (
          <div className="sheet" key={i + '-' + j}>
            <div className="sheet-grid">
              {side.map((c, k) => (
                <div className={c ? 'slot cut' : 'slot'} key={k}>
                  {c && <Face card={c} back={j === 1} />}
                </div>
              ))}
            </div>
          </div>
        )),
      )}
    </div>
  )
}
export function CardsPage() {
  const [family, setFamily] = useState('all'),
    [back, setBack] = useState(false),
    [duplex, setDuplex] = useState(true),
    [selected, select] = useState<Card | null>(null),
    [flipped, flip] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (selected) dialog.current?.showModal()
  }, [selected])
  const deck =
    family === 'all' ? gallery : cards.filter((c) => c.family === family)
  return (
    <>
      <div className="screen-only">
        <Hero />
        <section className="collection">
          <div className="collection-title">
            <div>
              <div className="eyebrow">
                <span /> Format poker · 63 × 88 mm
              </div>
              <h2>Les cartes du jeu</h2>
            </div>
            <div className="print-control">
              <select
                aria-label="Mode d’impression"
                value={duplex ? 'both' : 'front'}
                onChange={(e) => setDuplex(e.target.value === 'both')}
              >
                <option value="both">Recto-verso</option>
                <option value="front">Recto seul</option>
              </select>
              <button className="print-button" onClick={() => window.print()}>
                <Icon name="print" />
                Imprimer
              </button>
            </div>
          </div>
          <div className="toolbar">
            <div className="family-select">
              <Icon name="filter" />
              <select
                aria-label="Filtrer par famille"
                value={family}
                onChange={(e) => setFamily(e.target.value)}
              >
                <option value="all">Toutes les familles</option>
                {families.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
              <Icon name="down" size={14} />
            </div>
            <span className="count">
              {deck.length} carte{deck.length !== 1 ? 's' : ''}
            </span>
            <div className="side-switch" aria-label="Face visible">
              {['Rectos', 'Versos'].map((l, i) => (
                <button
                  key={l}
                  aria-pressed={back === !!i}
                  onClick={() => setBack(!!i)}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div className="gallery">
            {deck.map((c) => (
              <button
                key={c.code}
                className="preview"
                aria-label={'Agrandir ' + c.code + ' · ' + c.title}
                onClick={() => {
                  flip(back)
                  select(c)
                }}
              >
                <Face card={c} back={back} />
              </button>
            ))}
          </div>
        </section>
        <dialog
          ref={dialog}
          onClose={() => select(null)}
          onClick={(e) => {
            if (e.target === dialog.current) dialog.current.close()
          }}
          aria-label="Aperçu de la carte"
        >
          {selected && (
            <>
              <button
                className="close"
                aria-label="Fermer"
                onClick={() => dialog.current?.close()}
              >
                <Icon name="close" />
              </button>
              <Face card={selected} back={flipped} />
              <button className="turn-card" onClick={() => flip(!flipped)}>
                <Icon name="flip" />
                Voir le {flipped ? 'recto' : 'verso'}
              </button>
            </>
          )}
        </dialog>
      </div>
      <PrintDeck deck={deck} duplex={duplex} />
    </>
  )
}
