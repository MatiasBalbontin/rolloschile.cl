-- =========================================================
-- ROLLOS CHILE (rolloschile.cl) — ESQUEMA SUPABASE COMPLETO
-- Idempotente · Listo para ejecutar en Supabase SQL Editor
-- Incluye:
--   - Proveedores unificados (PRODUCTO, LOGISTICA, SERVICIO, MARKETPLACE)
--   - Catálogo de productos con IVA incluido y tramos por volumen
--   - Relación N:M producto-proveedor y precios históricos de compra
--   - Tarifas/comisiones históricas de servicios (Webpay, MeLi, SII, Couriers)
--   - Pedidos, ítems de pedido y línea de tiempo (order_events)
--   - Chequeos automáticos cada 3 días (supplier_checks)
--   - RLS estricto + RPC pública get_public_order_tracking(p_order_id)
-- =========================================================

-- 1. Proveedores (Productos, Logística, Servicios y Marketplaces)
create table if not exists public.providers (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  provider_type text not null check (provider_type in ('PRODUCTO', 'LOGISTICA', 'SERVICIO', 'MARKETPLACE')),
  rut text,
  contact_name text,
  contact_email text,
  contact_phone text,
  lead_time_days integer not null default 3,
  payment_terms text default 'Contado',
  tracking_url_template text,
  website_url text,
  notes text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Productos / SKUs (Catálogo público comercial; precios con IVA incluido)
create table if not exists public.products (
  sku text primary key,
  supplier_id uuid references public.providers(id) on delete set null,
  slug text unique,
  name text not null,
  category text not null,
  description text not null default '',
  dimensions text not null default '',
  unit_format text not null default '',
  core_size text not null default '',
  compatibility text not null default '',
  weight_kg numeric(8, 2) not null default 1.0,
  unit_price integer not null,
  iva_included boolean not null default true,
  bulk_tiers jsonb not null default '[]'::jsonb,
  stock_status text not null default 'OK' check (stock_status in ('OK', 'BAJO', 'CONSULTAR', 'AGOTADO')),
  stock_min integer not null default 10,
  stock_estimated integer not null default 20,
  last_confirmed_at timestamptz not null default now(),
  active boolean not null default true,
  image_url text not null default '/images/rc-rollo-80x80.jpg',
  updated_at timestamptz not null default now()
);

-- 3. Relación N:M Producto <-> Proveedor de Producto
create table if not exists public.provider_products (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.providers(id) on delete cascade,
  sku text not null references public.products(sku) on delete cascade,
  provider_sku text,
  is_preferred boolean not null default false,
  moq integer not null default 1,
  lead_time_days integer not null default 3,
  last_unit_cost integer,
  currency text not null default 'CLP',
  active boolean not null default true,
  updated_at timestamptz not null default now(),
  unique (provider_id, sku)
);

-- 4. Historial Inmutable de Precios de Compra
create table if not exists public.purchase_price_history (
  id uuid primary key default gen_random_uuid(),
  provider_product_id uuid references public.provider_products(id) on delete set null,
  provider_id uuid not null references public.providers(id) on delete cascade,
  sku text not null references public.products(sku) on delete cascade,
  unit_cost integer not null,
  currency text not null default 'CLP',
  iva_included boolean not null default false,
  min_qty integer not null default 1,
  invoice_ref text,
  notes text,
  valid_from timestamptz not null default now(),
  valid_to timestamptz,
  created_at timestamptz not null default now()
);

-- 5. Tarifas y Comisiones Históricas de Servicios y Logística (Webpay, MeLi, SII, Couriers)
create table if not exists public.service_fee_schedules (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.providers(id) on delete cascade,
  service_name text not null,
  fee_type text not null check (fee_type in ('PORCENTAJE', 'FIJO_CLP', 'MIXTO', 'TRAMO_PESO')),
  percent_rate numeric(6, 4) not null default 0,
  fixed_fee_clp integer not null default 0,
  monthly_fee_clp integer not null default 0,
  settlement_days integer not null default 0,
  valid_from date not null default current_date,
  valid_to date,
  notes text,
  created_at timestamptz not null default now()
);

-- 6. Pedidos (privado; solo estado público expuesto vía RPC)
create table if not exists public.orders (
  order_id text primary key,
  customer_name text not null,
  customer_contact text not null,
  customer_rut text,
  commune text not null,
  dte_type text not null default 'FACTURA' check (dte_type in ('BOLETA', 'FACTURA', 'SIN_DTE')),
  dte_folio text,
  net_total integer not null default 0,
  iva_total integer not null default 0,
  total_amount integer not null default 0,
  status text not null default 'SOLICITADO' check (status in ('SOLICITADO', 'PAGADO', 'EN_PREPARACION', 'DESPACHADO', 'ENTREGADO')),
  courier text,
  courier_provider_id uuid references public.providers(id) on delete set null,
  tracking_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. Ítems del Pedido (congelando precio de venta y costo de compra histórico)
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.orders(order_id) on delete cascade,
  sku text not null references public.products(sku) on delete restrict,
  quantity integer not null check (quantity > 0),
  unit_price integer not null,
  unit_cost_snapshot integer
);

-- 8. Eventos / Hitos del Pedido
create table if not exists public.order_events (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.orders(order_id) on delete cascade,
  status text not null check (status in ('SOLICITADO', 'PAGADO', 'EN_PREPARACION', 'DESPACHADO', 'ENTREGADO')),
  note text not null default '',
  created_at timestamptz not null default now()
);

-- 9. Registro de Verificaciones de Stock a Proveedores (cada 3 días)
create table if not exists public.supplier_checks (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references public.providers(id) on delete cascade,
  sku text not null references public.products(sku) on delete cascade,
  sent_at timestamptz not null default now(),
  response_status text not null default 'PENDIENTE' check (response_status in ('PENDIENTE', 'OK', 'BAJO', 'AGOTADO')),
  notes text
);

-- =========================================================
-- SEGURIDAD (ROW LEVEL SECURITY)
-- =========================================================
alter table public.providers enable row level security;
alter table public.products enable row level security;
alter table public.provider_products enable row level security;
alter table public.purchase_price_history enable row level security;
alter table public.service_fee_schedules enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_events enable row level security;
alter table public.supplier_checks enable row level security;

drop policy if exists "Public read active products" on public.products;
create policy "Public read active products"
on public.products for select
to anon, authenticated
using (active = true);

-- =========================================================
-- RPC PÚBLICA SEGURA PARA /seguimiento
-- Jamás expone customer_name, customer_contact, customer_rut ni montos.
-- =========================================================
create or replace function public.get_public_order_tracking(p_order_id text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order record;
  v_events jsonb;
  v_tracking_url text;
begin
  select
    o.order_id,
    o.commune,
    o.status,
    o.courier,
    o.tracking_code,
    o.created_at,
    o.updated_at,
    p.tracking_url_template
  into v_order
  from public.orders o
  left join public.providers p on p.id = o.courier_provider_id
  where upper(o.order_id) = upper(trim(p_order_id))
  limit 1;

  if not found then
    return null;
  end if;

  if v_order.tracking_code is not null and v_order.tracking_url_template is not null then
    v_tracking_url := replace(v_order.tracking_url_template, '{tracking_code}', v_order.tracking_code);
  else
    v_tracking_url := null;
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'status', e.status,
        'note', e.note,
        'created_at', e.created_at
      )
      order by e.created_at asc
    ),
    '[]'::jsonb
  )
  into v_events
  from public.order_events e
  where e.order_id = v_order.order_id;

  return jsonb_build_object(
    'order_id', v_order.order_id,
    'commune', v_order.commune,
    'status', v_order.status,
    'courier', v_order.courier,
    'tracking_code', v_order.tracking_code,
    'tracking_url', v_tracking_url,
    'created_at', v_order.created_at,
    'updated_at', v_order.updated_at,
    'events', v_events
  );
end;
$$;

grant execute on function public.get_public_order_tracking(text) to anon, authenticated;

-- =========================================================
-- DATOS SEMILLA (SEED)
-- =========================================================

-- Proveedores de Productos, Logística y Servicios/Marketplaces
insert into public.providers (id, code, name, provider_type, rut, contact_name, contact_email, lead_time_days, payment_terms, tracking_url_template, website_url, notes)
values
  ('11111111-1111-1111-1111-111111111111', 'PROV-TERMICO', 'Papelera Térmica Central SpA', 'PRODUCTO', '76.123.456-7', 'Ejecutivo Mayorista', 'ventas@proveedor-termico.cl', 2, 'Contado / 15 días', null, null, 'Importador principal de rollos térmicos 80x80 y 57x40'),
  ('22222222-2222-2222-2222-222222222222', 'PROV-ETIQUETAS', 'Conversora Etiquetas Chile Ltda.', 'PRODUCTO', '76.987.654-3', 'Área Despachos', 'despachos@etiquetas-ind.cl', 3, '30 días', null, null, 'Fabricante de etiquetas térmicas, BOPP, MINSAL y ribbons'),
  ('33333333-3333-3333-3333-333333333333', 'COUR-BLUEXPRESS', 'Bluexpress', 'LOGISTICA', '96.956.430-3', 'Soporte Empresas', null, 1, 'Facturación mensual', 'https://www.bluexpress.cl/seguimiento/?codigo={tracking_code}', 'https://www.bluexpress.cl', 'Despacho RM y Regiones'),
  ('44444444-4444-4444-4444-444444444444', 'COUR-STARKEN', 'Starken', 'LOGISTICA', '89.992.200-8', 'Cuenta Corriente Empresas', null, 2, 'Por pagar / Cta Cte', 'https://www.starken.cl/seguimiento?codigo={tracking_code}', 'https://www.starken.cl', 'Cobertura nacional sucursal y domicilio'),
  ('55555555-5555-5555-5555-555555555555', 'COUR-CHILEXPRESS', 'Chilexpress', 'LOGISTICA', '96.756.430-3', 'Empresas Chilexpress', null, 1, 'Prepago / Factura', 'https://www.chilexpress.cl/Views/ChilexpressCL/Resultado-busqueda.aspx?DATA={tracking_code}', 'https://www.chilexpress.cl', 'Prioritario regiones'),
  ('66666666-6666-6666-6666-666666666666', 'SERV-WEBPAY', 'Transbank / Webpay Plus', 'SERVICIO', '96.689.310-9', 'Portal Comercios', null, 0, 'Descuento por liquidación', null, 'https://www.transbank.cl', 'Pasarela futura de pagos tarjetas débito/crédito'),
  ('77777777-7777-7777-7777-777777777777', 'MKT-MELI', 'Mercado Libre Chile', 'MARKETPLACE', '76.197.456-2', 'Mercado Envíos / Flex', null, 1, 'Retención por venta', null, 'https://www.mercadolibre.cl', 'Canal marketplace y etiquetas 100x150'),
  ('88888888-8888-8888-8888-888888888888', 'SERV-SII', 'Servicio de Impuestos Internos (SII)', 'SERVICIO', '60.803.000-K', 'Facturación Electrónica DTE', null, 0, 'N/A', null, 'https://www.sii.cl', 'Emisión de Factura Electrónica (33) y Boleta (39)')
on conflict (id) do nothing;

-- Tarifas y Comisiones de Servicios / Logística (referencia operativa)
insert into public.service_fee_schedules (provider_id, service_name, fee_type, percent_rate, fixed_fee_clp, monthly_fee_clp, settlement_days, notes)
values
  ('66666666-6666-6666-6666-666666666666', 'Webpay Plus Crédito / Débito (Ref.)', 'MIXTO', 2.4900, 0, 0, 2, 'Tasa referencial + IVA sobre comisión'),
  ('77777777-7777-7777-7777-777777777777', 'Mercado Libre Publicación Clásica (Ref.)', 'PORCENTAJE', 13.0000, 0, 0, 3, 'Comisión referencial categoría oficina/insumos'),
  ('88888888-8888-8888-8888-888888888888', 'SII Portal MiPyme DTE (33 / 39)', 'FIJO_CLP', 0, 0, 0, 0, 'Emisión gratuita vía portal MiPyme SII'),
  ('33333333-3333-3333-3333-333333333333', 'Bluexpress Encomienda RM hasta 12 kg (Ref.)', 'TRAMO_PESO', 0, 4990, 0, 0, 'Tarifa referencial caja de rollos térmicos RM')
on conflict do nothing;

-- Productos (9 SKUs iniciales con IVA incluido)
insert into public.products (
  sku, supplier_id, slug, name, category, description, dimensions, unit_format, core_size, compatibility,
  weight_kg, unit_price, iva_included, bulk_tiers, stock_status, stock_min, stock_estimated, image_url
)
values
  (
    'RC-RT-8080', '11111111-1111-1111-1111-111111111111', 'rollos-termicos-80x80-mm-caja-50',
    'Rollos Térmicos 80×80 mm – Caja 50 un.', 'Rollos Térmicos',
    'Papel térmico blanco de alta sensibilidad (55 g/m²) para boleta electrónica y comandas de cocina.',
    '80 mm ancho × 80 mm diámetro (65 m aprox.)', 'Caja 50 rollos · Boleta / Comandas', '12 mm estándar',
    'Epson TM-T20/T88, Bixolon, Star, 3nStar, POS estándar 80 mm',
    11.50, 54900, true,
    '[{"label":"1 – 4 cajas","minQty":1,"price":54900},{"label":"5 – 9 cajas","minQty":5,"price":51900},{"label":"10+ cajas (Mayorista)","minQty":10,"price":48900}]'::jsonb,
    'OK', 10, 45, '/images/rc-rollo-80x80.jpg'
  ),
  (
    'RC-RT-5740', '11111111-1111-1111-1111-111111111111', 'rollos-termicos-57x40-mm-transbank-pos',
    'Rollos Térmicos 57×40 mm – Caja 50 un.', 'Rollos Térmicos',
    'Rollos compactos libres de BPA para máquinas POS portátiles y terminales bancarios en Chile.',
    '57 mm ancho × 40 mm diámetro (18 m aprox.)', 'Caja 50 rollos · Transbank / POS Móvil', '12 mm estándar',
    'Transbank, SumUp, Redelcom, CompraAquí, Getnet, POS portátiles',
    4.80, 34900, true,
    '[{"label":"1 – 4 cajas","minQty":1,"price":34900},{"label":"5 – 9 cajas","minQty":5,"price":32500},{"label":"10+ cajas (Mayorista)","minQty":10,"price":29900}]'::jsonb,
    'OK', 12, 60, '/images/rc-rollo-57x40.jpg'
  ),
  (
    'RC-ET-100150', '22222222-2222-2222-2222-222222222222', 'etiquetas-termicas-100x150-mm-envio',
    'Etiquetas Térmicas Envío 100×150 mm', 'Etiquetas de Envío/Retail',
    'Etiqueta térmica directa con prepicado y adhesivo permanente de alto agarre para e-commerce y couriers.',
    '100 mm × 150 mm (4×6"), 1 columna', 'Rollo 500 un. · Mercado Libre / Couriers', '25 mm / 40 mm',
    'Zebra GK420d/ZD220, TSC, Xprinter, Brother, Phomemo',
    1.60, 28900, true,
    '[{"label":"1 – 5 rollos","minQty":1,"price":28900},{"label":"6 – 19 rollos","minQty":6,"price":26500},{"label":"20+ rollos (Mayorista)","minQty":20,"price":24500}]'::jsonb,
    'OK', 15, 80, '/images/rc-etiqueta-100x150.jpg'
  ),
  (
    'RC-ET-5025', '22222222-2222-2222-2222-222222222222', 'etiquetas-termicas-retail-balanzas',
    'Etiquetas Retail y Balanzas 50×25 mm', 'Etiquetas de Envío/Retail',
    'Etiquetas térmicas directas para códigos de barra, precios de góndola y pesaje en supermercados.',
    '50 mm × 25 mm (disponible también 58×40 mm)', 'Rollo 2.000 un. · Retail / Balanzas', '25 mm / 40 mm',
    'Balanzas Digi, Torrey, Zebra, Argox, Godex',
    0.90, 14900, true,
    '[{"label":"1 – 9 rollos","minQty":1,"price":14900},{"label":"10+ rollos","minQty":10,"price":12900}]'::jsonb,
    'OK', 10, 50, '/images/rc-etiqueta-50x25.jpg'
  ),
  (
    'RC-IND-BOPP', '22222222-2222-2222-2222-222222222222', 'etiquetas-industriales-bopp-transferencia',
    'Etiquetas Industriales BOPP / Transferencia Térmica', 'Etiquetas Industriales/Transferencia',
    'Polipropileno BOPP blanco resistente a humedad, roce, aceites y refrigeración. Requiere ribbon resina o cera-resina.',
    '100 mm × 50 mm (otras medidas a pedido)', 'Rollo 1.000 un. · Industrial / Frío', '40 mm / 76 mm',
    'Zebra ZT230/ZD421, Honeywell, TSC, Godex',
    1.20, 22900, true,
    '[{"label":"1 – 5 rollos","minQty":1,"price":22900},{"label":"6+ rollos","minQty":6,"price":20500}]'::jsonb,
    'BAJO', 8, 9, '/images/rc-etiqueta-bopp.jpg'
  ),
  (
    'RC-IND-ALC4262', '22222222-2222-2222-2222-222222222222', 'etiquetas-ley-de-alcoholes-42x62',
    'Etiquetas Ley de Alcoholes (42×62 mm)', 'Etiquetas Industriales/Transferencia',
    'Etiquetas autoadhesivas preimpresas según Ley 21.363 de advertencia para bebidas alcohólicas en Chile.',
    '42 mm × 62 mm', 'Rollo 1.000 un. · Normativa Ley 21.363', '40 mm',
    'Aplicación manual o dispensador automático en botellas y latas',
    0.70, 16900, true,
    '[{"label":"1 – 9 rollos","minQty":1,"price":16900},{"label":"10+ rollos","minQty":10,"price":14900}]'::jsonb,
    'OK', 10, 35, '/images/rc-etiqueta-bopp.jpg'
  ),
  (
    'RC-RIB-110300', '22222222-2222-2222-2222-222222222222', 'ribbon-transferencia-termica-110x300',
    'Ribbon Transferencia Térmica 110×300 m', 'Ribbons',
    'Cinta de transferencia térmica Cera-Resina (out-wound) de alta definición para códigos de barra en couché y BOPP.',
    '110 mm ancho × 300 m largo', 'Unidad / Caja 10 un. · Cera-Resina', '25 mm (1")',
    'Zebra ZT230/GK420t, TSC TE200, Argox, Godex, Sato',
    0.45, 19900, true,
    '[{"label":"1 – 9 unidades","minQty":1,"price":19900},{"label":"10+ unidades (Caja)","minQty":10,"price":17500}]'::jsonb,
    'OK', 12, 30, '/images/rc-ribbon-110x300.jpg'
  ),
  (
    'RC-IND-MINSAL', '22222222-2222-2222-2222-222222222222', 'sellos-minsal-alto-en-rollo',
    'Sellos MINSAL "ALTO EN" – Rollo Autoadhesivo', 'Cintas y Sellos',
    'Octógonos autoadhesivos oficiales MINSAL (Alto en Azúcares, Sodio, Calorías, Grasas Saturadas) listos para etiquetado.',
    '25 mm × 25 mm / 30 mm × 30 mm', 'Rollo 1.000 un. · Normativa MINSAL', '40 mm',
    'Aplicación manual o dispensador de etiquetas',
    0.50, 12900, true,
    '[{"label":"1 – 9 rollos","minQty":1,"price":12900},{"label":"10+ rollos","minQty":10,"price":10900}]'::jsonb,
    'OK', 15, 40, '/images/rc-etiqueta-50x25.jpg'
  ),
  (
    'RC-EMB-CINTA36', '11111111-1111-1111-1111-111111111111', 'cinta-embalaje-transparente-caja-36',
    'Cinta Adhesiva de Embalaje 48×100 m (Caja 36)', 'Cintas y Sellos',
    'Cinta acrílica de alta adherencia y espesor de 45 micras para sellado seguro de cajas de despacho.',
    '48 mm ancho × 100 m largo', 'Caja 36 rollos · Despacho y Bodega', '76 mm (3")',
    'Dispensadores manuales de 48–50 mm y selladoras de cajas',
    7.40, 38900, true,
    '[{"label":"1 – 4 cajas","minQty":1,"price":38900},{"label":"5+ cajas","minQty":5,"price":35900}]'::jsonb,
    'CONSULTAR', 6, 4, '/images/rc-etiqueta-100x150.jpg'
  )
on conflict (sku) do nothing;

-- Relación Producto-Proveedor y Costos Históricos de Compra (Neto proveedor)
insert into public.provider_products (id, provider_id, sku, provider_sku, is_preferred, moq, lead_time_days, last_unit_cost)
values
  ('aaaaaaaa-1111-1111-1111-111111111101', '11111111-1111-1111-1111-111111111111', 'RC-RT-8080', 'PTC-8080-50', true, 5, 2, 33500),
  ('aaaaaaaa-1111-1111-1111-111111111102', '11111111-1111-1111-1111-111111111111', 'RC-RT-5740', 'PTC-5740-50', true, 5, 2, 20500),
  ('aaaaaaaa-1111-1111-1111-111111111103', '22222222-2222-2222-2222-222222222222', 'RC-ET-100150', 'EIC-100150-500', true, 10, 3, 16800),
  ('aaaaaaaa-1111-1111-1111-111111111104', '22222222-2222-2222-2222-222222222222', 'RC-RIB-110300', 'EIC-RIB-CR110', true, 10, 3, 11200)
on conflict (provider_id, sku) do nothing;

insert into public.purchase_price_history (provider_product_id, provider_id, sku, unit_cost, iva_included, min_qty, invoice_ref, notes)
values
  ('aaaaaaaa-1111-1111-1111-111111111101', '11111111-1111-1111-1111-111111111111', 'RC-RT-8080', 33500, false, 5, 'FAC-4510', 'Costo neto lista diciembre 2026'),
  ('aaaaaaaa-1111-1111-1111-111111111102', '11111111-1111-1111-1111-111111111111', 'RC-RT-5740', 20500, false, 5, 'FAC-4510', 'Costo neto lista diciembre 2026'),
  ('aaaaaaaa-1111-1111-1111-111111111103', '22222222-2222-2222-2222-222222222222', 'RC-ET-100150', 16800, false, 10, 'FAC-8821', 'Costo neto rollo 500 un.'),
  ('aaaaaaaa-1111-1111-1111-111111111104', '22222222-2222-2222-2222-222222222222', 'RC-RIB-110300', 11200, false, 10, 'FAC-8821', 'Costo neto cera-resina 110x300')
on conflict do nothing;

-- Pedidos de Ejemplo para probar /seguimiento desde el primer minuto
insert into public.orders (order_id, customer_name, customer_contact, commune, dte_type, net_total, iva_total, total_amount, status, courier, courier_provider_id, tracking_code)
values
  ('RC-00104', 'Comercial Demo SpA', '+56911112222', 'Providencia, Santiago', 'FACTURA', 92269, 17531, 109800, 'DESPACHADO', 'Bluexpress', '33333333-3333-3333-3333-333333333333', 'BX-904821773CL'),
  ('RC-00105', 'Distribuidora Sur Ltda.', '+56933334444', 'Concepción, Biobío', 'FACTURA', 74790, 14210, 89000, 'EN_PREPARACION', 'Starken', '44444444-4444-4444-4444-444444444444', null)
on conflict (order_id) do nothing;

insert into public.order_items (order_id, sku, quantity, unit_price, unit_cost_snapshot)
values
  ('RC-00104', 'RC-RT-8080', 2, 54900, 33500),
  ('RC-00105', 'RC-ET-100150', 2, 28900, 16800),
  ('RC-00105', 'RC-RT-5740', 1, 34900, 20500)
on conflict do nothing;

insert into public.order_events (order_id, status, note, created_at)
values
  ('RC-00104', 'SOLICITADO', 'Pedido ingresado vía WhatsApp comercial', now() - interval '2 days'),
  ('RC-00104', 'PAGADO', 'Transferencia verificada y Factura DTE emitida', now() - interval '40 hours'),
  ('RC-00104', 'EN_PREPARACION', 'Cajas embaladas y etiquetadas en bodega Santiago', now() - interval '30 hours'),
  ('RC-00104', 'DESPACHADO', 'Entregado a Bluexpress para reparto en Providencia', now() - interval '12 hours'),
  ('RC-00105', 'SOLICITADO', 'Solicitud ingresada para despacho a Biobío', now() - interval '18 hours'),
  ('RC-00105', 'PAGADO', 'Pago confirmado', now() - interval '14 hours'),
  ('RC-00105', 'EN_PREPARACION', 'Preparando bulto para despacho por Starken', now() - interval '4 hours')
on conflict do nothing;
