import { getSiteContent } from '@/lib/content';
import { originOf, textRoute } from '@/lib/textRoute';

export const getServerSideProps = textRoute('text/plain', () => {
    return [
        'User-agent: *',
        'Allow: /',
        'Disallow: /api/',
        '',
        `Sitemap: ${originOf(getSiteContent().url)}/sitemap.xml`,
        '',
    ].join('\n');
});

// Never rendered: getServerSideProps writes the response directly.
export default function Robots() {
    return null;
}
