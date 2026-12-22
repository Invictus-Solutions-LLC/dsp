import React from 'react';
import Section from '@/components/Section';
import Reveal from '@/components/Reveal';

// Native <details>: keyboard support, find-in-page and no-JS all come free.
function Faq({ header, intro, questions }: FaqProps) {
    return (
        <Section id='faq' header={header} intro={intro} layout='split'>
            <Reveal>
                <div className='border-t border-line'>
                    {questions.map(({ question, answer }) => {
                        return (
                            <details key={question} className='group border-b border-line'>
                                <summary className='flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden'>
                                    {question}
                                    <svg
                                        viewBox='0 0 20 20'
                                        aria-hidden='true'
                                        fill='none'
                                        stroke='currentColor'
                                        strokeWidth='2'
                                        strokeLinecap='round'
                                        className='h-5 w-5 shrink-0 text-link transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none'
                                    >
                                        <path d='m4 7 6 6 6-6' />
                                    </svg>
                                </summary>
                                <p className='max-w-[65ch] pb-5 leading-relaxed text-muted'>{answer}</p>
                            </details>
                        );
                    })}
                </div>
            </Reveal>
        </Section>
    );
}

export default Faq;
