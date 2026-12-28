# Guía de Operación Completa — Rollos Chile (`rolloschile.cl`)

Este documento resume la arquitectura técnica, reglas de negocio y flujos operativos de **Rollos Chile** para que cualquier agente de IA o ingeniero pueda tomar el proyecto y operarlo o extenderlo sin ambigüedades.

---

## 1. Modelo de Negocio y Reglas Comerciales (Chile B2B)
- **Moneda e Impuestos:** Todos los precios en catálogo (`products.unit_price` y `bulk_tiers`) están expresados en **CLP con IVA incluido (19%)** (`iva_included = true`). Siempre debe mostrarse la leyenda **"IVA incluido"** en tarjetas, ficha técnica y mensajes de WhatsApp.
- **Facturación:** Al cerrar un pedido por WhatsApp o canal futuro, se registra si requiere **Factura Electrónica (DTE 33)** o **Boleta (39)** en `orders.dte_type` y `orders.dte_folio`.
- **Canal de venta MVP:** Sin carrito ni pasarela de pago en frontend. El cliente selecciona cantidad y comuna en `/producto/:sku` y abre WhatsApp prellenado con SKU, cantidad, subtotal estimado e IVA incluido.

---

## 2. Arquitectura Frontend (`src/`)
- **Tokens centralizados:** `src/styles/tokens.css` define paleta (`#F5F5F7`, `#FFFFFF`, `#0A0A0A`, acento `#FF4D00`), tipografía Helvetica/sans-serif geométrica y estados de stock.
- **Fallback automático:** `src/lib/supabase.ts` detecta si `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` están configuradas. Si faltan o fallan, usa `src/data/mockData.ts` sin errores en consola.
- **Rutas SPA** (reescritura en `vercel.json`):
  - `/` → Portada, hero con métricas, categorías y productos clave.
  - `/catalogo` y `/catalogo/:categoria` → Buscador por nombre/SKU/medida y filtros de categoría.
  - `/producto/:sku` → Ficha técnica tabular (incluyendo `weight_kg` para cálculo de courier), tramos por volumen, selector de cantidad, comuna y botón WhatsApp.
  - `/seguimiento` → Tracker público que invoca exclusivamente la RPC `get_public_order_tracking(p_order_id)`.
  - `/contacto` → Datos comerciales B2B y cobertura de despacho.

---

## 3. Base de Datos Supabase (`supabase/schema.sql`)

### 3.1 Proveedores y Servicios (`providers`)
Tabla unificada clasificada por `provider_type`:
- `PRODUCTO`: Fabricantes/importadores de rollos, etiquetas, cintas y ribbons (con `contact_email` para el cron de stock).
- `LOGISTICA`: Couriers (`Bluexpress`, `Starken`, `Chilexpress`) con `tracking_url_template` (usa `{tracking_code}` para generar enlaces automáticos en `/seguimiento`).
- `SERVICIO`: Pasarelas y organismos (`Webpay / Transbank`, `SII`).
- `MARKETPLACE`: Canales externos (`Mercado Libre`).

### 3.2 Costos Históricos y Tarifas
- **`provider_products`**: Relación N:M entre un `sku` y sus proveedores (`is_preferred`, `moq`, `lead_time_days`, `last_unit_cost`).
- **`purchase_price_history`**: Registro **append-only** de costos de compra por proveedor (`unit_cost`, `iva_included`, `invoice_ref`, `valid_from`, `valid_to`). Nunca sobrescribir filas pasadas; cerrar `valid_to` e insertar una nueva fila al cambiar el costo.
- **`service_fee_schedules`**: Tarifas y comisiones históricas (`PORCENTAJE`, `FIJO_CLP`, `MIXTO`, `TRAMO_PESO`) de Webpay, Mercado Libre, SII y couriers.

### 3.3 Pedidos y Seguimiento Público Seguro
- **`orders`**: Datos privados del pedido (`customer_name`, `customer_contact`, `customer_rut`, `dte_type`, `dte_folio`, `net_total`, `iva_total`, `total_amount`, `status`, `courier`, `tracking_code`).
- **`order_items`**: Ítems vendidos con `unit_price` y `unit_cost_snapshot` para calcular margen real histórico y peso total.
- **`order_events`**: Línea de tiempo cronológica (`SOLICITADO` → `PAGADO` → `EN_PREPARACION` → `DESPACHADO` → `ENTREGADO`).
- **Seguridad (RLS):** Todas las tablas tienen RLS habilitada. El rol `anon` **solo** puede leer `products` con `active = true`. El seguimiento público consulta la función `SECURITY DEFINER` `get_public_order_tracking(p_order_id)`, que nunca retorna datos personales ni montos.

---

## 4. Automatización de Stock cada 3 días
- **Script:** `scripts/check_stock.py` (ejecutado por `.github/workflows/stock-check.yml` cada 3 días a las 12:00 UTC).
- **Flujo:**
  1. Consulta `providers` con `provider_type=eq.PRODUCTO&active=eq.true` y `products` activos.
  2. Si un SKU lleva más de `STOCK_STALE_DAYS` (default `3`) sin confirmación (`last_confirmed_at`) o está bajo `stock_min`, lo marca como `CONSULTAR`.
  3. Envía un correo HTML + texto plano agrupado por proveedor solicitando confirmar `OK` / `BAJO` / `AGOTADO`.
  4. Inserta el registro en `supplier_checks`.
- **Prueba segura:** `python scripts/check_stock.py --dry-run`.

---

## 5. Cómo Operar un Pedido Paso a Paso (Operador / Agente)
1. **Recepción:** El cliente escribe por WhatsApp con SKU, cantidad y comuna.
2. **Validación:** Verificar `stock_status` en `products` y calcular costo de envío según `weight_kg * cantidad`.
3. **Registro en Supabase (via Dashboard o `service_role`):**
   - Insertar en `orders` (`RC-00XXX`, `status = 'SOLICITADO'`).
   - Insertar detalle en `order_items`.
   - Insertar evento inicial en `order_events`.
4. **Pago y DTE:** Al recibir transferencia, emitir Factura (33) o Boleta (39) en SII, actualizar `orders.status = 'PAGADO'`, `dte_folio`, e insertar evento en `order_events`.
5. **Despacho:** Al entregar al courier, actualizar `orders.status = 'DESPACHADO'`, `courier`, `courier_provider_id` y `tracking_code` + evento en `order_events`. El cliente podrá verlo inmediatamente en `/seguimiento`.
