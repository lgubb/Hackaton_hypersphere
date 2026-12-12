import { useState } from 'react'
import { Link } from 'react-router'
import { Face, Icon } from './Cards'
import { Mark } from './Art'
import { Island } from './Island'
import { cards } from './data'
import './presentation.css'

const slides = [
  {
    title: 'Cap sur l’île',
    text: 'Pilou cherche un héros pour rallumer le phare. Et si c’était toi ?',
  },
  {
    title: 'Invente ton héros',
    text: 'Comment s’appelle ton héros ? Choisis son apparence, ses compagnons et deux choses qu’il aime. Ton parent note tes choix dans le carnet.',
    card: 'O6',
  },
  {
    title: 'À toi de choisir',
    text: 'Ton parent lit une carte et note en secret la réponse qu’il pense que tu vas choisir. À ton tour de répondre ! Tu peux aussi proposer ton idée ou passer.',
    card: 'S07',
  },
  {
    title: 'Rallumez le phare',
    text: 'Révélez le pari. Si ton parent a deviné ta réponse, vous gagnez un coquillage ensemble. Après les douze cartes, six coquillages suffisent pour rallumer le phare.',
  },
  {
    title: 'Place à ton histoire',
    text: 'Choisis trois mots qui ressemblent à ton héros. Ton parent recopie ensuite le carnet dans le formulaire pour recevoir ta première lettre.',
    card: 'C7',
  },
]

export function Presentation() {
  const [index, setIndex] = useState(0)
  const slide = slides[index]
  const card = slide.card && cards.find((c) => c.code === slide.card)
  const last = index === slides.length - 1
  return (
    <section
      className="story-tour"
      aria-label="Présentation du jeu"
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault()
          setIndex((i) =>
            Math.max(
              0,
              Math.min(
                slides.length - 1,
                i + (e.key === 'ArrowRight' ? 1 : -1),
              ),
            ),
          )
        }
      }}
      tabIndex={0}
    >
      <div
        className={'tour-scene ' + (index === 0 ? 'tour-cover' : 'tour-inside')}
        aria-live="polite"
        aria-atomic="true"
      >
        <div className="tour-copy">
          {index === 0 && (
            <p className="tour-audience">Un jeu pour un enfant et son parent</p>
          )}
          <h1>{slide.title}</h1>
          <p>{slide.text}</p>
        </div>
        {index === 0 ? (
          <Island />
        ) : card ? (
          <div className="tour-art">
            <div className="tour-card">
              <Face card={card} />
            </div>
          </div>
        ) : (
          <div className="tour-art">
            <div className="tour-shells" aria-hidden="true">
              {Array.from({ length: 6 }, (_, i) => (
                <Mark key={i} name="shell" size={76} />
              ))}
            </div>
          </div>
        )}
      </div>
      <footer className="tour-controls">
        <span className="tour-position">
          {index + 1} sur {slides.length}
        </span>
        {index > 0 && (
          <button className="tour-prev" onClick={() => setIndex(index - 1)}>
            Précédent
          </button>
        )}
        {last ? (
          <Link className="print-button" to="/cartes">
            Voir les cartes <Icon name="arrow" />
          </Link>
        ) : (
          <button className="print-button" onClick={() => setIndex(index + 1)}>
            {index === 0 ? 'Découvrir le jeu' : 'Suivant'} <Icon name="arrow" />
          </button>
        )}
      </footer>
    </section>
  )
}
