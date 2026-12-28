import { STOCK_STATUS_META, type StockStatus } from '../data/mockData';

export function StockBadge({ status }: { status: StockStatus }) {
  const meta = STOCK_STATUS_META[status] ?? STOCK_STATUS_META.CONSULTAR;
  return <span className={meta.className}>{meta.label}</span>;
}
