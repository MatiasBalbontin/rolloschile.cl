import { Link } from 'react-router-dom';
import { formatCLP, type Product } from '../data/mockData';
import { StockBadge } from './StockBadge';

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="rc-card">
      <Link to={`/producto/${product.sku}`} className="rc-card__media" aria-label={product.name}>
        <img src={product.image_url} alt={product.name} loading="lazy" />
      </Link>

      <div className="rc-card__body">
        <div className="rc-card__meta">
          <span className="rc-card__sku tabular-nums">{product.sku}</span>
          <StockBadge status={product.stock_status} />
        </div>

        <h3 className="rc-card__title">
          <Link to={`/producto/${product.sku}`} style={{ textDecoration: 'none' }}>
            {product.name}
          </Link>
        </h3>

        <p className="rc-card__sub">{product.unit_format}</p>

        <div className="rc-card__footer">
          <div>
            <span className="rc-card__price tabular-nums">{formatCLP(product.unit_price)}</span>
            <span className="rc-card__iva">IVA incluido</span>
          </div>

          <Link to={`/producto/${product.sku}`} className="rc-btn rc-btn--secondary" style={{ minHeight: '38px', padding: '0 14px', fontSize: '0.84rem' }}>
            Ver ficha
          </Link>
        </div>
      </div>
    </article>
  );
}
