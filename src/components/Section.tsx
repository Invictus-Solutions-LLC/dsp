import React from 'react';
import Reveal from '@/components/Reveal';

type Props = {
    id: string;
    header: string;
    intro?: string;
    children: React.ReactNode;
    // 'split' puts the heading beside the content on wide screens.
    layout?: 'stack' | 'split';
};

// One wrapper so every section shares the same rhythm, width and heading
// structure. The <h2> names the region, which lets a screen reader list the
// page's sections.
function Section({ id, header, intro, children, layout = 'stack' }: Props) {
    const headingId = `${id}-heading`;
    const split = layout === 'split';

    return (
        <section
            id={id}
            aria-labelledby={headingId}
            className='container-page py-10 md:py-14'
        >
            <div className={split ? 'grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)] lg:gap-16' : ''}>
                <Reveal className={split ? '' : 'mb-9 md:mb-11'}>
                    <h2
                        id={headingId}
                        className='text-3xl font-bold tracking-tight md:text-4xl'
                    >
                        {header}
                    </h2>
                    {
                        intro &&
                        <p className='mt-3 max-w-[60ch] text-lg leading-relaxed text-muted'>
                            {intro}
                        </p>
                    }
                </Reveal>

                <div className='min-w-0'>{children}</div>
            </div>
        </section>
    );
}

export default Section;
