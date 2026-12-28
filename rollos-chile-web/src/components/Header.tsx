import { Link, NavLink } from 'react-router-dom';

export function Header() {
  return (
    <header className="rc-header-wrap">
      <div className="rc-header-pill">
        <Link to="/" className="rc-brand">
          <img src="/rc-favicon.svg" alt="Rollos Chile" />
          <span>Rollos Chile</span>
        </Link>

        <nav className="rc-nav" aria-label="Navegación principal">
          <NavLink
            to="/catalogo"
            className={({ isActive }) => `rc-nav-link${isActive ? ' is-active' : ''}`}
          >
            Catálogo
          </NavLink>
          <NavLink
            to="/contacto"
            className={({ isActive }) => `rc-nav-link${isActive ? ' is-active' : ''}`}
          >
            Contacto
          </NavLink>
          <NavLink to="/seguimiento" className="rc-nav-cta">
            Seguimiento
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
