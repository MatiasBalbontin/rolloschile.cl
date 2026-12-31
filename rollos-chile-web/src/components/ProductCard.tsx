import { useState } from 'react';
import { Link } from 'react-router-dom';
import { buildWhatsAppUrl, formatCLP, type Product } from '../data/mockData';
import { StockBadge } from './StockBadge';

export function ProductCard({ product }: { product: Product }) {
  const [qty, setQty] = useState(1);

  const activeTier =
    [...product.bulk_tiers]
      .sort((a, b) => b.minQty - a.minQty)
      .find((tier) => qty >= tier.minQty) ?? null;
  const effectivePrice = activeTier ? activeTier.price : product.unit_price;

  const quoteUrl = buildWhatsAppUrl(
    `Hola agente de ventas, quiero cotizar ${qty} ${qty === 1 ? 'unidad/caja' : 'unidades/cajas'} de ${product.name} (SKU: ${product.sku}) a ${formatCLP(effectivePrice)} c/u (IVA incluido). Solicito Factura DTE.`
  );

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
          <Link to={`/producto/${product.sku}`} className="rc-card__title-link">
            {product.name}
          </Link>
        </h3>

        <p className="rc-card__sub">{product.unit_format}</p>

        <div className="rc-card__footer">
          <div className="rc-card__pricing">
            <div>
              <span className="rc-card__price tabular-nums">{formatCLP(effectivePrice)}</span>
              <span className="rc-card__iva">IVA incluido · Factura DTE</span>
            </div>

            <div className="rc-qty" role="group" aria-label={`Cantidad para ${product.name}`}>
              <button
                type="button"
                className="rc-qty__btn"
                onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                aria-label={`Disminuir cantidad de ${product.name}`}
                disabled={qty <= 1}
              >
                −
              </button>
              <span className="rc-qty__val tabular-nums" aria-live="polite">
                {qty}
              </span>
              <button
                type="button"
                className="rc-qty__btn"
                onClick={() => setQty((prev) => prev + 1)}
                aria-label={`Aumentar cantidad de ${product.name}`}
              >
                +
              </button>
            </div>
          </div>

          <div className="rc-card__actions">
            <Link to={`/producto/${product.sku}`} className="rc-btn rc-btn--secondary rc-card__btn">
              Ver ficha
            </Link>
            <a
              href={quoteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rc-btn rc-btn--primary rc-card__btn"
              aria-label={`Cotizar ${qty} de ${product.name} por WhatsApp`}
            >
              Cotizar
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
