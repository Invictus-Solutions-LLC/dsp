import React, { useState } from 'react';
import HouseScene from '@/components/HouseScene';

type Props = PalettesProps & {
    // Carries the chosen scheme down to the estimate form.
    onAsk: (scheme: PaintScheme) => void;
};

// The house in the hero is a working sample board: choosing a scheme repaints
// it, and the link hands that scheme to the estimate form.
function PaintPicker({ legend, ctaLabel, note, schemes, onAsk }: Props) {
    // content.ts guarantees at least one scheme.
    const first = schemes[0] as PaintScheme;
    const [{ current, previous }, setPaint] = useState({ current: first, previous: first });

    const parts = [
        { part: 'Walls', color: current.body, name: current.bodyName },
        { part: 'Trim', color: current.trim, name: current.trimName },
        { part: 'Door', color: current.door, name: current.doorName },
    ];

    return (
        <div className='card overflow-hidden'>
            <HouseScene scheme={current} previous={previous} />

            <div className='p-4 sm:p-5'>
                <fieldset className='min-w-0'>
                    <legend className='text-[15px] font-semibold'>{legend}</legend>
                    <div className='mt-3 grid grid-cols-5 gap-1.5 sm:gap-2'>
                        {
                            schemes.map((scheme) => {
                                const selected = scheme.id === current.id;
                                return (
                                    <label
                                        key={scheme.id}
                                        className={
                                            'choice relative min-w-0 cursor-pointer rounded-lg border-2 p-1 transition-colors duration-200 ' +
                                            (selected ? 'border-fg' : 'border-transparent hover:border-line')
                                        }
                                    >
                                        <input
                                            type='radio'
                                            name='paint-scheme'
                                            value={scheme.id}
                                            checked={selected}
                                            onChange={() => { setPaint({ current: scheme, previous: current }); }}
                                            className='absolute inset-0 cursor-pointer opacity-0'
                                        />
                                        <span aria-hidden='true' className='swatch flex h-10 overflow-hidden rounded border border-line'>
                                            <span className='flex-[3]' style={{ backgroundColor: scheme.body }} />
                                            <span className='flex-1' style={{ backgroundColor: scheme.trim }} />
                                            <span className='flex-1' style={{ backgroundColor: scheme.door }} />
                                        </span>
                                        {/* Too narrow to letter five names on a phone, where the
                                            line below the swatches names the selected one. */}
                                        <span className='sr-only mt-1.5 text-center text-[13px] sm:not-sr-only sm:mt-1.5 sm:block'>
                                            {scheme.name}
                                        </span>
                                    </label>
                                );
                            })
                        }
                    </div>
                </fieldset>

                <div aria-live='polite' className='mt-4 text-[15px]'>
                    <p className='font-semibold sm:sr-only'>{current.name}</p>
                    <ul className='mt-1 flex flex-wrap gap-x-5 gap-y-1 sm:mt-0'>
                        {parts.map(({ part, color, name }) => {
                            return (
                                <li key={part} className='flex items-center gap-2'>
                                    <span aria-hidden='true' className='swatch h-3.5 w-3.5 rounded-sm border border-field' style={{ backgroundColor: color }} />
                                    <span><span className='text-muted'>{part}:</span> {name}</span>
                                </li>
                            );
                        })}
                    </ul>
                </div>

                <p className='mt-3 text-sm leading-relaxed text-muted'>
                    {note}{' '}
                    <a href='#contact' onClick={() => { onAsk(current); }} className='inline-link'>{ctaLabel}</a>
                </p>
            </div>
        </div>
    );
}

export default PaintPicker;
