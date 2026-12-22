import type { GetServerSideProps } from 'next';

// robots.txt, sitemap.xml, security.txt and the web manifest are routes rather
// than static files because each needs the domain or name from content. They
// share one shape: a cacheable document for GET and HEAD, 405 for the rest.
export function textRoute(contentType: string, body: () => string): GetServerSideProps {
    return async ({ req, res }) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') {
            res.statusCode = 405;
            res.setHeader('Allow', 'GET, HEAD');
            res.end();
            return { props: {} };
        }

        // Built first: if content is broken this throws before headers are set.
        const text = body();
        res.setHeader('Content-Type', `${contentType}; charset=utf-8`);
        res.setHeader('Cache-Control', 'public, max-age=3600');
        res.end(text);
        return { props: {} };
    };
}

export function originOf(url: string): string {
    return url.replace(/\/$/, '');
}
