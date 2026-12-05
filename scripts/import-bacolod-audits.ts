import { createHash } from 'node:crypto';
import { renameSync, writeFileSync } from 'node:fs';
import {
  AUDIT_API,
  type AuditSnapshot,
  type Metric,
  metricLabels,
  type Source,
} from '../src/features/transparency/city-finances/data';

type RecordData = Record<string, unknown>;
function object(value: unknown): RecordData {
  if (value === null || typeof value !== 'object' || Array.isArray(value))
    throw new Error('Expected an object in BetterGov response');
  return value as RecordData;
}

function string(value: unknown) {
  if (typeof value !== 'string' || !value.trim())
    throw new Error('Missing source text');
  return value;
}

function integer(value: unknown) {
  if (typeof value !== 'number' || !Number.isSafeInteger(value))
    throw new Error('Expected a safe integer from BetterGov');
  return value;
}

function validPage(value: unknown) {
  const page = integer(value);
  if (page < 1) throw new Error('Invalid PDF page');
  return page;
}

function report(row: RecordData, year: number): Source {
  const file = string(row.sourceFile);
  if (!new RegExp(`^${year}_Volume_[IVX]+(?:-[A-Z])?\\.pdf$`).test(file))
    throw new Error(`Unexpected COA archive filename: ${file}`);
  return { file, page: validPage(row.sourcePage) };
}

function records(value: unknown) {
  if (!Array.isArray(value))
    throw new Error('Expected an array in BetterGov response');
  return value.map(object);
}

function uniqueYears<T extends { year: number }>(rows: T[]) {
  if (new Set(rows.map((row) => row.year)).size !== rows.length)
    throw new Error('Duplicate Bacolod year');
  if (
    rows.some(({ year }) => year < 2002 || year > new Date().getUTCFullYear())
  )
    throw new Error('Unexpected year outside Bacolod reporting range');
  return rows.sort((a, b) => a.year - b.year);
}

export function makeSnapshot(raw: string, retrievedAt: string): AuditSnapshot {
  const { data, meta } = object(JSON.parse(raw));
  const {
    profile,
    timeline_financials,
    audit_opinions,
    reconstructed_statement,
  } = object(data);
  const entity = object(profile);
  const upstream = object(meta);
  if (
    entity.slug !== 'city-bacolod-negros-occidental' ||
    entity.psgc !== '1830200000' ||
    entity.type !== 'city' ||
    entity.name !== 'Bacolod' ||
    upstream.slug !== entity.slug
  )
    throw new Error(
      'Unexpected entity: expected Bacolod City, PSGC 1830200000',
    );
  if (!string(upstream.disclaimer).includes('exact Philippine Pesos (PHP)'))
    throw new Error('Upstream amount units changed');

  const financials = uniqueYears(
    records(timeline_financials)
      .filter((row) => {
        if (![0, 1, true, false].includes(row.submitted as number | boolean))
          throw new Error('Unexpected financial submission status');
        return row.submitted === 1 || row.submitted === true;
      })
      .map((row) => {
        const year = integer(row.fy);
        const values = {} as Record<Metric, number | null>;
        for (const metric of Object.keys(metricLabels) as Metric[])
          values[metric] = row[metric] === null ? null : integer(row[metric]);
        if (
          ![0, 1, false, true, null].includes(
            row.revInclTransfers as number | boolean | null,
          )
        )
          throw new Error('Unexpected revenue transfer flag');
        return {
          year,
          standard: string(row.std),
          source: report(row, year),
          values,
          revenueIncludesTransfers:
            row.revInclTransfers === null
              ? null
              : Boolean(row.revInclTransfers),
        };
      }),
  );

  const latest = financials.at(-1);
  const statement = object(reconstructed_statement);
  if (
    !latest ||
    latest.year !== statement.fiscal_year ||
    latest.year !== upstream.inspected_year
  )
    throw new Error('Latest timeline and inspected statement years differ');
  const position = object(statement.statement_of_financial_position);
  const performance = object(statement.statement_of_financial_performance);
  const cash = object(statement.statement_of_cash_flows);
  const statementValues: Record<Metric, unknown> = {
    assets: position.assets_php,
    liabilities: position.liabilities_php,
    equity: position.equity_php,
    revenue: performance.revenue_php,
    expenses: performance.expenses_php,
    surplus: performance.surplus_deficit_php,
    netCf: cash.net_cash_flow_php,
    cashBeg: cash.cash_beginning_php,
    cashEnd: cash.cash_ending_php,
  };
  if (
    Object.entries(latest.values).some(
      ([metric, value]) => value !== statementValues[metric as Metric],
    )
  )
    throw new Error(
      'Latest reconstructed statement does not match the timeline',
    );

  const opinions = uniqueYears(
    records(audit_opinions).map((row) => {
      const year = integer(row.fy);
      const findings = records(row.findings).map((finding) => ({
        category:
          typeof finding.cat === 'string' && finding.cat.trim()
            ? finding.cat
            : null,
        text: string(finding.text),
        page: finding.pg == null ? null : validPage(finding.pg),
      }));
      return {
        year,
        opinion: string(row.opinion),
        source: report(row, year),
        findings,
      };
    }),
  );
  if (!opinions.length) throw new Error('Bacolod audit opinions are missing');

  return {
    schema: 1,
    entity: { name: 'Bacolod City', slug: entity.slug, psgc: entity.psgc },
    currency: 'PHP',
    retrievedAt,
    source: AUDIT_API,
    sourceSha256: createHash('sha256').update(raw).digest('hex'),
    financials,
    opinions,
  };
}

async function main() {
  const response = await fetch(AUDIT_API, {
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok)
    throw new Error(`BetterGov returned HTTP ${response.status}`);
  const snapshot = makeSnapshot(
    await response.text(),
    new Date().toISOString(),
  );
  const output = 'src/data/transparency/bacolod-audits.json';
  writeFileSync(`${output}.tmp`, `${JSON.stringify(snapshot, null, 2)}\n`);
  renameSync(`${output}.tmp`, output);
  console.log(
    `Imported ${snapshot.financials.length} financial years and ${snapshot.opinions.length} audit opinions.`,
  );
}

if (import.meta.main) await main();
