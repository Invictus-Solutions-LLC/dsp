import React from 'react';
import Section from '@/components/Section';
import Reveal from '@/components/Reveal';

function Process({ header, intro, steps }: ProcessProps) {
    return (
        <Section id='process' header={header} intro={intro}>
            <Reveal>
                <ol className='grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4'>
                    {steps.map(({ title, text }, index) => {
                        return (
                            <li key={title} className='border-t-4 border-action pt-4'>
                                <h3 className='text-xl font-bold'>{`${index + 1}. ${title}`}</h3>
                                <p className='mt-2 leading-relaxed text-muted'>{text}</p>
                            </li>
                        );
                    })}
                </ol>
            </Reveal>
        </Section>
    );
}

export default Process;
