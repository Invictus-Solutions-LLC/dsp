import React from 'react';
import ContentImage from '@/components/ContentImage';

type Props = {
    name: string;
    // Paths from site.json. Empty means the real logo has not been added yet.
    logo?: string;
    logoDark?: string;
};

// PLACEHOLDER. Until site.json names a logo file this draws a dashed "DS" tile
// beside the business name: tidy enough to publish, plainly not a finished
// mark. To replace it, put the file in public/ and set `logo` (and `logoDark`)
// in content/site.json. No code change is needed.
function Logo({ name, logo = '', logoDark = '' }: Props) {
    if (logo) {
        const shared = 'h-10 w-auto max-w-[200px] object-contain';
        return (
            <>
                <ContentImage
                    src={logo}
                    alt={name}
                    width={400}
                    height={120}
                    className={`${shared} ${logoDark ? 'dark:hidden' : ''}`}
                />
                {
                    logoDark &&
                    <ContentImage
                        src={logoDark}
                        alt={name}
                        width={400}
                        height={120}
                        className={`${shared} hidden dark:block`}
                    />
                }
            </>
        );
    }

    return (
        <span className='flex items-center gap-2.5'>
            <svg
                viewBox='0 0 40 40'
                className='h-9 w-9 shrink-0'
                aria-hidden='true'
                focusable='false'
                data-testid='logo-placeholder'
            >
                <rect x='1' y='1' width='38' height='38' rx='8' fill='none' stroke='currentColor' strokeWidth='1.5' strokeDasharray='4 3' />
                <text x='20' y='26' textAnchor='middle' fontSize='16' fontWeight='700' fill='currentColor' className='font-display'>
                    DS
                </text>
            </svg>
            <span className='font-display text-[17px] font-bold leading-[1.1] tracking-tight'>{name}</span>
        </span>
    );
}

export default Logo;
