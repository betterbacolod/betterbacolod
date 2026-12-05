export const AUDIT_PROFILE =
  'https://audits.bettergov.ph/lgu/city-bacolod-negros-occidental';
export const AUDIT_API =
  'https://audits.bettergov.ph/api/v1/lgus/city-bacolod-negros-occidental';
export const AUDIT_METHODOLOGY = 'https://audits.bettergov.ph/methodology';
export const CITY_FINANCES_TITLE = 'Bacolod City Finances & COA Audits';
export const CITY_FINANCES_DESCRIPTION =
  'Explore Bacolod City’s reported revenue, expenses, assets, liabilities, cash flow, and Commission on Audit opinions, with links to source reports.';

export const metricLabels = {
  revenue: 'Revenue',
  expenses: 'Expenses',
  surplus: 'Surplus or deficit',
  assets: 'Assets',
  liabilities: 'Liabilities',
  equity: 'Equity',
  netCf: 'Net cash flow',
  cashBeg: 'Opening cash',
  cashEnd: 'Closing cash',
} as const;

export type Metric = keyof typeof metricLabels;
export type Source = { file: string; page: number };
export type FinancialYear = {
  year: number;
  standard: string;
  revenueIncludesTransfers: boolean | null;
  source: Source;
  values: Record<Metric, number | null>;
};
export type Opinion = {
  year: number;
  opinion: string;
  source: Source;
  findings: { category: string | null; text: string; page: number | null }[];
};
export type AuditSnapshot = {
  schema: 1;
  entity: { name: string; slug: string; psgc: string };
  currency: 'PHP';
  retrievedAt: string;
  source: string;
  sourceSha256: string;
  financials: FinancialYear[];
  opinions: Opinion[];
};

export function sourceUrl({ file, page }: Source) {
  return `https://audits-assets.bettergov.ph/pdfs/lgu/${encodeURIComponent(file)}#page=${page}`;
}

export function yearRange(
  financials: FinancialYear[],
  opinions: Opinion[] = [],
) {
  const years = [...financials, ...opinions].map((row) => row.year);
  const first = Math.min(...years);
  const last = Math.max(...years);
  return Array.from({ length: last - first + 1 }, (_, index) => first + index);
}

export function financialSeries(rows: FinancialYear[]) {
  const byYear = new Map(rows.map((row) => [row.year, row.values]));
  return yearRange(rows).map((year) => ({ year, ...byYear.get(year) }));
}

const exactPeso = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  maximumFractionDigits: 0,
});
const compactPeso = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  notation: 'compact',
  maximumFractionDigits: 2,
});

export function peso(value: number | undefined | null, compact = false) {
  return value == null
    ? 'Not reported'
    : (compact ? compactPeso : exactPeso).format(value);
}
