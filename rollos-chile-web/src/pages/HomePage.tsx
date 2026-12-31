import { Link } from 'react-router-dom';
import { CATEGORIES, buildWhatsAppUrl, type Product } from '../data/mockData';
import { HeroCarousel } from '../components/HeroCarousel';
import { ProductCard } from '../components/ProductCard';

export function HomePage({ products }: { products: Product[] }) {
  const featuredProducts = products.filter((p) => p.featured).slice(0, 3);
  const categoryItems = CATEGORIES.filter((c) => c.slug !== 'all');

  const wsUrl = buildWhatsAppUrl(
    'Hola agente de ventas, quiero cotizar rollos térmicos o etiquetas para mi empresa.'
  );

  return (
    <section className="rc-page">
      <div className="rc-hero">
        <div className="rc-glass-panel rc-hero__copy rc-reveal">
          <span className="rc-eyebrow">Insumos POS y Logística B2B · Chile</span>
          <h1 className="rc-hero__title">
            Rollos térmicos y etiquetas con despacho rápido.
          </h1>
          <p className="rc-hero__subtitle">
            Abastecimiento directo por caja y rollo para comercio, e-commerce y bodegas.
            Todos los precios con <strong>IVA incluido</strong> y emisión de Factura Electrónica DTE.
          </p>

          <div className="rc-hero__actions">
            <Link to="/catalogo" className="rc-btn rc-btn--primary">
              Ver catálogo
            </Link>
            <a
              href={wsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rc-btn rc-btn--secondary"
            >
              Cotizar por WhatsApp
            </a>
            <Link to="/seguimiento" className="rc-hero__tertiary">
              Seguimiento →
            </Link>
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

        <HeroCarousel />
      </div>

      <div className="rc-section-head" id="categorias">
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
                <span className="rc-eyebrow">{count} {count === 1 ? 'SKU' : 'SKUs'}</span>
                <h3>{cat.label}</h3>
                <p>
                  Formato industrial y comercial con tramos por volumen e IVA incluido.
                </p>
              </div>
              <span className="rc-cat-card__link">Filtrar categoría →</span>
            </Link>
          );
        })}

        <Link to="/catalogo" className="rc-cat-card rc-cat-card--closing">
          <div>
            <span className="rc-eyebrow">{products.length} SKUs activos</span>
            <h3>Catálogo completo B2B</h3>
            <p>
              Revisa todos los formatos, medidas especiales y precios mayoristas con Factura DTE.
            </p>
          </div>
          <span className="rc-cat-card__link">Explorar catálogo →</span>
        </Link>
      </div>

      <div className="rc-section-head" id="productos-clave">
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
