import { getContentLastModified, getSiteContent } from '@/lib/content';
import { originOf, textRoute } from '@/lib/textRoute';

export const getServerSideProps = textRoute('application/xml', () => {
    // Omitted rather than guessed when unknown: a wrong lastmod teaches a
    // crawler to ignore the field.
    const modified = getContentLastModified();
    return [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        '  <url>',
        `    <loc>${originOf(getSiteContent().url)}/</loc>`,
        ...(modified ? [`    <lastmod>${modified.toISOString().slice(0, 10)}</lastmod>`] : []),
        '  </url>',
        '</urlset>',
        '',
    ].join('\n');
});

// Never rendered: getServerSideProps writes the response directly.
export default function Sitemap() {
    return null;
}
