import { createClient } from '@supabase/supabase-js';
import {
  CATEGORIES,
  MOCK_ORDERS,
  MOCK_PRODUCTS,
  type CategorySlug,
  type PriceTier,
  type Product,
  type PublicOrderTracking,
  type StockStatus,
} from '../data/mockData';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('tu-proyecto.supabase.co') &&
    !supabaseAnonKey.includes('tu-anon-key')
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

function resolveCategorySlug(categoryLabel: string): Exclude<CategorySlug, 'all'> {
  const match = CATEGORIES.find(
    (c) => c.slug !== 'all' && c.label.toLowerCase() === categoryLabel.toLowerCase()
  );
  return (match?.slug as Exclude<CategorySlug, 'all'>) || 'rollos-termicos';
}

export async function fetchProductsWithLiveStock(): Promise<Product[]> {
  if (!supabase) return MOCK_PRODUCTS;

  try {
    const { data, error } = await supabase
      .from('products')
      .select(
        'sku, slug, name, category, description, dimensions, unit_format, core_size, compatibility, weight_kg, unit_price, iva_included, bulk_tiers, stock_status, stock_min, last_confirmed_at, image_url'
      )
      .eq('active', true)
      .order('sku', { ascending: true });

    if (error || !data || data.length === 0) return MOCK_PRODUCTS;

    const mockBySku = new Map(MOCK_PRODUCTS.map((p) => [p.sku, p]));

    return data.map((row) => {
      const sku = String(row.sku);
      const fallback = mockBySku.get(sku);
      const category = String(row.category || fallback?.category || 'Rollos Térmicos');
      const tiers = Array.isArray(row.bulk_tiers) && row.bulk_tiers.length > 0
        ? (row.bulk_tiers as PriceTier[])
        : fallback?.bulk_tiers ?? [];

      return {
        sku,
        slug: String(row.slug || fallback?.slug || sku.toLowerCase()),
        name: String(row.name || fallback?.name || sku),
        category,
        categorySlug: fallback?.categorySlug || resolveCategorySlug(category),
        description: String(row.description || fallback?.description || ''),
        dimensions: String(row.dimensions || fallback?.dimensions || ''),
        unit_format: String(row.unit_format || fallback?.unit_format || ''),
        core_size: String(row.core_size || fallback?.core_size || ''),
        compatibility: String(row.compatibility || fallback?.compatibility || ''),
        weight_kg: Number(row.weight_kg) || fallback?.weight_kg || 1,
        unit_price: Number(row.unit_price) || fallback?.unit_price || 0,
        iva_included: row.iva_included ?? fallback?.iva_included ?? true,
        bulk_tiers: tiers,
        stock_status: (row.stock_status as StockStatus) || fallback?.stock_status || 'CONSULTAR',
        stock_min: Number(row.stock_min) || fallback?.stock_min || 10,
        last_confirmed_at: String(row.last_confirmed_at || fallback?.last_confirmed_at || ''),
        image_url: String(row.image_url || fallback?.image_url || '/images/rc-rollo-80x80.jpg'),
        featured: fallback?.featured ?? false,
      };
    });
  } catch {
    return MOCK_PRODUCTS;
  }
}

export async function fetchPublicOrderTracking(orderId: string): Promise<{
  order: PublicOrderTracking | null;
  source: 'supabase' | 'demo';
  error?: string;
}> {
  const normalized = orderId.trim().toUpperCase();
  if (!normalized) {
    return { order: null, source: supabase ? 'supabase' : 'demo' };
  }

  if (!supabase) {
    return {
      order: MOCK_ORDERS[normalized] ?? null,
      source: 'demo',
    };
  }

  try {
    const { data, error } = await supabase.rpc('get_public_order_tracking', {
      p_order_id: normalized,
    });

    if (error) {
      return {
        order: null,
        source: 'supabase',
        error: error.message,
      };
    }

    if (!data) {
      return { order: null, source: 'supabase' };
    }

    const parsed = data as PublicOrderTracking;
    return {
      order: {
        ...parsed,
        events: Array.isArray(parsed.events) ? parsed.events : [],
      },
      source: 'supabase',
    };
  } catch (err) {
    return {
      order: null,
      source: 'supabase',
      error: err instanceof Error ? err.message : 'Error de red al consultar seguimiento.',
    };
  }
}
