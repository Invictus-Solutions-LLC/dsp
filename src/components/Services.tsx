import React from 'react';
import Section from '@/components/Section';
import Reveal from '@/components/Reveal';
import ServiceIcon from '@/components/ServiceIcon';

// Each service is a paint chip: a face of colour over a white label.
function Services({ header, intro, services }: ServicesProps) {
    return (
        <Section id='services' header={header} intro={intro}>
            <Reveal>
                <ul className='grid gap-5 sm:grid-cols-2 lg:grid-cols-3'>
                    {services.map(({ name, text, color, colorName, icon }) => {
                        return (
                            <li key={name} className='flex flex-col overflow-hidden rounded-lg bg-chip text-chip-fg shadow-[var(--shadow-card)]'>
                                <div className='flex h-32 items-end justify-between p-4' style={{ backgroundColor: color }}>
                                    <ServiceIcon icon={icon} />
                                    <span className='text-sm font-medium text-chip-fg'>{colorName}</span>
                                </div>
                                <div className='p-5'>
                                    <h3 className='text-xl font-bold'>{name}</h3>
                                    <p className='mt-2 leading-relaxed text-chip-muted'>{text}</p>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </Reveal>
        </Section>
    );
}

export default Services;
