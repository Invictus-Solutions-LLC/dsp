import { useEffect } from 'react';

const MIN_MS = 550;
const MAX_MS = 1300;

// Slow to leave, slow to land.
export function ease(progress: number): number {
    return progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
}

// Longer trips take longer, but never so long that the visitor is waiting.
export function durationFor(distance: number): number {
    return Math.min(MAX_MS, MIN_MS + Math.abs(distance) * 0.18);
}

function destinationOf(target: Element): number {
    const root = document.documentElement;
    const offset = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    return Math.max(0, Math.min(top, root.scrollHeight - window.innerHeight));
}

// Glides to a section when any same-page link is clicked. One listener covers
// the header, the phone menu and links inside sections. With reduced motion, a
// modified click or no JavaScript, the browser's own jump still happens.
export function useSmoothScroll(): void {
    useEffect(() => {
        let frame = 0;
        const cancel = () => { cancelAnimationFrame(frame); };

        const onClick = (event: MouseEvent) => {
            const link = (event.target as Element | null)?.closest?.('a[href^="#"]');
            const hash = link?.getAttribute('href') ?? '';
            const target = hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
            if (!target || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
                || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                return;
            }

            event.preventDefault();
            cancel();
            // Written directly, in the shape Next's router expects on Back. Going
            // through router.push makes Next call scrollIntoView on the target,
            // even with scroll: false, and that visibly fights the glide.
            if (hash !== window.location.hash) {
                const url = window.location.pathname + window.location.search + hash;
                window.history.pushState({ ...window.history.state, url, as: url }, '', url);
            }

            // What a native jump does for keyboard users: Tab carries on from here.
            if (!target.hasAttribute('tabindex')) {
                target.setAttribute('tabindex', '-1');
            }
            target.focus({ preventScroll: true });

            const from = window.scrollY;
            const duration = durationFor(destinationOf(target) - from);
            let start: number | undefined;

            const step = (now: number) => {
                start ??= now;
                const progress = Math.min(1, (now - start) / duration);
                // Measured every frame, in case an image loads on the way.
                const top = from + (destinationOf(target) - from) * ease(progress);
                window.scrollTo({ top, behavior: 'instant' });
                if (progress < 1) {
                    frame = requestAnimationFrame(step);
                }
            };
            frame = requestAnimationFrame(step);
        };

        // The visitor always wins: any scroll of their own ends the glide.
        const interrupts = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
        document.addEventListener('click', onClick);
        interrupts.forEach((name) => { window.addEventListener(name, cancel, { passive: true }); });

        return () => {
            cancel();
            document.removeEventListener('click', onClick);
            interrupts.forEach((name) => { window.removeEventListener(name, cancel); });
        };
    }, []);
}
