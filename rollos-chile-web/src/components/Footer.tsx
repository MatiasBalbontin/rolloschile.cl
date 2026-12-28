import { Link } from 'react-router-dom';
import { buildWhatsAppUrl } from '../data/mockData';

export function Footer() {
  const waUrl = buildWhatsAppUrl(
    'Hola Rollos Chile, necesito cotizar rollos térmicos o etiquetas para mi negocio.'
  );

  return (
    <footer className="rc-footer">
      <div className="rc-container rc-footer__inner">
        <div>
          <strong>Rollos Chile</strong> · rolloschile.cl · Precios con IVA incluido · Factura DTE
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
