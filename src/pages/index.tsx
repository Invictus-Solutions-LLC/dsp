import { useState } from 'react';
import Head from 'next/head';
import {
    getAreasContent,
    getClimateContent,
    getContactContent,
    getFaqContent,
    getHeroContent,
    getPalettesContent,
    getProcessContent,
    getProjectsContent,
    getServicesContent,
    getSiteContent,
} from '@/lib/content';
import { buildBusinessSchema } from '@/lib/structuredData';
import { IS_PREVIEW } from '@/lib/deployment';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import Intro from '@/components/Intro';
import PreviewNotice from '@/components/PreviewNotice';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import PaintPicker from '@/components/PaintPicker';
import Services from '@/components/Services';
import Climate from '@/components/Climate';
import Process from '@/components/Process';
import Projects from '@/components/Projects';
import Areas from '@/components/Areas';
import Faq from '@/components/Faq';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';

type Props = {
    site: SiteProps;
    hero: HeroProps;
    palettes: PalettesProps;
    services: ServicesProps;
    climate: ClimateProps;
    process: ProcessProps;
    projects: ProjectsProps;
    areas: AreasProps;
    faq: FaqProps;
    contact: ContactProps;
    businessSchema: string;
};

export default function Home({ site, hero, palettes, services, climate, process, projects, areas, faq, contact, businessSchema }: Props) {
    const [colors, setColors] = useState('');
    useSmoothScroll();

    // Short forms chosen to fit a header bar; the sections carry full headings.
    const nav = [
        { href: '#services', label: 'Services' },
        { href: '#climate', label: 'Conditions' },
        { href: '#process', label: 'Process' },
        ...(projects.projects.length > 0 ? [{ href: '#projects', label: 'Our work' }] : []),
        { href: '#areas', label: 'Service area' },
        { href: '#faq', label: 'FAQ' },
    ];

    const askAbout = ({ name, bodyName, trimName, doorName }: PaintScheme) => {
        setColors(`${name}: ${bodyName} walls, ${trimName} trim, ${doorName} door`);
    };

    const shareImage = `${site.url}${site.image}`;

    return (
        <>
            <Head>
                <title>{site.title}</title>
                <meta name='description' content={site.description} />
                <link rel='canonical' href={site.url} />
                {IS_PREVIEW && <meta name='robots' content='noindex' />}
                <meta name='theme-color' content='#F1F5FA' media='(prefers-color-scheme: light)' />
                <meta name='theme-color' content='#0A1728' media='(prefers-color-scheme: dark)' />

                <meta property='og:type' content='website' />
                <meta property='og:site_name' content={site.name} />
                <meta property='og:title' content={site.title} />
                <meta property='og:description' content={site.description} />
                <meta property='og:url' content={site.url} />
                <meta property='og:image' content={shareImage} />
                <meta property='og:image:width' content='1200' />
                <meta property='og:image:height' content='630' />
                <meta property='og:image:alt' content={site.imageAlt} />
                <meta property='og:locale' content='en_US' />
                <meta name='twitter:card' content='summary_large_image' />

                {/* A data block, not an executed script, so the CSP needs no hash. */}
                <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: businessSchema }} />
            </Head>

            <Intro name={site.name} />

            <a
                href='#main'
                className='sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg
                           focus:bg-action focus:px-4 focus:py-2 focus:font-semibold focus:text-action-ink'
            >
                Skip to content
            </a>

            <div id='top' />
            {IS_PREVIEW && <PreviewNotice />}
            <Header name={site.name} logo={site.logo} logoDark={site.logoDark} ctaLabel={contact.linkLabel} nav={nav} />

            <main id='main' tabIndex={-1} className='outline-none'>
                <Hero {...hero}>
                    <PaintPicker {...palettes} onAsk={askAbout} />
                </Hero>
                <Services {...services} />
                <Climate {...climate} />
                <Process {...process} />
                <Projects {...projects} />
                <Areas {...areas} />
                <Faq {...faq} />
                <Contact {...contact} license={site.license} colors={colors} />
            </main>

            <Footer {...site} phone={contact.phone} email={contact.email} />
        </>
    );
}

export async function getServerSideProps(): Promise<{ props: Props }> {
    const site = getSiteContent();
    const services = getServicesContent();
    const areas = getAreasContent();
    const contact = getContactContent();

    return {
        props: {
            site,
            services,
            areas,
            contact,
            hero: getHeroContent(),
            palettes: getPalettesContent(),
            climate: getClimateContent(),
            process: getProcessContent(),
            projects: getProjectsContent(),
            faq: getFaqContent(),
            businessSchema: buildBusinessSchema({ site, contact, areas, services }),
        },
    };
}
