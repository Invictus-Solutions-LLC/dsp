import { getSiteContent } from '@/lib/content';
import { originOf, textRoute } from '@/lib/textRoute';

const YEAR_MS = 365 * 24 * 60 * 60 * 1000;

// RFC 9116. Expires is required and clients treat an expired file as stale, so
// it is generated a year out. Rounded to midnight to stay cacheable.
export const getServerSideProps = textRoute('text/plain', () => {
    const origin = originOf(getSiteContent().url);
    const expires = new Date(Date.now() + YEAR_MS);
    expires.setUTCHours(0, 0, 0, 0);
    return [
        `Contact: ${origin}/#contact`,
        `Expires: ${expires.toISOString()}`,
        'Preferred-Languages: en',
        `Canonical: ${origin}/.well-known/security.txt`,
        '',
    ].join('\n');
});

// Never rendered: getServerSideProps writes the response directly.
export default function SecurityTxt() {
    return null;
}
