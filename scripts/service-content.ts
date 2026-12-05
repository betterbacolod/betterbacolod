import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';
import type { CategoryData, CategoryIndexData } from '../src/data/yamlLoader';
import { serviceDocumentMetadata } from '../src/lib/serviceDocument';

export function readServiceContent() {
  const { categories } = yaml.load(
    readFileSync('src/data/services.yaml', 'utf8'),
  ) as CategoryData;
  const seen = new Set<string>();
  return categories.map((category) => {
    const directory = `content/services/${category.slug}`;
    const { pages } = yaml.load(
      readFileSync(`${directory}/index.yaml`, 'utf8'),
    ) as CategoryIndexData;
    return {
      ...category,
      pages: pages.map((item) => {
        if (seen.has(item.slug)) {
          throw new Error(`Duplicate service document slug: ${item.slug}`);
        }
        seen.add(item.slug);
        const markdown = readFileSync(`${directory}/${item.slug}.md`, 'utf8');
        return {
          ...item,
          markdown,
          meta: serviceDocumentMetadata(markdown, item.slug, item.description),
        };
      }),
    };
  });
}
