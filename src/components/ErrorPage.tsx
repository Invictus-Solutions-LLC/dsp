import React from 'react';
import Head from 'next/head';

type Props = { title: string; heading: string; text: string };

// Shared by 404 and 500. Those pages are prerendered at build time, before any
// content is mounted, so nothing here may depend on content/*.json.
function ErrorPage({ title, heading, text }: Props) {
    return (
        <>
            <Head>
                <title>{title}</title>
                <meta name='robots' content='noindex' />
            </Head>
            <main className='container-page flex min-h-dvh flex-col justify-center py-16'>
                <div aria-hidden='true' className='swatch flex h-16 w-full max-w-md overflow-hidden rounded-lg'>
                    <span className='flex-[3] bg-[#5B8FC0]' />
                    <span className='flex-1 bg-[#FFFFFF]' />
                    <span className='flex-1 bg-[#F0B43C]' />
                </div>
                <h1 className='mt-8 text-4xl font-bold tracking-tight md:text-5xl'>{heading}</h1>
                <p className='mt-4 max-w-[50ch] text-lg leading-relaxed text-muted'>{text}</p>
                {/* A full load, not next/link: after a server error only a fresh
                    document reliably recovers. */}
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                <a href='/' className='btn-primary mt-8 self-start'>Go to the homepage</a>
            </main>
        </>
    );
}

export default ErrorPage;
