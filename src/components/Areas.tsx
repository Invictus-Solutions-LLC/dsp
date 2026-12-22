import React from 'react';
import Section from '@/components/Section';
import Reveal from '@/components/Reveal';

function Areas({ header, intro, regions }: AreasProps) {
    return (
        <Section id='areas' header={header} intro={intro} layout='split'>
            <Reveal>
                <ul className='grid gap-x-8 gap-y-7 sm:grid-cols-2 md:grid-cols-3'>
                    {regions.map(({ name, towns }) => {
                        return (
                            <li key={name}>
                                <h3 className='text-lg font-bold'>{name}</h3>
                                <p className='mt-1 leading-relaxed text-muted'>{towns.join(', ')}</p>
                            </li>
                        );
                    })}
                </ul>
            </Reveal>
        </Section>
    );
}

export default Areas;
