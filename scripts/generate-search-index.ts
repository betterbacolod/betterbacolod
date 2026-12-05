import { writeFileSync } from 'node:fs';
import { create, insert, save } from '@orama/orama';
import { seoGuides } from '../src/data/seoGuides';
import { siteMetadata } from '../src/data/siteMetadata';
import {
  CITY_FINANCES_DESCRIPTION,
  CITY_FINANCES_TITLE,
} from '../src/features/transparency/city-finances/data';
import { readServiceContent } from './service-content';
import { writeSiteSeoHtml } from './site-seo';

const schema = {
  title: 'string',
  description: 'string',
  content: 'string',
  url: 'string',
  category: 'string',
  type: 'string',
} as const;

async function generateSearchIndex() {
  console.log('🔍 Generating search index...');

  const db = await create({ schema });

  const categories = readServiceContent();
  let indexed = 0;

  // Index service categories
  for (const cat of categories) {
    await insert(db, {
      title: cat.category,
      description: cat.description,
      content: `${cat.category} ${cat.description}`,
      url: `/services/${cat.slug}`,
      category: cat.category,
      type: 'service',
    });
    for (const item of cat.pages) {
      await insert(db, {
        title: item.meta.title,
        description: item.meta.description,
        content: item.markdown.substring(0, 2000),
        url: item.meta.url,
        category: cat.category,
        type: 'page',
      });
      indexed++;
    }
  }

  // Index main pages
  const pages = [
    {
      title: CITY_FINANCES_TITLE,
      description: CITY_FINANCES_DESCRIPTION,
      content:
        'Bacolod City annual financial report audit opinion Commission on Audit COA reported actual revenue expenses assets liabilities equity cash flow audit findings city finance BetterGov',
      url: '/transparency',
      category: 'Transparency',
      type: 'page',
    },
    {
      title: '2027 Department Budgets: Bacolod & NIR',
      description:
        'Explore proposed DepEd, DOH, and DSWD budgets, with Bacolod division and NIR entries and source documents',
      content:
        'DepEd education school Bacolod division NIR Negros Island Region DOH health DSWD social welfare department budget 2027 NEP House bill proposal MOOE personnel source',
      url: '/transparency/department-budgets',
      category: 'Transparency',
      type: 'page',
    },
    {
      title: '2027 National Projects in Bacolod & NIR',
      description:
        'Compare live DPWH Executive and House budget proposals across Negros Island Region',
      content:
        'national projects NIR Negros Occidental Oriental Siquijor Bacolod DPWH NEP House FY2027 infrastructure roads drainage proposed budget',
      url: '/transparency/national-projects',
      category: 'Transparency',
      type: 'page',
    },
    {
      title: 'Government',
      description: 'City officials, departments, and 61 barangays',
      content:
        'mayor vice mayor councilor officials government departments barangay',
      url: '/government',
      category: 'Government',
      type: 'page',
    },
    {
      title: 'Energy',
      description:
        'Visayas grid demand, NIR power plant capacity, and Negros Power feeder coverage',
      content:
        'energy electricity power Visayas grid demand Negros Island Region NIR power plants DOE installed dependable capacity Negros Power feeder coverage feeder area Bacolod barangay Hilangban Burgos Reclamation Sum-ag Murcia Panaogao Talisay Mt View Lopez Alijis Asdes Gonzaga HF BF RF SF MuF PF TF MF LF AF AGF',
      url: '/energy',
      category: 'Energy',
      type: 'page',
    },
    {
      title: 'Transparency',
      description: 'Flood control projects, budget, procurement data',
      content: 'flood drainage dpwh infrastructure project budget transparency',
      url: '/transparency',
      category: 'Transparency',
      type: 'page',
    },
    {
      title: 'Fuel Price Watch',
      description: 'Weekly DOE retail fuel prices in Bacolod City',
      content:
        'fuel prices gas gasoline diesel kerosene petroleum DOE pump price weekly Bacolod RON 91 95 97',
      url: '/transparency',
      category: 'Transparency',
      type: 'page',
    },
  ];

  for (const page of pages) {
    await insert(db, page);
  }

  for (const guide of seoGuides) {
    await insert(db, {
      title: guide.title,
      description: guide.description,
      content: `${guide.heading} ${guide.intro} ${guide.primaryLinks
        .map((link) => `${link.label} ${link.description}`)
        .join(' ')}`,
      url: guide.path,
      category: 'Bacolod Guides',
      type: 'guide',
    });
  }

  // Save index to dist (after vite build)
  const index = await save(db);
  writeFileSync('dist/search-index.json', JSON.stringify(index));
  const canonicalPaths = [
    '/',
    '/services',
    '/energy',
    '/government',
    '/transparency',
    '/transparency/national-projects',
    '/transparency/department-budgets',
    '/about',
    '/sitemap',
    ...seoGuides.map((guide) => guide.path),
    ...categories.flatMap((category) => [
      `/services/${category.slug}`,
      ...category.pages.map((item) => item.meta.url),
    ]),
  ];
  const htmlPaths = writeSiteSeoHtml(categories);
  for (const path of canonicalPaths) {
    if (!htmlPaths.has(path)) throw new Error(`Missing SEO HTML for ${path}`);
  }
  writeFileSync('dist/sitemap.xml', buildSitemap(canonicalPaths));

  console.log(
    `✅ Indexed ${indexed} pages + ${categories.length} categories + ${seoGuides.length} guides; generated ${canonicalPaths.length} canonical HTML pages`,
  );
}

generateSearchIndex().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

function buildSitemap(paths: string[]) {
  const body = paths
    .map((path) => `  <url><loc>${siteMetadata.url}${path}</loc></url>`)
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}
