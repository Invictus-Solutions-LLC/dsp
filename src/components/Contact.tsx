import React from 'react';
import EstimateForm from '@/components/EstimateForm';
import Reveal from '@/components/Reveal';

type Props = ContactProps & {
    license: string;
    colors: string;
};

function Contact({ header, intro, phone, email, hours, license, colors, submitLabel, successMessage, projectTypes }: Props) {
    const details = [
        { label: 'Phone', value: phone, href: `tel:${phone.replace(/[^+\d]/g, '')}` },
        { label: 'Email', value: email, href: `mailto:${email}` },
        { label: 'Hours', value: hours, href: undefined },
        { label: 'Hawaiʻi contractor license', value: license, href: undefined },
    ].filter(({ value }) => { return value !== ''; });

    return (
        <section id='contact' aria-labelledby='contact-heading' className='on-band mt-10 bg-band text-band-fg'>
            <div className='container-page grid gap-10 py-14 md:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:gap-16'>
                <div>
                    <h2 id='contact-heading' className='text-3xl font-bold tracking-tight md:text-4xl'>{header}</h2>
                    <p className='mt-3 max-w-[50ch] text-lg leading-relaxed text-band-muted'>{intro}</p>
                    <dl className='mt-8 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-1'>
                        {details.map(({ label, value, href }) => {
                            return (
                                <div key={label} className='border-t border-band-line py-3.5'>
                                    <dt className='text-[15px] text-band-muted'>{label}</dt>
                                    <dd className='mt-0.5 text-lg font-semibold [overflow-wrap:anywhere]'>
                                        {href ? <a href={href} className='underline decoration-1 underline-offset-4 hover:decoration-2'>{value}</a> : value}
                                    </dd>
                                </div>
                            );
                        })}
                    </dl>
                </div>

                <Reveal>
                    <EstimateForm submitLabel={submitLabel} successMessage={successMessage} projectTypes={projectTypes} colors={colors} />
                </Reveal>
            </div>
        </section>
    );
}

export default Contact;
