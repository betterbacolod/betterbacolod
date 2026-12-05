import { ChevronDown } from 'lucide-react';
import { useId, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import data from '../../../data/transparency/bacolod-audits.json';
import {
  AUDIT_API,
  AUDIT_METHODOLOGY,
  AUDIT_PROFILE,
  financialSeries,
  type Metric,
  metricLabels,
  peso,
  type Source,
  sourceUrl,
  yearRange,
} from './data';

const years = yearRange(data.financials, data.opinions);
const trend = financialSeries(data.financials);
const latestYear = data.financials.at(-1)!.year;
const missingYears = years.filter(
  (year) => !data.financials.some((row) => row.year === year),
);
const metrics = {
  'Revenue & expenses': ['revenue', 'expenses'],
  'Assets & liabilities': ['assets', 'liabilities'],
  'Net cash flow': ['netCf'],
} as const satisfies Record<string, readonly Metric[]>;
type TrendView = keyof typeof metrics;
const colors = ['#1d4ed8', '#0f766e'];
const panel = 'min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6';
const sourceLink =
  'inline-flex min-h-11 items-center font-medium text-primary-700 underline underline-offset-4';

function ReportLink({ source, label }: { source: Source; label: string }) {
  return (
    <a
      className={sourceLink}
      href={sourceUrl(source)}
      target="_blank"
      rel="noreferrer"
    >
      {label} (PDF page {source.page})
    </a>
  );
}

function FinancialTrend({ year }: { year: number }) {
  const titleId = useId();
  const [view, setView] = useState<TrendView>('Revenue & expenses');
  const series = metrics[view];
  return (
    <section className={panel} aria-labelledby={titleId}>
      <h3 id={titleId} className="text-xl font-bold text-slate-950">
        How finances changed over time
      </h3>
      <p className="mt-2 text-slate-600">
        Figures are shown as reported, in nominal pesos. Accounting standards
        and what counts in revenue changed over the years.
      </p>
      <div
        className="mt-4 flex flex-wrap gap-2"
        role="group"
        aria-label="Trend metrics"
      >
        {(Object.keys(metrics) as TrendView[]).map((option) => (
          <button
            type="button"
            key={option}
            aria-pressed={view === option}
            onClick={() => setView(option)}
            className={`min-h-11 rounded-full border px-4 text-sm font-semibold ${view === option ? 'border-primary-700 bg-primary-700 text-white' : 'border-slate-200 text-slate-700 hover:bg-slate-50'}`}
          >
            {option}
          </button>
        ))}
      </div>
      <div className="my-4 flex flex-wrap gap-4 text-sm text-slate-700">
        {series.map((metric, index) => (
          <span className="flex items-center gap-2" key={metric}>
            <span
              className="w-5 border-t-2"
              style={{
                borderColor: colors[index],
                borderStyle: index === 1 ? 'dashed' : 'solid',
              }}
              aria-hidden="true"
            />
            {metricLabels[metric]}
          </span>
        ))}
      </div>
      <div className="h-56 w-full overflow-hidden sm:h-72">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={trend}
            margin={{ top: 8, right: 12, bottom: 0, left: 0 }}
            accessibilityLayer
          >
            <CartesianGrid vertical={false} stroke="#e2e8f0" />
            <XAxis
              dataKey="year"
              type="category"
              minTickGap={24}
              tick={{ fill: '#475569', fontSize: 12 }}
            />
            <YAxis
              width={60}
              tick={{ fill: '#475569', fontSize: 12 }}
              tickFormatter={(value: number) => peso(value, true)}
            />
            <Tooltip
              formatter={(value) =>
                typeof value === 'number' ? peso(value) : 'Not reported'
              }
            />
            <ReferenceLine x={year} stroke="#94a3b8" strokeDasharray="4 4" />
            {series.map((metric, index) => (
              <Line
                key={metric}
                dataKey={metric}
                name={metricLabels[metric]}
                stroke={colors[index]}
                strokeWidth={2.5}
                strokeDasharray={index === 1 ? '5 4' : undefined}
                dot={{ r: 2 }}
                connectNulls={false}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      {missingYears.length > 0 && (
        <p className="text-sm text-slate-600">
          No city financial record in this snapshot for{' '}
          {missingYears.join(', ')}. Gaps are not zeroes.
        </p>
      )}
      <details className="mt-3 border-t border-slate-200 pt-2">
        <summary className="cursor-pointer py-3 text-sm font-semibold text-primary-700">
          View exact chart values
        </summary>
        <table className="w-full text-sm">
          <caption className="sr-only">
            {view} in Philippine pesos by calendar year
          </caption>
          <thead>
            <tr>
              <th scope="col" className="py-2 text-left">
                Year
              </th>
              {series.map((metric) => (
                <th key={metric} scope="col" className="px-1 py-2 text-right">
                  {metricLabels[metric]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...trend].reverse().map((row) => (
              <tr key={row.year} className="border-t border-slate-100">
                <th scope="row" className="py-2 text-left font-medium">
                  {row.year}
                </th>
                {series.map((metric) => (
                  <td
                    key={metric}
                    className="px-1 py-2 text-right tabular-nums"
                  >
                    {peso(row[metric])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}

export default function CityFinancesSection() {
  const id = useId();
  const [year, setYear] = useState(latestYear);
  const selected = data.financials.find((row) => row.year === year);
  const audit = data.opinions.find((row) => row.year === year);
  const coverage = `${years[0]}–${years.at(-1)}`;

  return (
    <section
      aria-labelledby={`${id}-heading`}
      className="-m-4 overflow-hidden bg-primary-50/40 md:-m-6"
    >
      <header className="bg-primary-900 px-5 py-6 text-white sm:px-7 sm:py-8">
        <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-primary-100">
          <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1">
            BACOLOD CITY
          </span>
          <span>
            {data.financials.length} reported years · {coverage}
          </span>
        </div>
        <h2
          id={`${id}-heading`}
          className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl"
        >
          City Finances &amp; COA Audits
        </h2>
        <p className="mt-1 max-w-xl text-sm leading-6 text-primary-100">
          See what the city reported in its financial statements and what the
          Commission on Audit flagged. These are not proposed budgets.
        </p>
      </header>
      <div className="flex flex-col gap-3 border-b border-primary-100 bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <label
          htmlFor={`${id}-year`}
          className="text-sm font-semibold text-primary-900"
        >
          Calendar year
        </label>
        <div className="relative sm:min-w-44">
          <select
            id={`${id}-year`}
            value={year}
            onChange={(event) => setYear(Number(event.target.value))}
            className="min-h-11 w-full appearance-none rounded-lg border border-slate-300 bg-white pl-3 pr-9 text-slate-900 focus-visible:ring-2 focus-visible:ring-primary-600"
          >
            {[...years].reverse().map((option) => (
              <option value={option} key={option}>
                {option}
                {missingYears.includes(option) ? ' · no financial data' : ''}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-3 h-5 w-5 text-slate-500"
          />
        </div>
      </div>

      <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6">
        <section className={panel} aria-labelledby={`${id}-snapshot`}>
          <h3
            id={`${id}-snapshot`}
            className="text-xl font-bold text-slate-950"
          >
            {year} financial snapshot
          </h3>
          {selected ? (
            <>
              <p className="mt-2 text-sm text-slate-600">
                As reported in the COA Annual Financial Report ·{' '}
                {selected.standard}
              </p>
              <dl className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
                {(
                  ['revenue', 'expenses', 'assets', 'liabilities'] as const
                ).map((metric) => (
                  <div
                    className="rounded-xl bg-slate-50 p-3 sm:p-4"
                    key={metric}
                  >
                    <dt className="text-sm font-medium text-slate-600">
                      {metricLabels[metric]}
                    </dt>
                    <dd className="mt-1 text-xl font-bold text-slate-950 sm:text-2xl">
                      {peso(selected.values[metric], true)}
                    </dd>
                    <dd className="mt-1 break-words text-sm tabular-nums text-slate-600">
                      {selected.values[metric] == null
                        ? null
                        : peso(selected.values[metric])}
                    </dd>
                  </div>
                ))}
              </dl>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3 lg:grid-cols-5">
                {(
                  ['surplus', 'equity', 'cashBeg', 'netCf', 'cashEnd'] as const
                ).map((metric) => (
                  <div
                    className="border-l-2 border-primary-100 pl-2"
                    key={metric}
                  >
                    <dt className="text-slate-600">{metricLabels[metric]}</dt>
                    <dd className="font-semibold tabular-nums text-slate-900">
                      {peso(selected.values[metric])}
                    </dd>
                  </div>
                ))}
              </dl>
              {selected.revenueIncludesTransfers === true && (
                <p className="mt-4 text-sm text-slate-600">
                  BetterGov marks this year’s revenue as including transfers.
                  Compare across years with care.
                </p>
              )}
              {year === 2004 && (
                <p className="mt-4 text-sm text-slate-600">
                  The unusually low 2004 figures appear in the source report.
                  The comparison alone does not explain the change.
                </p>
              )}
              <div className="mt-3">
                <ReportLink
                  source={selected.source}
                  label="Open financial report"
                />
              </div>
            </>
          ) : (
            <p className="mt-2 text-slate-600">
              The snapshot has no Bacolod financial record for this year. Choose
              another year to see reported figures.
            </p>
          )}
        </section>

        <section className={panel} aria-labelledby={`${id}-audit`}>
          <h3 id={`${id}-audit`} className="text-xl font-bold text-slate-950">
            {year} COA audit opinion
          </h3>
          {audit ? (
            <>
              <p className="mt-3 w-fit rounded-full bg-slate-100 px-3 py-1 text-sm font-bold text-slate-900">
                {audit.opinion}
              </p>
              {audit.opinion === 'Qualified' && (
                <p className="mt-3 max-w-3xl text-slate-600">
                  COA identified significant issues or could not get enough
                  evidence on specific parts of the financial statements. The
                  qualification is about the statements; it does not by itself
                  establish fraud.
                </p>
              )}
              <ReportLink source={audit.source} label="Open audit opinion" />
              {audit.findings.length > 0 ? (
                <details
                  key={year}
                  className="mt-2 rounded-xl border border-slate-200 p-3 sm:p-4"
                >
                  <summary className="cursor-pointer py-2 font-semibold text-primary-700">
                    Read {audit.findings.length} listed audit{' '}
                    {audit.findings.length === 1 ? 'item' : 'items'}
                  </summary>
                  <p className="mt-2 text-sm text-slate-600">
                    BetterGov extracts these items from the COA report. Amounts
                    may describe different or overlapping issues and should not
                    be added together.
                  </p>
                  <ol className="mt-3 list-decimal space-y-3 pl-5">
                    {audit.findings.map((finding, index) => (
                      <li
                        key={index}
                        className="border-b border-slate-100 pb-2 last:border-0"
                      >
                        {finding.category && (
                          <p className="mb-1 text-sm font-semibold text-slate-800">
                            {finding.category}
                          </p>
                        )}
                        <p className="leading-7 text-slate-700">
                          {finding.text}
                        </p>
                        <ReportLink
                          source={{
                            ...audit.source,
                            page: finding.page ?? audit.source.page,
                          }}
                          label={
                            finding.page
                              ? 'Read this item in the report'
                              : 'Open audit opinion'
                          }
                        />
                      </li>
                    ))}
                  </ol>
                </details>
              ) : (
                <p className="text-sm text-slate-600">
                  No itemized findings are available in this snapshot for this
                  opinion. That does not mean the report had no findings.
                </p>
              )}
            </>
          ) : (
            <p className="mt-2 text-slate-600">
              No Bacolod audit opinion is listed for this year in the snapshot.
              That does not mean it was not audited.
            </p>
          )}
        </section>

        <FinancialTrend year={year} />

        <section className={panel} aria-labelledby={`${id}-sources`}>
          <h3 id={`${id}-sources`} className="text-xl font-bold text-slate-950">
            Sources and coverage
          </h3>
          <p className="mt-2 text-slate-600">
            Data comes from COA Annual Financial Reports via BetterGov’s public
            API. This page uses a saved copy fetched on{' '}
            {new Date(data.retrievedAt).toLocaleDateString('en-PH', {
              dateStyle: 'long',
              timeZone: 'Asia/Manila',
            })}
            . Source links open the page indexed by BetterGov; earlier volumes
            can split related figures across several tables.
          </p>
          <div className="mt-2 flex flex-wrap gap-x-5">
            <a href={AUDIT_PROFILE} className={sourceLink}>
              Full Bacolod profile and barangay aggregates
            </a>
            <a href={AUDIT_METHODOLOGY} className={sourceLink}>
              BetterGov methodology
            </a>
            <a href={AUDIT_API} className={sourceLink}>
              Source API (JSON)
            </a>
          </div>
        </section>
      </div>
    </section>
  );
}
