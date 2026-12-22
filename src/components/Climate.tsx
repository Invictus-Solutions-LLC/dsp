import React from 'react';
import Section from '@/components/Section';
import Reveal from '@/components/Reveal';

function Climate({ header, intro, effectLabel, responseLabel, conditions }: ClimateProps) {
    return (
        <Section id='climate' header={header} intro={intro}>
            <Reveal>
                <ul className='border-t border-line'>
                    {conditions.map(({ name, effect, response }) => {
                        return (
                            <li key={name} className='grid gap-x-8 gap-y-4 border-b border-line py-6 md:grid-cols-[minmax(0,0.7fr)_minmax(0,1fr)_minmax(0,1fr)]'>
                                <h3 className='text-xl font-bold'>{name}</h3>
                                <div>
                                    <p className='text-sm font-semibold text-muted'>{effectLabel}</p>
                                    <p className='mt-1 leading-relaxed'>{effect}</p>
                                </div>
                                <div>
                                    <p className='text-sm font-semibold text-link'>{responseLabel}</p>
                                    <p className='mt-1 leading-relaxed'>{response}</p>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </Reveal>
        </Section>
    );
}

export default Climate;
