import { Link } from 'react-router-dom';
import { WHATSAPP_NUMBER, buildWhatsAppUrl } from '../data/mockData';

export function ContactPage() {
  const waUrl = buildWhatsAppUrl(
    'Hola agente de ventas, necesito cotización comercial B2B o asesoría sobre insumos.'
  );

  return (
    <section className="rc-page" style={{ maxWidth: '920px' }}>
      <span className="rc-eyebrow">Atención Comercial B2B · Chile</span>
      <h1 className="rc-page__title">Contacto y Cobertura de Despacho</h1>
      <p className="rc-page__lead">
        Atendemos comercios, restaurantes, bodegas y operadores de e-commerce en todo Chile.
        Todos nuestros precios incluyen IVA y emitimos Factura Electrónica DTE o Boleta.
      </p>

      <div className="rc-2col">
        <div className="rc-glass-panel" style={{ padding: '24px' }}>
          <span className="rc-eyebrow">Canal directo</span>
          <h2 style={{ margin: '10px 0 8px', fontSize: '1.25rem' }}>
            Cotizaciones y pedidos por WhatsApp
          </h2>
          <p style={{ margin: '0 0 18px', color: 'var(--rc-text-secondary)', fontSize: '0.92rem' }}>
            Envíanos el SKU o medida que necesitas, cantidad de cajas/rollos y tu comuna de
            despacho. Confirmamos stock y coordinamos envío o retiro.
          </p>

          <table className="rc-spec-table">
            <tbody>
              <tr>
                <th>WhatsApp B2B</th>
                <td className="tabular-nums">+{WHATSAPP_NUMBER}</td>
              </tr>
              <tr>
                <th>Correo comercial</th>
                <td>ventas@rolloschile.cl</td>
              </tr>
              <tr>
                <th>Horario de atención</th>
                <td>Lunes a Viernes · 09:00 a 18:30 hrs</td>
              </tr>
              <tr>
                <th>Facturación</th>
                <td>IVA incluido · Factura DTE (33) y Boleta (39)</td>
              </tr>
            </tbody>
          </table>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rc-btn rc-btn--primary"
            >
              Escribir por WhatsApp
            </a>
            <Link to="/catalogo" className="rc-btn rc-btn--secondary">
              Ver catálogo
            </Link>
          </div>
        </div>

        <div className="rc-glass-panel" style={{ padding: '24px' }}>
          <span className="rc-eyebrow">Logística nacional</span>
          <h2 style={{ margin: '10px 0 8px', fontSize: '1.25rem' }}>
            Cobertura de despacho en Chile
          </h2>
          <p style={{ margin: '0 0 18px', color: 'var(--rc-text-secondary)', fontSize: '0.92rem' }}>
            Despachamos desde Santiago hacia todo el país con cálculo por peso real en kg.
          </p>

          <table className="rc-spec-table">
            <tbody>
              <tr>
                <th>Región Metropolitana</th>
                <td>Despacho en 24h hábiles (pedidos confirmados antes de las 14:00 hrs)</td>
              </tr>
              <tr>
                <th>Regiones (Norte y Sur)</th>
                <td>Envíos diarios vía Bluexpress, Starken y Chilexpress</td>
              </tr>
              <tr>
                <th>Seguimiento en línea</th>
                <td>Consulta pública con código de pedido sin exponer datos personales</td>
              </tr>
            </tbody>
          </table>

          <Link to="/seguimiento" className="rc-btn rc-btn--secondary" style={{ width: '100%' }}>
            Ir a Seguimiento de Pedido
          </Link>
        </div>
      </div>
    </section>
  );
}
