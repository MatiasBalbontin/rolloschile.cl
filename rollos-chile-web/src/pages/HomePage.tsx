import { Link } from 'react-router-dom';
import { CATEGORIES, buildWhatsAppUrl, type Product } from '../data/mockData';
import { ProductCard } from '../components/ProductCard';

export function HomePage({ products }: { products: Product[] }) {
  const featuredProducts = products.filter((p) => p.featured).slice(0, 3);
  const categoryItems = CATEGORIES.filter((c) => c.slug !== 'all');

  const wsUrl = buildWhatsAppUrl(
    'Hola Rollos Chile, quiero cotizar rollos térmicos o etiquetas para mi empresa.'
  );

  return (
    <section className="rc-page">
      <div className="rc-hero">
        <div className="rc-glass-panel rc-hero__copy rc-reveal">
          <span className="rc-eyebrow">Insumos POS y Logística B2B · Chile</span>
          <h1 className="rc-hero__title">
            Rollos térmicos y etiquetas con stock verificado y despacho rápido.
          </h1>
          <p className="rc-hero__subtitle">
            Abastecimiento directo por caja y rollo para comercio, e-commerce y bodegas.
            Todos los precios con <strong>IVA incluido</strong> y emisión de Factura Electrónica DTE.
          </p>

          <div className="rc-hero__actions">
            <Link to="/catalogo" className="rc-btn rc-btn--primary">
              Ver catálogo completo
            </Link>
            <Link to="/seguimiento" className="rc-btn rc-btn--secondary">
              Seguimiento de pedido
            </Link>
            <a
              href={wsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rc-btn rc-btn--ghost"
            >
              Cotizar por WhatsApp
            </a>
          </div>

          <div className="rc-hero__metrics rc-reveal rc-reveal--delay-1">
            <div>
              <span className="rc-metric__val tabular-nums">24h</span>
              <span className="rc-metric__label">Despacho Santiago RM</span>
            </div>
            <div>
              <span className="rc-metric__val tabular-nums">100%</span>
              <span className="rc-metric__label">IVA incluido + Factura DTE</span>
            </div>
            <div>
              <span className="rc-metric__val tabular-nums">72h</span>
              <span className="rc-metric__label">Control continuo de stock</span>
            </div>
          </div>
        </div>

        <div className="rc-hero__media rc-reveal rc-reveal--delay-2">
          <img
            src="/images/rc-hero.jpg"
            alt="Rollos térmicos y etiquetas industriales Rollos Chile"
          />
          <div className="rc-hero__caption">
            <span>
              <strong>Cobertura nacional:</strong> Bluexpress, Starken y Chilexpress
            </span>
            <Link to="/catalogo" style={{ color: 'var(--rc-accent)', fontWeight: 600, textDecoration: 'none', whiteSpace: 'nowrap' }}>
              Explorar →
            </Link>
          </div>
        </div>
      </div>

      <div className="rc-section-head">
        <div>
          <span className="rc-eyebrow">Líneas de producto</span>
          <h2>Categorías principales</h2>
        </div>
        <Link to="/catalogo" className="rc-btn rc-btn--ghost">
          Ver todo el catálogo
        </Link>
      </div>

      <div className="rc-cat-grid">
        {categoryItems.map((cat) => {
          const count = products.filter((p) => p.categorySlug === cat.slug).length;
          return (
            <Link
              key={cat.slug}
              to={`/catalogo/${cat.slug}`}
              className="rc-cat-card"
            >
              <div>
                <span className="rc-eyebrow">{count} SKU{count === 1 ? '' : 's'}</span>
                <h3>{cat.label}</h3>
                <p>
                  Formato industrial y comercial con tramos por volumen e IVA incluido.
                </p>
              </div>
              <span className="rc-cat-card__link">Filtrar categoría →</span>
            </Link>
          );
        })}
      </div>

      <div className="rc-section-head">
        <div>
          <span className="rc-eyebrow">Alta rotación</span>
          <h2>Productos clave</h2>
        </div>
        <Link to="/catalogo" className="rc-btn rc-btn--secondary">
          Ir al catálogo
        </Link>
      </div>

      <div className="rc-grid">
        {featuredProducts.map((product) => (
          <ProductCard key={product.sku} product={product} />
        ))}
      </div>
    </section>
  );
}
