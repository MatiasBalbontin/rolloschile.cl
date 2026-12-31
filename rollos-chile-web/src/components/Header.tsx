import { Link, NavLink } from 'react-router-dom';
import { buildWhatsAppUrl } from '../data/mockData';

export function Header() {
  const waUrl = buildWhatsAppUrl(
    'Hola agente de ventas, necesito cotizar rollos térmicos o etiquetas para mi negocio.'
  );

  return (
    <header className="rc-header-wrap">
      <div className="rc-header-pill">
        <Link to="/" className="rc-brand" aria-label="Rollos Chile — Inicio">
          <img
            src="/images/rc-logo.png"
            alt="Rollos Chile"
            className="rc-brand__logo"
          />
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
          <NavLink
            to="/seguimiento"
            className={({ isActive }) => `rc-nav-link${isActive ? ' is-active' : ''}`}
          >
            Seguimiento
          </NavLink>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rc-nav-cta"
          >
            WhatsApp B2B
          </a>
        </nav>
      </div>
    </header>
  );
}
