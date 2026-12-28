import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CATEGORIES, type CategorySlug, type Product } from '../data/mockData';
import { ProductCard } from '../components/ProductCard';

export function CatalogPage({ products }: { products: Product[] }) {
  const { categoria } = useParams<{ categoria?: string }>();
  const navigate = useNavigate();

  const initialCategory: CategorySlug =
    CATEGORIES.some((c) => c.slug === categoria) ? (categoria as CategorySlug) : 'all';

  const [selectedCategory, setSelectedCategory] = useState<CategorySlug>(initialCategory);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const nextCat =
      CATEGORIES.some((c) => c.slug === categoria) ? (categoria as CategorySlug) : 'all';
    setSelectedCategory(nextCat);
  }, [categoria]);

  const handleSelectCategory = (slug: CategorySlug) => {
    setSelectedCategory(slug);
    if (slug === 'all') {
      navigate('/catalogo');
    } else {
      navigate(`/catalogo/${slug}`);
    }
  };

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat = selectedCategory === 'all' || p.categorySlug === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.dimensions.toLowerCase().includes(q) ||
        p.unit_format.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, selectedCategory, query]);

  return (
    <section className="rc-page">
      <span className="rc-eyebrow">Catálogo B2B · IVA incluido</span>
      <h1 className="rc-page__title">Catálogo de Rollos, Etiquetas e Insumos</h1>
      <p className="rc-page__lead">
        Busca por nombre, SKU (ej. <strong>RC-RT-8080</strong>) o medida (ej. <strong>100x150</strong>).
        Todos los valores publicados incluyen IVA y permiten solicitar Factura Electrónica DTE.
      </p>

      <div className="rc-glass-panel rc-toolbar">
        <div className="rc-toolbar__row">
          <div style={{ flex: '1 1 300px' }}>
            <label htmlFor="rc-catalog-search" className="rc-eyebrow" style={{ marginBottom: '6px' }}>
              Buscador de catálogo
            </label>
            <input
              id="rc-catalog-search"
              type="search"
              className="rc-input"
              placeholder="Buscar por nombre, SKU o medida (ej: 80x80, 100x150, ribbon)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          {query && (
            <button
              type="button"
              className="rc-btn rc-btn--ghost"
              onClick={() => setQuery('')}
              style={{ alignSelf: 'flex-end' }}
            >
              Limpiar búsqueda
            </button>
          )}
        </div>

        <div className="rc-filter-pills" role="tablist" aria-label="Filtrar por categoría">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat.slug}
              className={`rc-pill${selectedCategory === cat.slug ? ' is-active' : ''}`}
              onClick={() => handleSelectCategory(cat.slug)}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="rc-glass-panel" style={{ padding: '32px', textAlign: 'center' }}>
          <p style={{ margin: '0 0 16px', color: 'var(--rc-text-secondary)' }}>
            No encontramos productos para <strong>"{query}"</strong> en esta categoría.
          </p>
          <button
            type="button"
            className="rc-btn rc-btn--secondary"
            onClick={() => {
              setQuery('');
              handleSelectCategory('all');
            }}
          >
            Mostrar todo el catálogo
          </button>
        </div>
      ) : (
        <div className="rc-grid">
          {filteredProducts.map((product) => (
            <ProductCard key={product.sku} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
