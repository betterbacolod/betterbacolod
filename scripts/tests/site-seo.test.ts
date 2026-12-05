import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { siteMetadata } from '../../src/data/siteMetadata';
import fuelData from '../../src/data/transparency/fuel-prices.json';
import FuelReportSummary from '../../src/features/transparency/components/FuelReportSummary';
import type { BudgetSnapshot } from '../../src/features/transparency/department-budgets/data';
import { renderPageHtml } from '../page-seo';
import { readServiceContent } from '../service-content';
import { renderServiceMarkdown } from '../service-seo';
import { renderDepartmentBudgetsHtml } from '../site-seo';

const template =
  '<html><head><title>Generic</title><meta data-rh="true" property="og:title" content="Generic"><meta name="description" content="Generic"></head><body><div id="root"></div><script src="/app.js"></script></body></html>';
const snapshot: BudgetSnapshot = JSON.parse(
  readFileSync('public/data/department-budgets-2027.json', 'utf8'),
);
const schemas = (html: string) =>
  Array.from(
    html.matchAll(
      /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
    ),
    (match) => JSON.parse(match[1]),
  );

describe('standard SEO and machine-readable source attribution', () => {
  test('serves useful department content, one canonical and social card without JavaScript', () => {
    const html = renderDepartmentBudgetsHtml(template, snapshot);
    expect(html.match(/<title>/g)).toHaveLength(1);
    expect(html.match(/property="og:title"/g)).toHaveLength(1);
    expect(html.match(/rel="canonical"/g)).toHaveLength(1);
    expect(html).toContain(
      'https://betterbacolod.org/transparency/department-budgets',
    );
    expect(html).toContain('not actual spending');
    expect(html).toContain('Division of Bacolod City');
    expect(html).toContain(snapshot.builtAt);
    expect(html).toContain('href="/data/department-budgets-2027.json"');
    expect(html).toContain('<script src="/app.js"></script>');
    expect(html).not.toContain('content="Generic"');
    const data = schemas(html);
    const dataset = data.find((item) => item['@type'] === 'Dataset');
    expect(dataset.dateModified).toBe(snapshot.builtAt);
    expect(dataset.distribution.encodingFormat).toBe('application/json');
    expect(dataset.isBasedOn).toHaveLength(4);
    expect(dataset.description).toContain('not a city allocation');
    expect(dataset).not.toHaveProperty('license');
    expect(data.some((item) => item['@type'] === 'WebSite')).toBe(true);
    expect(data.some((item) => item['@type'] === 'Organization')).toBe(true);
  });

  test('escapes metadata and JSON-LD without changing the parsed values', () => {
    const value = '</script><script>alert("test")</script>';
    const html = renderPageHtml(
      template,
      { title: 'A & B', description: value, url: '/safe' },
      '<main>Safe visible text</main>',
      [{ '@type': 'Thing', name: value }],
    );
    expect(html).toContain('A &amp; B');
    expect(schemas(html).find((item) => item['@type'] === 'Thing').name).toBe(
      value,
    );
    expect(html).not.toContain(value);
    expect(() =>
      renderPageHtml('<head></head>', { description: '', url: '/' }, ''),
    ).toThrow('root markup changed');
  });

  test('Vercel serves static pages by clean URL before the SPA fallback', () => {
    const config = JSON.parse(readFileSync('vercel.json', 'utf8'));
    expect(config.cleanUrls).toBe(true);
    expect(config.rewrites).toEqual([{ source: '/(.*)', destination: '/spa' }]);
    expect(siteMetadata.description).toContain('Bacolod');
  });

  test('individual service pages use catalog metadata and semantic markdown', () => {
    const hospital = readServiceContent()
      .find((category) => category.slug === 'health-services')
      ?.pages.find((item) => item.slug.startsWith('go-to-the-local-hospital'));
    expect(hospital?.meta.url).toBe(
      '/go-to-the-local-hospital-for-treatment-or-confinement',
    );
    expect(hospital?.meta.description).toBe(
      'Public and private hospital directory.',
    );
    expect(renderServiceMarkdown(hospital!.markdown)).toContain(
      '<article><h1>Hospitals in Bacolod City',
    );
    expect(
      renderServiceMarkdown('| Fuel | Price |\n| --- | --- |\n| Diesel | 1 |'),
    ).toContain('<table>');
  });

  test('fuel report includes sources and distinguishes reported ranges from missing grades', () => {
    const html = renderToStaticMarkup(createElement(FuelReportSummary));
    expect(html).toContain('visayas-pump-prices');
    expect(html).toContain('weekly observations, not live station prices');
    expect(html).toContain('<th');
    for (const grade of fuelData.filters.fuelTypes) {
      const row = html
        .split('</tr>')
        .find((row) => row.includes(`>${grade}</th>`));
      expect(row).toBeDefined();
      const current = fuelData.snapshots.some(
        (item) =>
          item.date === fuelData.lastUpdated &&
          item.fuelType === grade &&
          !item.stale,
      );
      expect(row?.includes('Not reported')).toBe(!current);
    }
  });
});
