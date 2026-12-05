# Search and AI-crawler visibility

The production build emits initial, readable HTML for every canonical page in
the sitemap: the main site pages, public-data hubs, budget pages, Bacolod guides,
service categories, and individual service documents.
The content is available to ordinary visitors and crawlers alike; there is no
bot-specific content or user-agent switching. React replaces the initial content
with the interactive application. Interactive data views include text describing
the data, its scope, and the source; their charts and filters still use React.

`scripts/site-seo.ts` uses shared metadata and guide content to generate initial
titles, descriptions, canonicals, social cards, and JSON-LD. The department page
publishes Dataset metadata with a JSON download, source URLs, build date, scope,
and proposal/actual-spending caveats. The public fuel guide shares its dated
price summary with the browser and identifies missing grades, without treating
older prices as current. Service pages render the same Markdown as the app.
No unverified data licence is claimed.

Vercel prioritizes existing filesystem pages over rewrites. The homepage is
emitted at `dist/index.html`; other public pages use `dist/<route>.html` and
Vercel's clean URLs. The neutral application shell at `dist/spa.html` and
the internal search page have `noindex`. Existing category-prefixed article
URLs remain valid and point to the same root article canonical. Base Open Graph
tags are marked for Helmet to manage rather than leaving duplicate generic tags
after client navigation. Filter URLs canonicalize to the unfiltered collection.

The build generates `dist/sitemap.xml` with canonical paths. It does not stamp
every page with the build date as `lastmod`: a deployment is not evidence that
each page's content changed. `public/robots.txt` continues to allow crawling and
points to that sitemap. No crawler access policy was changed.

Verification: `bun test scripts/tests`, `bun run check`, and `bun run build`.
Check the built HTML without JavaScript as well as metadata after client-side
navigation. Keep service Markdown registered in the matching category index;
the browser and build both use it. After deployment, Search Console URL inspection and
indexing reports can confirm what Google actually crawls; indexing and ranking
are not guaranteed by this implementation.

First-party guidance:

- [Google: JavaScript SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)
- [Google: AI features and your website](https://developers.google.com/search/docs/appearance/ai-features)
- [Google: Dataset structured data](https://developers.google.com/search/docs/appearance/structured-data/dataset)
- [Google: Sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [Vercel: rewrite and filesystem precedence](https://vercel.com/docs/project-configuration/vercel-json)

Google's AI search features do not require special AI text files or special
schema. This work improves readable content, source attribution, link discovery,
and standard metadata; it does not promise inclusion in AI-generated answers.
