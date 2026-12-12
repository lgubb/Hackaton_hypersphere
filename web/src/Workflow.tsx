import { useState } from 'react'
import { Mark, Glyph } from './Art'
import { Icon } from './Cards'
import { Pilou } from './Island'
import scenario from '../../skills/scenario/SKILL.md?raw'
import redaction from '../../skills/redaction/SKILL.md?raw'
import niveau from '../../skills/niveau/SKILL.md?raw'
import illustration from '../../skills/illustration/SKILL.md?raw'
import relecture from '../../skills/relecture/SKILL.md?raw'
import examplePdf from '../../output/pdf/lettre-nina.pdf?url'
import preview from './assets/lettre-nina-apercu.jpg'
import { WorkflowCosts } from './WorkflowCosts'
import './workflow.css'

const agents = [
  {
    id: 'auteur',
    title: 'L’auteur',
    model: 'Claude Haiku 5.5',
    tool: 'pencil',
    work: 'Écrit les passages du parent et de l’enfant, imagine deux choix et décrit la scène à dessiner.',
    skills: [
      ['Scénario', scenario],
      ['Rédaction', redaction],
      ['Niveau de lecture', niveau],
    ],
  },
  {
    id: 'dessinateur',
    title: 'Le dessinateur',
    model: 'Gemini 3.1 Flash Image',
    tool: 'brush',
    work: 'Crée le premier portrait pendant l’écriture. Puis il illustre chaque scène avec ce portrait en référence.',
    skills: [['Illustration', illustration]],
  },
  {
    id: 'relecteur',
    title: 'Le relecteur',
    model: 'Gemini 3.6 Flash',
    tool: 'lens',
    work: 'Compare le texte, le dessin et la mémoire. Il note le chapitre et précise ce qui doit être corrigé.',
    skills: [['Relecture', relecture]],
  },
] as const

function AgentPortrait({ agent }: { agent: (typeof agents)[number] }) {
  return (
    <svg className="wf-portrait" viewBox="0 0 270 126" aria-hidden="true">
      <g fill="none" stroke="currentColor" opacity=".23">
        <circle cx="135" cy="72" r="52" strokeDasharray="2 5" />
        <path d="M12 102h45m157 0h44M24 96h18m189 0h16" />
      </g>
      <ellipse cx="136" cy="112" rx="66" ry="5" fill="#584c3b" opacity=".12" />
      <Pilou x={129} y={45} s={0.75} />
      <g stroke="#324443" strokeWidth="1.8" strokeLinejoin="round">
        {agent.id === 'auteur' && (
          <g fill="#649b98">
            <path d="M107 35q2-18 17-17 15-2 23 14l-2 4z" />
            <path d="M106 34q21-8 43-2l6 4q-24-2-45 3z" />
          </g>
        )}
        {agent.id === 'dessinateur' && (
          <g fill="#cc7259">
            <path d="M106 33q-8-7 5-15 17-11 38 0 8 6-4 14z" />
            <path d="m125 16 1-7 4 1 1 6m-22 15 36-4 1 5-37 5z" />
          </g>
        )}
        {agent.id === 'relecteur' && (
          <g fill="none" strokeWidth="2">
            <circle cx="118" cy="49" r="6.8" />
            <circle cx="139" cy="48" r="6.8" />
            <path d="m125 49 7-1m14 0 6-3m-41 4-5-2" />
          </g>
        )}
      </g>
      <g transform="translate(155 55) scale(.61)">
        <Glyph name={agent.tool} />
      </g>
    </svg>
  )
}

function AgentCard({ agent }: { agent: (typeof agents)[number] }) {
  const [open, setOpen] = useState<string>()
  const skill = agent.skills.find(([name]) => name === open)
  return (
    <article className={'wf-agent wf-' + agent.id}>
      <AgentPortrait agent={agent} />
      <div className="wf-agent-body">
        <h3>{agent.title}</h3>
        <span className="wf-model">{agent.model}</span>
        <p>{agent.work}</p>
        <div className="wf-skills" aria-label={'Skills de ' + agent.title}>
          {agent.skills.map(([name]) => (
            <button
              type="button"
              key={name}
              aria-expanded={open === name}
              aria-controls={'skill-' + agent.id}
              onClick={() => setOpen(open === name ? undefined : name)}
            >
              <Icon name="notebook" size={13} />
              {name}
            </button>
          ))}
        </div>
        <div id={'skill-' + agent.id} hidden={!skill} className="wf-skill-text">
          {skill && (
            <>
              <strong>{skill[0]} · SKILL.md</strong>
              {skill[1]
                .trim()
                .split('\n')
                .slice(1)
                .filter(Boolean)
                .map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
            </>
          )}
        </div>
      </div>
    </article>
  )
}

const routes = [
  [
    'Chapitre prêt',
    'Relecteur → Chapitre final',
    'Dès 80/100 sans défaut bloquant, LangGraph retient la lettre. À la limite de trois versions, il garde la mieux notée.',
  ],
  [
    'Texte à corriger',
    'Relecteur → Auteur → Relecteur',
    'L’auteur reprend les passages signalés. Si la scène change, le dessinateur adapte aussi l’image avant la nouvelle relecture.',
  ],
  [
    'Image à corriger',
    'Relecteur → Dessinateur → Relecteur',
    'Le dessinateur reprend la scène avec le portrait original et les remarques. La même lettre accompagne le nouveau dessin.',
  ],
  [
    'Texte et image',
    'Relecteur → Auteur → Dessinateur → Relecteur',
    'L’auteur corrige la lettre, le dessinateur illustre la nouvelle scène, puis le relecteur évalue l’ensemble.',
  ],
] as const

export function Workflow() {
  const [route, setRoute] = useState(0)
  return (
    <div className="wf-page">
      <header className="wf-heading">
        <div>
          <h1>Le workflow d’un chapitre</h1>
          <p>De la fiche du héros à sa lettre illustrée.</p>
        </div>
        <div className="wf-shortcuts">
          <a href="#stack">Voir la stack ↓</a>
          <a href="#couts">Comparer les coûts ↓</a>
        </div>
      </header>
      <section aria-label="De la fiche aux agents">
        <div className="wf-start">
          <div>
            <Mark name="map" size={44} />
            <div>
              <h2>La fiche du héros</h2>
              <p>
                Profil, univers et niveau de lecture. Dès la deuxième lettre, le
                choix de l’enfant et son avis s’y ajoutent.
              </p>
            </div>
          </div>
          <span className="wf-direction" aria-hidden="true">
            →
          </span>
          <div>
            <Mark name="compass" size={44} />
            <div>
              <h2>LangGraph JS</h2>
              <p>
                Le serveur prépare le contexte et orchestre les appels aux
                modèles via OpenRouter.
              </p>
            </div>
          </div>
        </div>
        <div className="wf-down" aria-hidden="true">
          ↓
        </div>
        <div className="wf-agents">
          {agents.map((a) => (
            <AgentCard key={a.id} agent={a} />
          ))}
        </div>
      </section>
      <section className="wf-routing">
        <h2>Après la relecture</h2>
        <div
          className="wf-options"
          role="group"
          aria-label="Explorer les décisions du workflow"
        >
          {routes.map(([label], i) => (
            <button
              type="button"
              key={label}
              aria-pressed={i === route}
              onClick={() => setRoute(i)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="wf-route" aria-live="polite">
          <strong>{routes[route][1]}</strong>
          <p>{routes[route][2]}</p>
        </div>
      </section>
      <section className="wf-result">
        <img
          src={preview}
          alt="Lettre imprimable de Nina avec son illustration et les passages à lire en famille."
          width="170"
          height="240"
        />
        <div>
          <h2>Un chapitre prêt à lire</h2>
          <p>
            La famille reçoit une seule lettre avec les voix, l’illustration et
            les choix pour la suite.
          </p>
          <a href={examplePdf}>
            Lire la lettre de Nina en PDF <span aria-hidden="true">↗</span>
          </a>
          <div className="wf-memory">
            <Mark name="book" size={31} />
            <p>
              <strong>Mémoire du prochain chapitre</strong>
              <br />
              L’auteur propose les faits qui changent. Le relecteur les vérifie
              et le serveur contrôle les citations. Seuls les changements
              approuvés de la version finale entrent en mémoire.
            </p>
          </div>
        </div>
      </section>
      <section className="wf-stack" id="stack">
        <h2>La stack</h2>
        <dl>
          <div>
            <dt>Interface</dt>
            <dd>React · TypeScript · Vite</dd>
          </div>
          <div>
            <dt>Orchestration</dt>
            <dd>Node.js · LangGraph JS</dd>
          </div>
          <div>
            <dt>Accès aux modèles</dt>
            <dd>OpenRouter · Claude · Gemini</dd>
          </div>
          <div>
            <dt>Données locales</dt>
            <dd>Histoires en JSON · Images sur disque</dd>
          </div>
        </dl>
      </section>
      <WorkflowCosts />
    </div>
  )
}
