import type { ReactNode } from 'react'
import { FormLink, PrintAction } from './Paper'
import { Island } from './Island'
import { Mark } from './Art'
import { families } from './data'
function Step({
  n,
  title,
  time,
  children,
}: {
  n: string
  title: string
  time?: string
  children: ReactNode
}) {
  return (
    <section className="step">
      <div className="step-head">
        <span>{n}</span>
        <h2>{title}</h2>
        {time && <small>{time}</small>}
      </div>
      {children}
    </section>
  )
}
export function Rules() {
  return (
    <div className="paper-view rules">
      <article className="rule-page">
        <div className="paper-top">
          <span>Cap sur l’île · Règle du jeu</span>
          <PrintAction />
        </div>
        <div className="rule-banner">
          <Island />
          <div>
            <h1>Règle du jeu</h1>
            <p>Une aventure à deux, de 6 à 10 ans.</p>
          </div>
        </div>
        <p className="intro">
          Pilou a besoin d’un nouveau héros pour rallumer le phare. Ensemble,
          vous allez le créer.
        </p>
        <h2>Avant d’embarquer</h2>
        <p>
          Découpez les cartes et rassemblez-les par famille. Posez sur la table
          un crayon, le carnet de bord et une poignée de coquillages ou de
          jetons. Gardez les deux jokers à portée de main.
        </p>
        <div className="family-key">
          {families.map((f) => (
            <div key={f.id} style={{ borderColor: f.color }}>
              <Mark name={f.icon} />
              {f.label}
            </div>
          ))}
        </div>
        <Step n="1" title="Créer le héros" time="10 min">
          <ol>
            <li>
              <b>Nom et apparence.</b> L’enfant invente son nom de héros,
              choisit ses cheveux, leur couleur, sa couleur de peau, ses
              lunettes et son objet fétiche.
            </li>
            <li>
              <b>Équipage et trésors.</b> Il dessine jusqu’à quatre proches,
              animaux ou compagnons imaginaires. Il choisit deux Trésors qui lui
              plaisent.
            </li>
            <li>
              <b>Lecture, monde et pinceau.</b> Proposez les Panneaux dans
              l’ordre. Gardez le plus long que l’enfant lit seul et à son aise.
              Il peut aussi choisir que quelqu’un lui lise l’histoire. Il
              choisit ensuite un Monde et un Pinceau.
            </li>
          </ol>
          <p>
            Le parent reporte les codes dans le carnet. Pour chaque choix,
            l’enfant peut jouer « J’ai une autre idée ! » ou « Je passe ».
          </p>
        </Step>
        <aside className="tip">
          <Mark name="moon" />
          Vous pouvez jouer en deux soirs. Gardez le carnet et reprenez à la
          traversée.
        </aside>
      </article>
      <article className="rule-page">
        <div className="paper-top">
          <span>Cap sur l’île · La traversée</span>
          <Mark name="compass" />
        </div>
        <Step n="2" title="La traversée · Devine-moi" time="10 à 15 min">
          <p>
            Mélangez les douze cartes Situations. À chaque tour, piochez une
            carte et lisez à voix haute la scène et ses trois réponses.
          </p>
          <ol>
            <li>
              <b>Le parent parie en secret.</b> Il note A, B ou C dans la
              colonne « Pari » de la bonne ligne du carnet et cache sa réponse.
            </li>
            <li>
              <b>L’enfant choisit.</b> Notez A, B ou C dans la colonne « Enfant
              ». Avec un joker, notez X et son idée, ou 0 s’il passe.
            </li>
            <li>
              <b>On révèle le pari.</b> Si les lettres correspondent, ajoutez un
              coquillage. Sinon, prenez un moment pour en parler, par exemple «
              Ah bon, pourquoi ? », si l’enfant en a envie.
            </li>
          </ol>
          <aside className="tip">
            <Mark name="shell" />
            Avec six coquillages ou plus, le phare se rallume ! C’est un défi
            coopératif : on gagne ou on perd ensemble.
          </aside>
        </Step>
        <Step n="3" title="Le portrait">
          <p>
            L’enfant pose trois cartes Traits sur son héros. Le parent peut en
            proposer une. C’est toujours l’enfant qui a le dernier mot.
          </p>
        </Step>
        <h2>Et après ?</h2>
        <p>
          <span className="paper-followup">
            Le parent recopie le carnet dans le formulaire en ligne. La première
            lettre arrive ensuite par email.{' '}
          </span>
          Après chaque lecture, l’enfant montre sa carte Météo. Le parent
          recopie les trois suites proposées sur les cartes Boussole. L’enfant
          choisit sa suite ou propose son idée avec K0.
        </p>
        <FormLink />
        <aside className="parent-note">
          <h3>Pour les parents</h3>
          <p>
            Ce jeu n’est pas un test psychologique. Il s’inspire des grandes
            dimensions du tempérament et de la personnalité étudiées chez
            l’enfant (énergie, curiosité, persévérance, réaction à la
            frustration…), mais il ne mesure rien et ne pose aucun diagnostic.
            Il sert seulement à écrire des histoires dont votre enfant est le
            héros. Les réponses changent avec l’âge, l’humeur et le moment :
            c’est normal.
          </p>
        </aside>
      </article>
    </div>
  )
}
