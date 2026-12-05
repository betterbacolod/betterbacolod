import { useId, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import fuelData from '../../../data/transparency/fuel-prices.json';
import { trendStartDate } from './fuelTrend';

export const FUEL_COLORS: Record<string, string> = {
  'Gasoline RON 91': '#0ea5e9',
  'Gasoline RON 95': '#10b981',
  'Gasoline RON 97': '#f59e0b',
  'Gasoline RON 100': '#ef4444',
  Diesel: '#6366f1',
  'Diesel Plus': '#a855f7',
  Kerosene: '#ec4899',
};

const monthNames = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
const formatWeekLabel = (isoDate: string) => {
  const [, m, d] = isoDate.split('-');
  return `${monthNames[Number(m) - 1]} ${Number(d)}`;
};

const ranges = [
  { label: '3 months', value: 3 },
  { label: '6 months', value: 6 },
  { label: 'All history', value: null },
] as const;

const dateLabel = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

function buildTrend() {
  const fuelTypes = fuelData.filters.fuelTypes;
  const weeks = new Set(fuelData.filters.weeks);
  const oldest = fuelData.filters.weeks.at(-1);
  if (oldest) {
    for (
      const day = new Date(`${oldest}T00:00:00Z`);
      day.toISOString().slice(0, 10) <= fuelData.stats.latestWeek;
      day.setUTCDate(day.getUTCDate() + 7)
    )
      weeks.add(day.toISOString().slice(0, 10));
  }
  const observed = new Map(
    fuelData.snapshots
      .filter((snapshot) => !snapshot.stale)
      .map((snapshot) => [
        `${snapshot.date}:${snapshot.fuelType}`,
        snapshot.priceAvg,
      ]),
  );

  return [...weeks].sort().map((week) => {
    const row: Record<string, number | string | null> & { week: string } = {
      week,
      label: formatWeekLabel(week),
    };
    for (const type of fuelTypes) {
      row[type] = observed.get(`${week}:${type}`) ?? null;
    }
    return row;
  });
}

const fullTrend = buildTrend();

export default function FuelPricesChart() {
  const [range, setRange] = useState<(typeof ranges)[number]['value']>(3);
  const chartId = useId();
  const fuelTypes = fuelData.filters.fuelTypes;
  const windowStart =
    range === null ? '' : trendStartDate(fuelData.stats.latestWeek, range);
  const trendData = fullTrend.filter((row) => row.week >= windowStart);
  const firstWeek = trendData[0]?.week;
  const lastWeek = trendData.at(-1)?.week;
  return (
    <div className="relative bg-gradient-to-br from-white via-white to-primary-50/30 p-4 sm:p-5 rounded-xl border border-gray-200 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div
          aria-label="Fuel price chart range"
          role="group"
          className="inline-flex flex-wrap gap-1"
        >
          {ranges.map(({ label, value }) => (
            <button
              key={label}
              type="button"
              aria-pressed={range === value}
              className="min-h-10 rounded-md border border-gray-200 bg-white px-2.5 text-xs font-medium text-gray-700 hover:bg-primary-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 aria-pressed:border-primary-300 aria-pressed:bg-primary-50 aria-pressed:text-primary-800"
              onClick={() => setRange(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="text-xs text-gray-600 tabular-nums">
          {firstWeek &&
            lastWeek &&
            dateLabel.formatRange(new Date(firstWeek), new Date(lastWeek))}
        </p>
      </div>
      <div className="h-[260px] sm:h-[320px] w-full text-xs">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={trendData}
            margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
          >
            <defs>
              {fuelTypes.map((type) => {
                const id = `${chartId}-${type.replace(/\s+/g, '-')}`;
                return (
                  <linearGradient key={id} id={id} x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor={FUEL_COLORS[type] ?? '#6b7280'}
                      stopOpacity={0.2}
                    />
                    <stop
                      offset="100%"
                      stopColor={FUEL_COLORS[type] ?? '#6b7280'}
                      stopOpacity={0}
                    />
                  </linearGradient>
                );
              })}
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e5e7eb"
            />
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#6b7280', fontSize: 11 }}
              dy={6}
              interval="preserveStartEnd"
              minTickGap={24}
            />
            <YAxis
              domain={['dataMin - 2', 'dataMax + 2']}
              tickFormatter={(value: number) => `₱${value.toFixed(0)}`}
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#6b7280', fontSize: 11 }}
              width={44}
            />
            <Tooltip
              contentStyle={{
                borderRadius: '10px',
                border: '1px solid #e5e7eb',
                boxShadow: '0 8px 24px -8px rgb(0 0 0 / 0.15)',
                fontSize: '12px',
              }}
              labelStyle={{ fontWeight: 600, marginBottom: 2 }}
              formatter={(value, name) => [
                typeof value === 'number'
                  ? `₱${value.toFixed(2)}`
                  : 'Not reported',
                String(name),
              ]}
            />
            <Legend
              verticalAlign="bottom"
              height={32}
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: '11px', paddingTop: 4 }}
            />
            {fuelTypes.map((type) => {
              const color = FUEL_COLORS[type] ?? '#6b7280';
              const id = `${chartId}-${type.replace(/\s+/g, '-')}`;
              return (
                <Area
                  key={type}
                  type="monotone"
                  dataKey={type}
                  stroke={color}
                  strokeWidth={2}
                  fill={`url(#${id})`}
                  fillOpacity={1}
                  dot={false}
                  connectNulls={false}
                  activeDot={{ r: 4, strokeWidth: 2, stroke: '#fff' }}
                />
              );
            })}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
