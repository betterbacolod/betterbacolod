export const serviceDocumentPath = (slug: string) => `/${slug}`;

export function serviceDocumentMetadata(
  content: string,
  slug: string,
  fallbackDescription?: string,
) {
  const title = content.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? slug;
  const firstParagraph = content
    .match(/^#[\t ]+[^\r\n]+\r?\n\r?\n(.+?)(?:\r?\n\r?\n|$)/s)?.[1]
    ?.replace(/^>\s*/, '')
    .trim();
  const description =
    fallbackDescription ||
    firstParagraph ||
    `Bacolod City government service information for ${slug}`;
  return { title, description, url: serviceDocumentPath(slug) };
}
