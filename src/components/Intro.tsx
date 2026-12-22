import React, { useEffect, useRef } from 'react';

const STRIPS = [0, 1, 2, 3];

// The opening: a roller paints the screen in four strokes. The name is lettered
// in the wall's own colour, so it only appears once there is paint behind it.
//
// The animation is pure CSS (globals.css) and starts with the first paint,
// before React loads. Whether to play is decided by the pre-paint script in
// config/themeScript.js: once per visit, never when arriving at a section link.
// Without JavaScript, or with reduced motion, it is never shown at all.
function Intro({ name }: { name: string }) {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const overlay = ref.current;
        if (!overlay) {
            return;
        }

        const skip = () => { overlay.classList.add('is-leaving'); };
        const onAnimationEnd = (event: AnimationEvent) => {
            // Strokes bubble up here too; only the overlay's own exit counts.
            if (event.target === overlay) {
                document.documentElement.classList.add('intro-done');
            }
        };

        const inputs = ['keydown', 'pointerdown', 'wheel', 'touchmove'] as const;
        inputs.forEach((input) => { window.addEventListener(input, skip, { passive: true }); });
        overlay.addEventListener('animationend', onAnimationEnd);

        return () => {
            inputs.forEach((input) => { window.removeEventListener(input, skip); });
            overlay.removeEventListener('animationend', onAnimationEnd);
        };
    }, []);

    return (
        // Decoration: the real page is already underneath for screen readers.
        <div ref={ref} id='intro' aria-hidden='true' className='intro'>
            {STRIPS.map((strip) => {
                return <div key={strip} className={`intro-strip intro-strip-${strip + 1}`} style={{ left: `${strip * 25}%` }} />;
            })}

            <p className='intro-name font-display'>{name}</p>

            <div className='intro-roller'>
                <svg viewBox='0 0 200 300' className='block w-full'>
                    <path d='M196 30h-6M190 30V92Q190 104 178 104H112Q100 104 100 116V150' fill='none' stroke='#8a97a6' strokeWidth='7' strokeLinecap='round' strokeLinejoin='round' />
                    <path d='M90 146h20l5 118q0 18-15 18t-15-18Z' fill='#f2b632' />
                    <path d='M90 146h20l1 22H89Z' fill='#cf9620' />
                    <rect width='200' height='60' rx='9' fill='var(--intro-paint)' />
                    <rect y='38' width='200' height='22' rx='9' fill='#0a1728' opacity='0.2' />
                    <rect x='6' y='8' width='188' height='8' rx='4' fill='#fff' opacity='0.25' />
                </svg>
            </div>

            <p className='intro-hint'>Tap or press any key to skip</p>
        </div>
    );
}

export default Intro;
