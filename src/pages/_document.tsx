import { Html, Head, Main, NextScript } from 'next/document';
import { IS_PREVIEW, publicPath } from '@/lib/deployment';
import { THEME_SCRIPT } from '@config/themeScript';

export default function Document() {
    return (
        <Html lang='en'>
            <Head>
                {/* Resolves the stored theme onto <html> before first paint.
                    Allowed by an explicit CSP hash, not 'unsafe-inline'. See
                    config/csp.js. */}
                <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
                <link rel='icon' href={publicPath('/favicon.ico')} sizes='any' />
                <link rel='icon' type='image/png' sizes='32x32' href={publicPath('/favicon-32x32.png')} />
                <link rel='apple-touch-icon' href={publicPath('/apple-touch-icon.png')} />
                {/* The manifest is a server route, which the preview lacks. */}
                {!IS_PREVIEW && <link rel='manifest' href='/site.webmanifest' />}
            </Head>
            <body>
                <Main />
                <NextScript />
            </body>
        </Html>
    );
}
