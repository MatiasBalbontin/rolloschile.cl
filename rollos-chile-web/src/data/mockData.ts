export type StockStatus = 'OK' | 'BAJO' | 'CONSULTAR' | 'AGOTADO';

export type CategorySlug =
  | 'all'
  | 'rollos-termicos'
  | 'etiquetas-envio-retail'
  | 'etiquetas-industriales-transferencia'
  | 'ribbons'
  | 'cintas-y-sellos';

export interface PriceTier {
  label: string;
  minQty: number;
  price: number;
}

export interface Product {
  sku: string;
  slug: string;
  name: string;
  category: string;
  categorySlug: Exclude<CategorySlug, 'all'>;
  description: string;
  dimensions: string;
  unit_format: string;
  core_size: string;
  compatibility: string;
  weight_kg: number;
  unit_price: number;
  iva_included: boolean;
  bulk_tiers: PriceTier[];
  stock_status: StockStatus;
  stock_min: number;
  last_confirmed_at: string;
  image_url: string;
  featured?: boolean;
}

export type OrderStatus =
  | 'SOLICITADO'
  | 'PAGADO'
  | 'EN_PREPARACION'
  | 'DESPACHADO'
  | 'ENTREGADO';

export interface OrderEvent {
  status: OrderStatus;
  note: string;
  created_at: string;
}

export interface PublicOrderTracking {
  order_id: string;
  commune: string;
  status: OrderStatus;
  courier: string | null;
  tracking_code: string | null;
  tracking_url: string | null;
  created_at: string;
  updated_at: string;
  events: OrderEvent[];
}

export const WHATSAPP_NUMBER =
  (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) || '56994388261';

export function formatCLP(value: number): string {
  return '$' + Math.round(value).toLocaleString('es-CL');
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const STOCK_STATUS_META: Record<
  StockStatus,
  { label: string; className: string }
> = {
  OK: { label: 'Disponible', className: 'rc-badge rc-badge--ok' },
  BAJO: { label: 'Últimas unidades', className: 'rc-badge rc-badge--bajo' },
  CONSULTAR: { label: 'Confirmar stock', className: 'rc-badge rc-badge--consultar' },
  AGOTADO: { label: 'Agotado', className: 'rc-badge rc-badge--agotado' },
};

export const CATEGORIES: { slug: CategorySlug; label: string }[] = [
  { slug: 'all', label: 'Todos' },
  { slug: 'rollos-termicos', label: 'Rollos Térmicos' },
  { slug: 'etiquetas-envio-retail', label: 'Etiquetas de Envío/Retail' },
  { slug: 'etiquetas-industriales-transferencia', label: 'Etiquetas Industriales/Transferencia' },
  { slug: 'ribbons', label: 'Ribbons' },
  { slug: 'cintas-y-sellos', label: 'Cintas y Sellos' },
];

export const MOCK_PRODUCTS: Product[] = [
  {
    sku: 'RC-RT-8080',
    slug: 'rollos-termicos-80x80-mm-caja-50',
    name: 'Rollos Térmicos 80×80 mm – Caja 50 un.',
    category: 'Rollos Térmicos',
    categorySlug: 'rollos-termicos',
    description:
      'Papel térmico blanco de alta sensibilidad (55 g/m²) para boleta electrónica SII y comandas de cocina.',
    dimensions: '80 mm ancho × 80 mm diámetro (65 m aprox.)',
    unit_format: 'Caja 50 rollos · Boleta / Comandas',
    core_size: '12 mm estándar',
    compatibility: 'Epson TM-T20/T88, Bixolon, Star, 3nStar, POS estándar 80 mm',
    weight_kg: 11.5,
    unit_price: 54900,
    iva_included: true,
    bulk_tiers: [
      { label: '1 – 4 cajas', minQty: 1, price: 54900 },
      { label: '5 – 9 cajas', minQty: 5, price: 51900 },
      { label: '10+ cajas (Mayorista)', minQty: 10, price: 48900 },
    ],
    stock_status: 'OK',
    stock_min: 10,
    last_confirmed_at: '2026-12-20T12:00:00Z',
    image_url: '/images/rc-rollo-80x80.jpg',
    featured: true,
  },
  {
    sku: 'RC-RT-5740',
    slug: 'rollos-termicos-57x40-mm-transbank-pos',
    name: 'Rollos Térmicos 57×40 mm – Caja 50 un.',
    category: 'Rollos Térmicos',
    categorySlug: 'rollos-termicos',
    description:
      'Rollos compactos libres de BPA para máquinas POS portátiles y terminales de pago en Chile.',
    dimensions: '57 mm ancho × 40 mm diámetro (18 m aprox.)',
    unit_format: 'Caja 50 rollos · Transbank / POS Móvil',
    core_size: '12 mm estándar',
    compatibility: 'Transbank, SumUp, Redelcom, CompraAquí, Getnet, POS portátiles',
    weight_kg: 4.8,
    unit_price: 34900,
    iva_included: true,
    bulk_tiers: [
      { label: '1 – 4 cajas', minQty: 1, price: 34900 },
      { label: '5 – 9 cajas', minQty: 5, price: 32500 },
      { label: '10+ cajas (Mayorista)', minQty: 10, price: 29900 },
    ],
    stock_status: 'OK',
    stock_min: 12,
    last_confirmed_at: '2026-12-20T12:00:00Z',
    image_url: '/images/rc-rollo-57x40.jpg',
    featured: true,
  },
  {
    sku: 'RC-ET-100150',
    slug: 'etiquetas-termicas-100x150-mm-envio',
    name: 'Etiquetas Térmicas Envío 100×150 mm',
    category: 'Etiquetas de Envío/Retail',
    categorySlug: 'etiquetas-envio-retail',
    description:
      'Etiqueta térmica directa con prepicado y adhesivo permanente de alto agarre para e-commerce y couriers.',
    dimensions: '100 mm × 150 mm (4×6"), 1 columna',
    unit_format: 'Rollo 500 un. · Mercado Libre / Couriers',
    core_size: '25 mm / 40 mm',
    compatibility: 'Zebra GK420d/ZD220, TSC, Xprinter, Brother, Phomemo',
    weight_kg: 1.6,
    unit_price: 28900,
    iva_included: true,
    bulk_tiers: [
      { label: '1 – 5 rollos', minQty: 1, price: 28900 },
      { label: '6 – 19 rollos', minQty: 6, price: 26500 },
      { label: '20+ rollos (Mayorista)', minQty: 20, price: 24500 },
    ],
    stock_status: 'OK',
    stock_min: 15,
    last_confirmed_at: '2026-12-20T12:00:00Z',
    image_url: '/images/rc-etiqueta-100x150.jpg',
    featured: true,
  },
  {
    sku: 'RC-ET-5025',
    slug: 'etiquetas-termicas-retail-balanzas',
    name: 'Etiquetas Retail y Balanzas 50×25 mm',
    category: 'Etiquetas de Envío/Retail',
    categorySlug: 'etiquetas-envio-retail',
    description:
      'Etiquetas térmicas directas para códigos de barra, precios de góndola y pesaje en supermercados.',
    dimensions: '50 mm × 25 mm (también 58×40 mm)',
    unit_format: 'Rollo 2.000 un. · Retail / Balanzas',
    core_size: '25 mm / 40 mm',
    compatibility: 'Balanzas Digi, Torrey, Zebra, Argox, Godex',
    weight_kg: 0.9,
    unit_price: 14900,
    iva_included: true,
    bulk_tiers: [
      { label: '1 – 9 rollos', minQty: 1, price: 14900 },
      { label: '10+ rollos', minQty: 10, price: 12900 },
    ],
    stock_status: 'OK',
    stock_min: 10,
    last_confirmed_at: '2026-12-20T12:00:00Z',
    image_url: '/images/rc-etiqueta-50x25.jpg',
  },
  {
    sku: 'RC-IND-BOPP',
    slug: 'etiquetas-industriales-bopp-transferencia',
    name: 'Etiquetas Industriales BOPP / Transferencia Térmica',
    category: 'Etiquetas Industriales/Transferencia',
    categorySlug: 'etiquetas-industriales-transferencia',
    description:
      'Polipropileno BOPP blanco resistente a humedad, roce, aceites y refrigeración. Requiere ribbon.',
    dimensions: '100 mm × 50 mm (otras medidas a pedido)',
    unit_format: 'Rollo 1.000 un. · Industrial / Frío',
    core_size: '40 mm / 76 mm',
    compatibility: 'Zebra ZT230/ZD421, Honeywell, TSC, Godex',
    weight_kg: 1.2,
    unit_price: 22900,
    iva_included: true,
    bulk_tiers: [
      { label: '1 – 5 rollos', minQty: 1, price: 22900 },
      { label: '6+ rollos', minQty: 6, price: 20500 },
    ],
    stock_status: 'BAJO',
    stock_min: 8,
    last_confirmed_at: '2026-12-19T15:00:00Z',
    image_url: '/images/rc-etiqueta-bopp.jpg',
  },
  {
    sku: 'RC-IND-ALC4262',
    slug: 'etiquetas-ley-de-alcoholes-42x62',
    name: 'Etiquetas Ley de Alcoholes (42×62 mm)',
    category: 'Etiquetas Industriales/Transferencia',
    categorySlug: 'etiquetas-industriales-transferencia',
    description:
      'Etiquetas autoadhesivas preimpresas según Ley 21.363 de advertencia para bebidas alcohólicas en Chile.',
    dimensions: '42 mm × 62 mm',
    unit_format: 'Rollo 1.000 un. · Normativa Ley 21.363',
    core_size: '40 mm',
    compatibility: 'Aplicación manual o dispensador automático en botellas y latas',
    weight_kg: 0.7,
    unit_price: 16900,
    iva_included: true,
    bulk_tiers: [
      { label: '1 – 9 rollos', minQty: 1, price: 16900 },
      { label: '10+ rollos', minQty: 10, price: 14900 },
    ],
    stock_status: 'OK',
    stock_min: 10,
    last_confirmed_at: '2026-12-20T12:00:00Z',
    image_url: '/images/rc-etiqueta-bopp.jpg',
  },
  {
    sku: 'RC-RIB-110300',
    slug: 'ribbon-transferencia-termica-110x300',
    name: 'Ribbon Transferencia Térmica 110×300 m',
    category: 'Ribbons',
    categorySlug: 'ribbons',
    description:
      'Cinta de transferencia térmica Cera-Resina (out-wound) de alta definición para códigos de barra en couché y BOPP.',
    dimensions: '110 mm ancho × 300 m largo',
    unit_format: 'Unidad / Caja 10 un. · Cera-Resina',
    core_size: '25 mm (1")',
    compatibility: 'Zebra ZT230/GK420t, TSC TE200, Argox, Godex, Sato',
    weight_kg: 0.45,
    unit_price: 19900,
    iva_included: true,
    bulk_tiers: [
      { label: '1 – 9 unidades', minQty: 1, price: 19900 },
      { label: '10+ unidades (Caja)', minQty: 10, price: 17500 },
    ],
    stock_status: 'OK',
    stock_min: 12,
    last_confirmed_at: '2026-12-20T12:00:00Z',
    image_url: '/images/rc-ribbon-110x300.jpg',
  },
  {
    sku: 'RC-IND-MINSAL',
    slug: 'sellos-minsal-alto-en-rollo',
    name: 'Sellos MINSAL "ALTO EN" – Rollo Autoadhesivo',
    category: 'Cintas y Sellos',
    categorySlug: 'cintas-y-sellos',
    description:
      'Octógonos autoadhesivos oficiales MINSAL (Alto en Azúcares, Sodio, Calorías, Grasas Saturadas) listos para etiquetado.',
    dimensions: '25 mm × 25 mm / 30 mm × 30 mm',
    unit_format: 'Rollo 1.000 un. · Normativa MINSAL',
    core_size: '40 mm',
    compatibility: 'Aplicación manual o dispensador de etiquetas',
    weight_kg: 0.5,
    unit_price: 12900,
    iva_included: true,
    bulk_tiers: [
      { label: '1 – 9 rollos', minQty: 1, price: 12900 },
      { label: '10+ rollos', minQty: 10, price: 10900 },
    ],
    stock_status: 'OK',
    stock_min: 15,
    last_confirmed_at: '2026-12-20T12:00:00Z',
    image_url: '/images/rc-etiqueta-50x25.jpg',
  },
  {
    sku: 'RC-EMB-CINTA36',
    slug: 'cinta-embalaje-transparente-caja-36',
    name: 'Cinta Adhesiva de Embalaje 48×100 m (Caja 36)',
    category: 'Cintas y Sellos',
    categorySlug: 'cintas-y-sellos',
    description:
      'Cinta acrílica de alta adherencia y espesor de 45 micras para sellado seguro de cajas de despacho.',
    dimensions: '48 mm ancho × 100 m largo',
    unit_format: 'Caja 36 rollos · Despacho y Bodega',
    core_size: '76 mm (3")',
    compatibility: 'Dispensadores manuales de 48–50 mm y selladoras de cajas',
    weight_kg: 7.4,
    unit_price: 38900,
    iva_included: true,
    bulk_tiers: [
      { label: '1 – 4 cajas', minQty: 1, price: 38900 },
      { label: '5+ cajas', minQty: 5, price: 35900 },
    ],
    stock_status: 'CONSULTAR',
    stock_min: 6,
    last_confirmed_at: '2026-12-16T10:00:00Z',
    image_url: '/images/rc-etiqueta-100x150.jpg',
  },
];

export const MOCK_ORDERS: Record<string, PublicOrderTracking> = {
  'RC-00104': {
    order_id: 'RC-00104',
    commune: 'Providencia, Santiago',
    status: 'DESPACHADO',
    courier: 'Bluexpress',
    tracking_code: 'BX-904821773CL',
    tracking_url: 'https://www.bluexpress.cl/seguimiento/?codigo=BX-904821773CL',
    created_at: '2026-12-18T11:20:00Z',
    updated_at: '2026-12-19T16:40:00Z',
    events: [
      {
        status: 'SOLICITADO',
        note: 'Pedido ingresado vía WhatsApp comercial',
        created_at: '2026-12-18T11:20:00Z',
      },
      {
        status: 'PAGADO',
        note: 'Transferencia verificada y Factura DTE emitida',
        created_at: '2026-12-18T14:05:00Z',
      },
      {
        status: 'EN_PREPARACION',
        note: 'Cajas embaladas y etiquetadas en bodega Santiago',
        created_at: '2026-12-19T09:30:00Z',
      },
      {
        status: 'DESPACHADO',
        note: 'Entregado a Bluexpress para reparto en Providencia',
        created_at: '2026-12-19T16:40:00Z',
      },
    ],
  },
  'RC-00105': {
    order_id: 'RC-00105',
    commune: 'Concepción, Biobío',
    status: 'EN_PREPARACION',
    courier: 'Starken',
    tracking_code: null,
    tracking_url: null,
    created_at: '2026-12-20T09:15:00Z',
    updated_at: '2026-12-20T12:05:00Z',
    events: [
      {
        status: 'SOLICITADO',
        note: 'Solicitud ingresada para despacho a Biobío',
        created_at: '2026-12-20T09:15:00Z',
      },
      {
        status: 'PAGADO',
        note: 'Pago confirmado',
        created_at: '2026-12-20T10:40:00Z',
      },
      {
        status: 'EN_PREPARACION',
        note: 'Preparando bulto para despacho por Starken',
        created_at: '2026-12-20T12:05:00Z',
      },
    ],
  },
};
