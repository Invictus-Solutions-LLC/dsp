import '@/styles/globals.css';
import type { AppProps } from 'next/app';
import Head from 'next/head';
import { Bricolage_Grotesque, Figtree } from 'next/font/google';
import ErrorBoundary from '@/components/ErrorBoundary';

// Self-hosted by next/font, so the strict CSP needs no exception. latin-ext
// carries the kahakō vowels (ā ē ī ō ū) that Hawaiian place names need.
const display = Bricolage_Grotesque({ subsets: ['latin', 'latin-ext'], variable: '--font-display', display: 'swap' });
const sans = Figtree({ subsets: ['latin', 'latin-ext'], variable: '--font-sans', display: 'swap' });

export default function App({ Component, pageProps }: AppProps) {
    return (
        <div className={`${display.variable} ${sans.variable} font-sans`}>
            <Head>
                <meta name='viewport' content='width=device-width, initial-scale=1, viewport-fit=cover' />
            </Head>
            <ErrorBoundary>
                <Component {...pageProps} />
            </ErrorBoundary>
        </div>
    );
}
