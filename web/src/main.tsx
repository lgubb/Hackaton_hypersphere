import { createRoot } from 'react-dom/client'
import { BrowserRouter, NavLink, Route, Routes, Link } from 'react-router'
import '@fontsource/nunito/latin-400.css'
import '@fontsource/nunito/latin-700.css'
import '@fontsource/nunito/latin-800.css'
import '@fontsource/fraunces/latin-700.css'
import './style.css'
import { CardsPage, CompassLogo, Icon } from './Cards'

function App() {
  return (
    <BrowserRouter>
      <header className="topbar screen-only">
        <div className="navwrap">
          <Link className="brand" to="/">
            <CompassLogo />
            <span>Cap sur l’île</span>
          </Link>
          <nav aria-label="Navigation principale">
            {[
              ['/cartes', 'stack', 'Les cartes'],
            ].map(([to, icon, label]) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  isActive || (to === '/cartes' && location.pathname === '/')
                    ? 'active'
                    : ''
                }
              >
                <Icon name={icon} size={17} />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="wrap">
        <Routes>
          <Route path="/" element={<CardsPage />} />
          <Route path="/cartes" element={<CardsPage />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
