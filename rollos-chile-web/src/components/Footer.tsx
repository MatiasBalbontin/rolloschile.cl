import { Link } from 'react-router-dom';
import { buildWhatsAppUrl } from '../data/mockData';

export function Footer() {
  const waUrl = buildWhatsAppUrl(
    'Hola agente de ventas, necesito cotizar rollos térmicos o etiquetas para mi negocio.'
  );

  return (
    <footer className="rc-footer">
      <div className="rc-container rc-footer__inner">
        <div className="rc-footer__brand">
          <Link to="/" aria-label="Rollos Chile — Inicio">
            <img
              src="/images/rc-logo.png"
              alt="Rollos Chile"
              className="rc-footer__logo"
            />
          </Link>
          <span>rolloschile.cl · Precios con IVA incluido · Factura DTE</span>
        </div>
        <nav className="rc-footer__links" aria-label="Enlaces de pie de página">
          <Link to="/catalogo">Catálogo</Link>
          <Link to="/seguimiento">Seguimiento</Link>
          <Link to="/contacto">Contacto</Link>
          <a href={waUrl} target="_blank" rel="noopener noreferrer">
            WhatsApp B2B
          </a>
        </nav>
      </div>
    </footer>
  );
}
