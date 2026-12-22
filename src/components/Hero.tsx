import React from 'react';

type Props = HeroProps & {
    // The paint picker, passed in so the hero stays pure layout.
    children: React.ReactNode;
};

function Hero({ location, headline, intro, ctas, children }: Props) {
    return (
        <section
            aria-labelledby='hero-heading'
            className='container-page grid items-center gap-10 pb-12 pt-8 md:pb-16 md:pt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-14'
        >
            <div>
                <h1
                    id='hero-heading'
                    className='text-[2.5rem] font-extrabold leading-[1.04] tracking-tight sm:text-6xl lg:text-[4rem]'
                >
                    {headline}
                </h1>
                <p className='mt-5 max-w-[52ch] text-lg leading-relaxed text-muted'>{intro}</p>
                <div className='mt-7 flex flex-wrap gap-3'>
                    {ctas.map(({ label, href, variant }) => {
                        return (
                            <a key={href} href={href} className={variant === 'primary' ? 'btn-primary' : 'btn-secondary'}>
                                {label}
                            </a>
                        );
                    })}
                </div>
                <p className='mt-6 text-[15px] text-muted'>{location}</p>
            </div>

            <div className='min-w-0'>{children}</div>
        </section>
    );
}

export default Hero;
