import { useState } from 'react';
import {
  fetchPublicOrderTracking,
  isSupabaseConfigured,
} from '../lib/supabase';
import type { OrderStatus, PublicOrderTracking } from '../data/mockData';

const STEPS: { key: OrderStatus; label: string }[] = [
  { key: 'SOLICITADO', label: 'Solicitado' },
  { key: 'PAGADO', label: 'Pagado' },
  { key: 'EN_PREPARACION', label: 'En preparación' },
  { key: 'DESPACHADO', label: 'Despachado' },
  { key: 'ENTREGADO', label: 'Entregado' },
];

export function TrackingPage() {
  const [orderId, setOrderId] = useState('RC-00104');
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<PublicOrderTracking | null>(null);
  const [searched, setSearched] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId.trim()) return;
    setLoading(true);
    setErrorMsg(null);
    setCopied(false);

    const res = await fetchPublicOrderTracking(orderId);
    setOrder(res.order);
    setErrorMsg(res.error || null);
    setSearched(true);
    setLoading(false);
  };

  const handleCopyTracking = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const currentIdx = order ? STEPS.findIndex((s) => s.key === order.status) : -1;

  return (
    <section className="rc-page" style={{ maxWidth: '860px' }}>
      <span className="rc-eyebrow">Logística y Despacho · Chile</span>
      <h1 className="rc-page__title">Seguimiento de Pedido</h1>
      <p className="rc-page__lead">
        Ingresa tu código de pedido (ej. <strong>RC-00104</strong> o <strong>RC-00105</strong>) para
        revisar estado actual, courier, código de tracking y comuna de destino.
      </p>

      <form
        onSubmit={handleSearch}
        className="rc-glass-panel rc-toolbar"
        style={{ marginBottom: '20px' }}
      >
        <div className="rc-toolbar__row">
          <input
            type="text"
            className="rc-input tabular-nums"
            style={{ flex: '1 1 240px', textTransform: 'uppercase' }}
            placeholder="Ingresa tu código (ej. RC-00104)"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            aria-label="Código de pedido"
          />
          <button type="submit" className="rc-btn rc-btn--primary" disabled={loading}>
            {loading ? 'Consultando...' : 'Consultar pedido'}
          </button>
        </div>
      </form>

      {!isSupabaseConfigured && (
        <p style={{ fontSize: '0.82rem', color: 'var(--rc-text-muted)', margin: '-6px 0 18px' }}>
          Modo demo local activo (sin variables Supabase). Códigos de prueba: <strong>RC-00104</strong> y <strong>RC-00105</strong>.
        </p>
      )}

      {errorMsg && (
        <div
          className="rc-glass-panel"
          style={{ padding: '16px', marginBottom: '18px', borderColor: 'var(--rc-accent)' }}
        >
          <p style={{ margin: 0, color: 'var(--rc-accent-hover)', fontSize: '0.9rem' }}>
            No se pudo conectar con el servidor de seguimiento: {errorMsg}
          </p>
        </div>
      )}

      {searched && !order && !loading && !errorMsg && (
        <div className="rc-glass-panel" style={{ padding: '28px', textAlign: 'center' }}>
          <p style={{ margin: 0, color: 'var(--rc-text-secondary)' }}>
            No encontramos un pedido con el código <strong>{orderId.trim().toUpperCase()}</strong>.
            Verifica el formato o contáctanos por WhatsApp.
          </p>
        </div>
      )}

      {order && (
        <div className="rc-glass-panel" style={{ padding: 'clamp(20px, 3vw, 28px)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <span className="rc-eyebrow">Pedido {order.order_id}</span>
              <h2 style={{ margin: '6px 0 0', fontSize: '1.35rem' }}>
                Destino: {order.commune}
              </h2>
            </div>

            <div style={{ textAlign: 'right', fontSize: '0.85rem', color: 'var(--rc-text-secondary)' }}>
              <div>
                Última actualización:{' '}
                <strong className="tabular-nums">
                  {new Date(order.updated_at).toLocaleString('es-CL')}
                </strong>
              </div>
              {order.courier && (
                <div>
                  Courier: <strong>{order.courier}</strong>
                </div>
              )}
            </div>
          </div>

          <div className="rc-timeline" role="list" aria-label="Hitos del pedido">
            {STEPS.map((step, idx) => {
              const cls =
                idx < currentIdx
                  ? 'rc-step is-done'
                  : idx === currentIdx
                    ? 'rc-step is-current'
                    : 'rc-step';
              return (
                <div key={step.key} className={cls} role="listitem">
                  {step.label}
                </div>
              );
            })}
          </div>

          <div
            style={{
              padding: '14px 16px',
              borderRadius: '10px',
              background: 'var(--rc-surface)',
              border: '1px solid var(--rc-border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              fontSize: '0.9rem',
            }}
          >
            <div>
              <span style={{ color: 'var(--rc-text-secondary)' }}>Código de tracking: </span>
              {order.tracking_code ? (
                <strong className="tabular-nums">{order.tracking_code}</strong>
              ) : (
                <span style={{ color: 'var(--rc-text-muted)' }}>
                  En asignación (se informará al despachar)
                </span>
              )}
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {order.tracking_code && (
                <button
                  type="button"
                  className="rc-btn rc-btn--secondary"
                  style={{ minHeight: '36px', padding: '0 14px', fontSize: '0.82rem' }}
                  onClick={() => handleCopyTracking(order.tracking_code!)}
                >
                  {copied ? 'Copiado' : 'Copiar'}
                </button>
              )}
              {order.tracking_url && (
                <a
                  href={order.tracking_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rc-btn rc-btn--ghost"
                  style={{ minHeight: '36px', padding: '0 14px', fontSize: '0.82rem' }}
                >
                  Ver en courier
                </a>
              )}
            </div>
          </div>

          {order.events && order.events.length > 0 && (
            <div style={{ marginTop: '20px' }}>
              <span className="rc-eyebrow">Historial de movimientos</span>
              <ul className="rc-events-list">
                {order.events.map((ev, idx) => (
                  <li key={`${ev.status}-${idx}`}>
                    <div>
                      <strong>{ev.status.replace('_', ' ')}</strong>
                      {ev.note && (
                        <span style={{ color: 'var(--rc-text-secondary)' }}> · {ev.note}</span>
                      )}
                    </div>
                    <span className="tabular-nums" style={{ color: 'var(--rc-text-muted)' }}>
                      {new Date(ev.created_at).toLocaleString('es-CL')}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
