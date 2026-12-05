import { describe, expect, test } from 'bun:test';
import data from '../../src/data/transparency/bacolod-audits.json';
import {
  financialSeries,
  peso,
  sourceUrl,
} from '../../src/features/transparency/city-finances/data';
import { makeSnapshot } from '../import-bacolod-audits';

const date = '2026-12-05T00:00:00.000Z';

function fixture() {
  const row = data.financials.at(-1)!;
  const audit = data.opinions.find((item) => item.year === row.year)!;
  const v = row.values;
  const slug = data.entity.slug;
  return {
    meta: {
      slug,
      inspected_year: row.year,
      disclaimer: 'Normalized to exact Philippine Pesos (PHP).',
    },
    data: {
      profile: { slug, name: 'Bacolod', type: 'city', psgc: data.entity.psgc },
      timeline_financials: [
        {
          fy: row.year,
          submitted: 1,
          sourceFile: row.source.file,
          sourcePage: row.source.page,
          std: row.standard,
          revInclTransfers: 0,
          ...v,
        },
      ],
      audit_opinions: [
        {
          fy: audit.year,
          opinion: audit.opinion,
          sourceFile: audit.source.file,
          sourcePage: audit.source.page,
          findings: audit.findings.map((item) => ({
            cat: item.category,
            text: item.text,
            pg: item.page,
          })),
        },
      ],
      reconstructed_statement: {
        fiscal_year: row.year,
        statement_of_financial_position: {
          assets_php: v.assets,
          liabilities_php: v.liabilities,
          equity_php: v.equity,
        },
        statement_of_financial_performance: {
          revenue_php: v.revenue,
          expenses_php: v.expenses,
          surplus_deficit_php: v.surplus,
        },
        statement_of_cash_flows: {
          cash_beginning_php: v.cashBeg,
          net_cash_flow_php: v.netCf,
          cash_ending_php: v.cashEnd,
        },
      },
    },
  };
}

describe('Bacolod audit import and presentation', () => {
  test('keeps exact pesos, signed cash flow and physical PDF page numbers', () => {
    const snapshot = makeSnapshot(JSON.stringify(fixture()), date);
    const row = snapshot.financials[0];
    expect(row.values).toEqual(data.financials.at(-1)?.values);
    expect(snapshot.sourceSha256).toMatch(/^[0-9a-f]{64}$/);
    expect(sourceUrl(row.source)).toEndWith(`#page=${row.source.page}`);
    expect(peso(-1000)).toBe('-₱1,000');
  });

  test('rejects wrong LGU, wrong units, duplicates, and mismatched amounts', () => {
    const wrongCity = fixture();
    wrongCity.data.profile.psgc = '0000000000';
    expect(() => makeSnapshot(JSON.stringify(wrongCity), date)).toThrow(
      'Unexpected entity',
    );
    const wrongUnits = fixture();
    wrongUnits.meta.disclaimer = 'Thousands of pesos';
    expect(() => makeSnapshot(JSON.stringify(wrongUnits), date)).toThrow(
      'units changed',
    );
    const duplicate = fixture();
    duplicate.data.timeline_financials.push(
      duplicate.data.timeline_financials[0],
    );
    expect(() => makeSnapshot(JSON.stringify(duplicate), date)).toThrow(
      'Duplicate',
    );
    const mismatch = fixture();
    mismatch.data.timeline_financials[0].revenue = 100;
    expect(() => makeSnapshot(JSON.stringify(mismatch), date)).toThrow(
      'does not match',
    );
  });

  test('missing years and missing values are not fabricated as zero', () => {
    const trend = financialSeries(data.financials);
    expect(trend.find(({ year }) => year === 2009)).toEqual({ year: 2009 });
    expect(trend.find(({ year }) => year === 2010)).toEqual({ year: 2010 });
    expect(trend.find(({ year }) => year === 2002)?.netCf).toBeNull();
    expect(peso(undefined)).toBe('Not reported');
    expect(peso(0)).toBe('₱0');
  });

  test('the snapshot preserves the spot-checked 2025 figures and audit source', () => {
    const financial = data.financials.find((row) => row.year === 2025);
    const audit = data.opinions.find((row) => row.year === 2025);
    expect(financial?.values.revenue).toBe(3869520000);
    expect(financial?.values.expenses).toBe(3608591000);
    expect(audit?.opinion).toBe('Qualified');
    expect(audit?.findings).toHaveLength(8);
    expect(sourceUrl(audit!.source)).toEndWith('2025_Volume_II.pdf#page=246');
  });
});
