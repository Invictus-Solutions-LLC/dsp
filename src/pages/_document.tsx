import { Html, Head, Main, NextScript } from 'next/document';
import { THEME_SCRIPT } from '@config/themeScript';

export default function Document() {
    return (
        <Html lang='en'>
            <Head>
                {/* Resolves the stored theme onto <html> before first paint.
                    Allowed by an explicit CSP hash, not 'unsafe-inline'. See
                    config/csp.js. */}
                <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
                <link rel='icon' href='/favicon.ico' sizes='any' />
                <link rel='icon' type='image/png' sizes='32x32' href='/favicon-32x32.png' />
                <link rel='apple-touch-icon' href='/apple-touch-icon.png' />
                <link rel='manifest' href='/site.webmanifest' />
            </Head>
            <body>
                <Main />
                <NextScript />
            </body>
        </Html>
    );
}
