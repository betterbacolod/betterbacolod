import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import energyData from '../src/data/energy/electric-grid.json';
import { feederCoverageSource } from '../src/data/energy/feederCoverage';
import { seoGuides } from '../src/data/seoGuides';
import { pageStructuredData, siteMetadata } from '../src/data/siteMetadata';
import audits from '../src/data/transparency/bacolod-audits.json';
import { AUDIT_PROFILE } from '../src/features/transparency/city-finances/data';
import FuelReportSummary from '../src/features/transparency/components/FuelReportSummary';
import type { BudgetSnapshot } from '../src/features/transparency/department-budgets/data';
import {
  departmentBudgetsMetadata,
  departmentBudgetsStructuredData,
} from '../src/features/transparency/department-budgets/metadata';
import { renderNationalProjectsHtml } from './national-projects-seo';
import { escapeHtml, readSpaTemplate, renderPageHtml } from './page-seo';
import type { readServiceContent } from './service-content';
import { renderServiceMarkdown } from './service-seo';

const main = (body: string) =>
  `<main style="max-width:960px;margin:32px auto;padding:24px;font-family:Arial,sans-serif;line-height:1.6;color:#0f172a"><nav aria-label="Main"><a href="/">BetterBacolod</a> · <a href="/services">Services</a> · <a href="/government">Government</a> · <a href="/transparency">Transparency</a></nav>${body}</main>`;

const link = (href: string, label: string) =>
  `<a href="${escapeHtml(href)}">${escapeHtml(label)}</a>`;
const list = (items: string[]) =>
  `<ul>${items.map((item) => `<li>${item}</li>`).join('')}</ul>`;

export function renderDepartmentBudgetsHtml(
  template: string,
  snapshot: BudgetSnapshot,
) {
  const meta = departmentBudgetsMetadata;
  return renderPageHtml(
    template,
    meta,
    main(`<h1>Where would department funding go?</h1><p>${escapeHtml(meta.description)}</p>
    <p>Proposed FY2027 funding, not actual spending or an enacted final budget. This saved comparison is under citizen review. Check source documents before citing amounts.</p>
    <p>Source built ${escapeHtml(snapshot.builtAt)}. Snapshot retrieved ${escapeHtml(snapshot.retrievedAt)}.</p>
    <h2>What is covered?</h2><ul><li>DepEd division-office entries labelled Division of Bacolod City within NIR, with included school breakdowns.</li><li>DepEd, DOH, and DSWD entries explicitly identified as Negros Island Region, not separate Bacolod allocations.</li><li>National department and agency new appropriations. Automatic appropriations are outside the House comparison.</li></ul>
    <p>The page compares the Executive National Expenditure Program with House Bill 10858, third reading. Parent and school amounts must not be added together.</p>
    <p><a href="/data/department-budgets-2027.json">Download the saved JSON dataset, source URLs, and SHA-256 hashes</a>.</p>
    <p>Sources: <a href="https://www.dbm.gov.ph/index.php/2027/national-expenditure-program-fy-2027">Official DBM FY2027 NEP</a>; <a href="https://budget.bettergov.ph/hgab/2027/sources">BetterGov source documents and methodology</a>.</p>
    <p><a href="/transparency/national-projects">Explore proposed DPWH projects separately</a>. Enable JavaScript to filter activities, offices, and schools.</p>`),
    departmentBudgetsStructuredData(snapshot),
  );
}

export function writeSiteSeoHtml(
  services: ReturnType<typeof readServiceContent>,
) {
  const template = readSpaTemplate();
  const noindex = (html: string) =>
    html.replace(
      '</head>',
      '<meta name="robots" content="noindex" />\n</head>',
    );
  writeFileSync('dist/spa.html', noindex(template));
  const paths = new Set<string>();
  const write = (path: string, html: string) => {
    if (paths.has(path)) throw new Error(`Duplicate SEO route: ${path}`);
    paths.add(path);
    const target = path === '/' ? 'dist/index.html' : `dist${path}.html`;
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, html);
  };
  const page = (
    url: string,
    title: string,
    description: string,
    body: string,
  ) =>
    renderPageHtml(
      template,
      { title, description, url },
      main(
        `<h1>${escapeHtml(title)}</h1><p>${escapeHtml(description)}</p>${body}`,
      ),
      pageStructuredData(url, title, description),
    );
  write(
    '/',
    renderPageHtml(
      template,
      { description: siteMetadata.description, url: '/' },
      main(
        `<h1>Bacolod City services and public data</h1><p>${escapeHtml(siteMetadata.description)}</p><p>BetterBacolod is an independent civic information project, not an official government website.</p><h2>Explore BetterBacolod</h2><ul><li><a href="/services">Public service guides</a></li><li><a href="/government">City government and barangay information</a></li><li><a href="/energy">Energy data</a></li><li><a href="/transparency">Budgets, fuel prices, and public projects</a></li><li><a href="/transparency/department-budgets">2027 department budget proposals</a></li><li><a href="/transparency/national-projects">2027 NIR DPWH project comparisons</a></li></ul><h2>Bacolod guides</h2><ul>${seoGuides.map((guide) => `<li><a href="${guide.path}">${escapeHtml(guide.title)}</a></li>`).join('')}</ul>`,
      ),
    ),
  );
  const transparencyDescription =
    'Explore Bacolod City budgets, financial reports and COA audits, DOE fuel prices, public projects, and procurement.';
  write(
    '/transparency',
    renderPageHtml(
      template,
      {
        title: 'Bacolod Transparency Data',
        description: transparencyDescription,
        url: '/transparency',
      },
      main(
        `<h1>Transparency</h1><p>${transparencyDescription}</p>
        <h2>Bacolod City Budget</h2><p>Annual Budget Reports for 2022–2025 cover the city’s proposed budgets and funding sources, not actual spending.</p>
        <h2>Bacolod City Finances &amp; COA Audits</h2><p>Compare reported city revenue, expenses, assets, liabilities, cash flow, and Commission on Audit opinions. The financial dataset covers ${audits.financials.length} available reporting years from ${audits.financials[0].year} to ${audits.financials.at(-1)?.year}, with gaps. Source: ${link(AUDIT_PROFILE, 'BetterGov’s Bacolod City COA records')}.</p>
        <h2>Other public data</h2><ul><li><a href="/transparency/department-budgets">2027 Department Budgets: DepEd, DOH, and DSWD</a></li><li><a href="/transparency/national-projects">2027 DPWH National Projects in Bacolod and NIR</a></li><li><a href="/bacolod-fuel-prices">Bacolod DOE fuel price reports</a></li></ul>
        <p>Open the interactive cards for the city budget, audits, flood control, fuel prices, procurement, or DIME infrastructure projects.</p>`,
      ),
      pageStructuredData(
        '/transparency',
        'Bacolod Transparency Data',
        transparencyDescription,
      ),
    ),
  );
  const snapshot: BudgetSnapshot = JSON.parse(
    readFileSync('public/data/department-budgets-2027.json', 'utf8'),
  );
  write(
    departmentBudgetsMetadata.url,
    renderDepartmentBudgetsHtml(template, snapshot),
  );
  write(
    '/transparency/national-projects',
    renderNationalProjectsHtml(template),
  );

  const categories = list(
    services.map(
      (category) =>
        `${link(`/services/${category.slug}`, category.category)} — ${escapeHtml(category.description)}`,
    ),
  );
  const guides = list(seoGuides.map((guide) => link(guide.path, guide.title)));
  write(
    '/services',
    page(
      '/services',
      'Bacolod City Services',
      'Browse Bacolod City government service guides for permits, health, education, business, legal documents, transport, social welfare, and more.',
      `<h2>Service categories</h2>${categories}<h2>Local guides</h2>${guides}`,
    ),
  );
  write(
    '/government',
    page(
      '/government',
      'Bacolod City Government',
      'Find Bacolod City government officials, departments, barangays, and local office information on BetterBacolod.',
      `<h2>City directories</h2>${list([
        link('/government?section=officials', 'City officials'),
        link('/government?section=departments', 'City departments'),
        link('/government?section=barangays', 'Barangay directory'),
        link('/bacolod-barangays', 'Bacolod barangay guide'),
      ])}<p>For official public notices and contacts, visit ${link('https://bacolodcity.gov.ph/', 'the Bacolod City government website')}.</p>`,
    ),
  );
  const { stats } = energyData;
  const mw = (value: number) => `${value.toLocaleString('en-PH')} MW`;
  write(
    '/energy',
    page(
      '/energy',
      'Bacolod Energy, Feeder Coverage, and NIR Power Plants',
      'Track Visayas grid demand, Negros Island Region power plant capacity, and searchable Negros Power feeder area coverage on BetterBacolod.',
      `<h2>Visayas grid and Negros Island Region power generation</h2>
    <dl><dt>Visayas system peak demand in 2025</dt><dd>${mw(stats.visayasDemand2025Mw)}</dd><dt>NIR grid-connected facilities in the May 2026 DOE inventory</dt><dd>${stats.nirFacilities}</dd><dt>Installed capacity</dt><dd>${mw(stats.nirInstalledMw)}</dd><dt>Dependable capacity</dt><dd>${mw(stats.nirDependableMw)}</dd></dl>
    <h2>Negros Power feeder coverage</h2><p>Look up feeders by name, line, or covered area. This directory is not a live outage map.</p>
    <h2>Sources</h2>${list([...energyData.source.articles, ...energyData.source.documents].map((source) => link(source.url, source.title)).concat(link(feederCoverageSource.url, feederCoverageSource.name)))}`,
    ),
  );
  write(
    '/about',
    page(
      '/about',
      'About Bacolod City and BetterBacolod',
      "Learn about Bacolod City, the City of Smiles, and BetterBacolod's independent civic information project for local services and public data.",
      `<h2>About the project</h2><p>BetterBacolod helps residents find local services and understand public data. It is not an official government website.</p><p>For official services and emergency contacts, use ${link('https://bacolodcity.gov.ph/', 'Bacolod City’s official website')} or ${link('https://bacolodcity.gov.ph/hotlines/', 'its emergency hotline directory')}.</p>`,
    ),
  );
  write(
    '/sitemap',
    page(
      '/sitemap',
      'Sitemap',
      'Complete sitemap of BetterBacolod pages, Bacolod City service categories, and local guides.',
      `<h2>Main pages</h2>${list(['/services', '/government', '/energy', '/transparency', '/transparency/national-projects', '/transparency/department-budgets', '/about'].map((path) => link(path, path.split('/').at(-1)!.replaceAll('-', ' '))))}<h2>Services</h2>${categories}<h2>Bacolod guides</h2>${guides}`,
    ),
  );
  for (const category of services) {
    const url = `/services/${category.slug}`;
    write(
      url,
      page(
        url,
        `Bacolod ${category.category}`,
        `${category.description} Find Bacolod City service guides, requirements, and related local information.`,
        `<h2>Service guides</h2>${list(category.pages.map((item) => `${link(item.meta.url, item.name)} — ${escapeHtml(item.meta.description)}`))}`,
      ),
    );
    for (const item of category.pages) {
      const html = renderPageHtml(
        template,
        item.meta,
        main(
          `<p>${link(url, category.category)}</p>${renderServiceMarkdown(item.markdown)}`,
        ),
      );
      write(item.meta.url, html);
      // Existing category-prefixed article links remain valid, with the same canonical.
      write(`/${category.slug}${item.meta.url}`, html);
    }
  }
  for (const guide of seoGuides) {
    write(
      guide.path,
      renderPageHtml(
        template,
        { ...guide, url: guide.path },
        main(
          `<h1>${escapeHtml(guide.heading)}</h1><p>${escapeHtml(guide.intro)}</p>${guide.path === '/bacolod-fuel-prices' ? renderToStaticMarkup(createElement(FuelReportSummary)) : ''}<h2>Service guides</h2><ul>${guide.primaryLinks.map((link) => `<li><a href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a><p>${escapeHtml(link.description)}</p></li>`).join('')}</ul><h2>Related Bacolod resources</h2><ul>${guide.relatedLinks.map((link) => `<li><a href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a></li>`).join('')}</ul>`,
        ),
        pageStructuredData(guide.path, guide.title, guide.description),
      ),
    );
  }
  write(
    '/search',
    noindex(
      page(
        '/search',
        'Search Bacolod Services',
        'Search BetterBacolod for Bacolod City services, permits, government offices, barangays, public data, and local guides.',
        `<p>Enable JavaScript to use search, or ${link('/sitemap', 'browse the sitemap')}.</p>`,
      ),
    ),
  );
  return paths;
}
