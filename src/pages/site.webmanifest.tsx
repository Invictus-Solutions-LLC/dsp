import { getSiteContent } from '@/lib/content';
import { textRoute } from '@/lib/textRoute';

export const getServerSideProps = textRoute('application/manifest+json', () => {
    const { name, shortName, description } = getSiteContent();
    return JSON.stringify({
        name,
        short_name: shortName,
        description,
        start_url: '/',
        display: 'browser',
        // --color-bg in the light theme (globals.css).
        background_color: '#F1F5FA',
        theme_color: '#F1F5FA',
        icons: [
            { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
    }, null, 2);
});

// Never rendered: getServerSideProps writes the response directly.
export default function Manifest() {
    return null;
}
