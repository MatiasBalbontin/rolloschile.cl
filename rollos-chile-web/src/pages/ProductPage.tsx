import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { buildWhatsAppUrl, formatCLP, type Product } from '../data/mockData';
import { StockBadge } from '../components/StockBadge';

export function ProductPage({ products }: { products: Product[] }) {
  const { sku } = useParams<{ sku: string }>();
  const normalizedParam = (sku || '').trim().toLowerCase();

  const product = products.find(
    (p) => p.sku.toLowerCase() === normalizedParam || p.slug.toLowerCase() === normalizedParam
  );

  const [qty, setQty] = useState(1);
  const [commune, setCommune] = useState('');

  if (!product) {
    return (
      <section className="rc-page">
        <div className="rc-glass-panel" style={{ padding: '36px', textAlign: 'center' }}>
          <span className="rc-eyebrow">SKU no encontrado</span>
          <h1 className="rc-page__title">Producto no disponible</h1>
          <p className="rc-page__lead" style={{ marginInline: 'auto' }}>
            Revisa nuestro catálogo completo de rollos térmicos, etiquetas y cintas.
          </p>
          <Link to="/catalogo" className="rc-btn rc-btn--primary">
            Volver al catálogo
          </Link>
        </div>
      </section>
    );
  }

  const activeTier =
    [...product.bulk_tiers]
      .sort((a, b) => b.minQty - a.minQty)
      .find((t) => qty >= t.minQty) || product.bulk_tiers[0];

  const unitPrice = activeTier ? activeTier.price : product.unit_price;
  const subtotalEstimate = unitPrice * qty;
  const totalWeightKg = Number((product.weight_kg * qty).toFixed(2));

  const communeLine = commune.trim()
    ? `Comuna de despacho: ${commune.trim()}.`
    : 'Comuna de despacho: [indicar comuna aquí].';

  const waMessage = [
    `Hola agente de ventas, quiero solicitar un pedido:`,
    `• SKU: ${product.sku}`,
    `• Producto: ${product.name}`,
    `• Cantidad: ${qty}`,
    `• Subtotal estimado: ${formatCLP(subtotalEstimate)} (IVA incluido)`,
    `• ${communeLine}`,
  ].join('\n');

  const isOutOfStock = product.stock_status === 'AGOTADO';

  return (
    <section className="rc-page">
      <div style={{ marginBottom: '18px' }}>
        <Link to="/catalogo" className="rc-btn rc-btn--ghost" style={{ minHeight: '38px', padding: '0 14px' }}>
          ← Volver al catálogo
        </Link>
      </div>

      <div className="rc-2col">
        <div>
          <div className="rc-prod-gallery" style={{ marginBottom: '18px' }}>
            <img src={product.image_url} alt={product.name} />
          </div>

          <div className="rc-glass-panel" style={{ padding: '20px' }}>
            <span className="rc-eyebrow">Especificaciones técnicas</span>
            <table className="rc-spec-table" style={{ marginTop: '12px', marginBottom: 0 }}>
              <tbody>
                <tr>
                  <th>SKU</th>
                  <td className="tabular-nums">{product.sku}</td>
                </tr>
                <tr>
                  <th>Categoría</th>
                  <td>{product.category}</td>
                </tr>
                <tr>
                  <th>Medidas</th>
                  <td>{product.dimensions}</td>
                </tr>
                <tr>
                  <th>Formato / Pack</th>
                  <td>{product.unit_format}</td>
                </tr>
                <tr>
                  <th>Núcleo / Cono</th>
                  <td>{product.core_size}</td>
                </tr>
                <tr>
                  <th>Peso aprox.</th>
                  <td className="tabular-nums">{product.weight_kg} kg por unidad/caja</td>
                </tr>
                <tr>
                  <th>Compatibilidad</th>
                  <td>{product.compatibility}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="rc-glass-panel" style={{ padding: 'clamp(20px, 3vw, 30px)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <span className="rc-eyebrow">{product.category} · SKU {product.sku}</span>
            <StockBadge status={product.stock_status} />
          </div>

          <h1 className="rc-page__title" style={{ fontSize: 'clamp(1.5rem, 2.6vw, 2rem)' }}>
            {product.name}
          </h1>

          <p style={{ margin: '0 0 16px', color: 'var(--rc-text-secondary)', fontSize: '0.94rem' }}>
            {product.description}
          </p>

          <div style={{ marginBottom: '18px' }}>
            <span className="tabular-nums" style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--rc-text)' }}>
              {formatCLP(unitPrice)}
            </span>
            <span style={{ display: 'block', fontSize: '0.82rem', color: 'var(--rc-text-muted)' }}>
              IVA incluido · Factura Electrónica DTE o Boleta
            </span>
          </div>

          {product.bulk_tiers.length > 0 && (
            <table className="rc-tier-table">
              <thead>
                <tr>
                  <th>Tramo por volumen</th>
                  <th>Precio unitario (IVA incl.)</th>
                </tr>
              </thead>
              <tbody>
                {product.bulk_tiers.map((tier) => (
                  <tr key={tier.label}>
                    <td>{tier.label}</td>
                    <td className="tabular-nums" style={{ fontWeight: 600 }}>
                      {formatCLP(tier.price)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: '12px', marginBottom: '16px' }}>
            <div>
              <label
                htmlFor="rc-qty-input"
                style={{ display: 'block', marginBottom: '6px', fontSize: '0.82rem', fontWeight: 600, color: 'var(--rc-text-secondary)' }}
              >
                Cantidad
              </label>
              <input
                id="rc-qty-input"
                type="number"
                min={1}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                className="rc-input tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="rc-commune-input"
                style={{ display: 'block', marginBottom: '6px', fontSize: '0.82rem', fontWeight: 600, color: 'var(--rc-text-secondary)' }}
              >
                Comuna de despacho (opcional)
              </label>
              <input
                id="rc-commune-input"
                type="text"
                placeholder="Ej: Providencia, Concepción..."
                value={commune}
                onChange={(e) => setCommune(e.target.value)}
                className="rc-input"
              />
            </div>
          </div>

          <div
            style={{
              padding: '12px 14px',
              borderRadius: '10px',
              background: 'var(--rc-surface)',
              border: '1px solid var(--rc-border)',
              marginBottom: '16px',
              fontSize: '0.9rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span style={{ color: 'var(--rc-text-secondary)' }}>Subtotal estimado (IVA incluido)</span>
              <strong className="tabular-nums">{formatCLP(subtotalEstimate)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--rc-text-muted)' }}>
              <span>Peso total referencial para courier</span>
              <span className="tabular-nums">{totalWeightKg} kg</span>
            </div>
          </div>

          <a
            href={buildWhatsAppUrl(waMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="rc-btn rc-btn--primary"
            style={{ width: '100%', pointerEvents: isOutOfStock ? 'none' : 'auto', opacity: isOutOfStock ? 0.5 : 1 }}
          >
            {isOutOfStock ? 'Producto temporalmente agotado' : 'Pedir por WhatsApp'}
          </a>
        </div>
      </div>
    </section>
  );
}
