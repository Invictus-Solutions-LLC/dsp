import React from 'react';

// Line drawings for the paint-chip faces. Drawn here rather than pulled from an
// icon package: there are six, and they share one stroke.
const ICONS: Record<string, React.ReactNode> = {
    exterior: <><path d='M6 28 32 10l26 18' /><path d='M12 25v29h40V25' /><path d='M27 54V38h10v16' /><path d='M17 34h6M41 34h6' /></>,
    interior: <><rect x='10' y='10' width='34' height='13' rx='2' /><path d='M44 16h8v13H31v8' /><rect x='27' y='37' width='8' height='18' rx='2' /></>,
    cabinet: <><rect x='11' y='9' width='42' height='46' rx='2' /><path d='M32 9v46' /><rect x='16' y='15' width='11' height='34' /><rect x='37' y='15' width='11' height='34' /><path d='M29.500 30v5M34.500 30v5' /></>,
    deck: <><path d='M6 18h52M6 44h52' /><path d='M12 12v42M52 12v42M22 18v26M32 18v26M42 18v26' /></>,
    prep: <><path d='M20 8h24l5 22H15Z' /><path d='M27 30v20a5 5 0 0 0 10 0V30' /><path d='M18 18h28' /></>,
    commercial: <><path d='M9 54V26M55 54V26M5 54h54' /><path d='M12 10h40l6 14H6Z' /><path d='M22 10l-3 14M32 10v14M42 10l3 14' /><path d='M17 32h18v14H17ZM42 54V32h7v22' /></>,
};

function ServiceIcon({ icon }: { icon: string }) {
    return (
        <svg
            viewBox='0 0 64 64'
            aria-hidden='true'
            fill='none'
            stroke='#0f2747'
            strokeWidth='2.5'
            strokeLinecap='round'
            strokeLinejoin='round'
            className='h-14 w-14'
        >
            {ICONS[icon] ?? ICONS.exterior}
        </svg>
    );
}

export default ServiceIcon;
