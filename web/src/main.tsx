import { createRoot } from 'react-dom/client'
import {
  BrowserRouter,
  Link,
  NavLink,
  Outlet,
  Route,
  Routes,
  useLocation,
} from 'react-router'
import '@fontsource/nunito/latin-400.css'
import '@fontsource/nunito/latin-700.css'
import '@fontsource/nunito/latin-800.css'
import '@fontsource/fraunces/latin-700.css'
import './style.css'
import { CardsPage, CompassLogo, Icon } from './Cards'
import { Presentation } from './Presentation'
import { Rules } from './Rules'
import { Logbook } from './Logbook'
import { DigitalForm } from './DigitalForm'

function Header() {
  const formOpen = useLocation().pathname.replace(/\/$/, '') === '/formulaire'
  return (
    <header className="topbar screen-only">
      <div className="navwrap">
        <Link className="brand" to="/">
          <CompassLogo />
          <span>Cap sur l’île</span>
        </Link>
        <nav aria-label="Navigation principale">
          <Link
            to="/"
            className={!formOpen ? 'active' : ''}
            aria-current={!formOpen ? 'page' : undefined}
          >
            <Icon name="stack" size={17} />
            Le jeu
          </Link>
          <NavLink to="/formulaire">
            <Icon name="notebook" size={17} />
            Formulaire
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
function Game() {
  return (
    <>
      <nav className="game-menu screen-only" aria-label="Dans le jeu">
        {[
          ['/', 'Découvrir'],
          ['/cartes', 'Les cartes'],
          ['/regles', 'Règle du jeu'],
          ['/carnet', 'Carnet papier'],
        ].map(([to, label]) => (
          <NavLink key={to} to={to} end>
            {label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </>
  )
}
function App() {
  return (
    <BrowserRouter>
      <Header />
      <main className="wrap">
        <Routes>
          <Route element={<Game />}>
            <Route index element={<Presentation />} />
            <Route path="/cartes" element={<CardsPage />} />
            <Route path="/regles" element={<Rules />} />
            <Route path="/carnet" element={<Logbook />} />
          </Route>
          <Route path="/formulaire" element={<DigitalForm />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
