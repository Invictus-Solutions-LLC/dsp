const token = (name) => { return `rgb(var(--color-${name}) / <alpha-value>)`; };

/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ['./src/pages/**/*.{ts,tsx}', './src/components/**/*.{ts,tsx}'],
    // The theme script on <html> always resolves to an explicit class, so the
    // palette is driven by CSS variables (see globals.css) rather than by
    // doubling every colour utility with a dark: variant.
    darkMode: 'class',
    theme: {
        extend: {
            fontFamily: {
                sans: ['var(--font-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
                display: ['var(--font-display)', 'var(--font-sans)', 'system-ui', 'sans-serif'],
            },
            colors: {
                bg: token('bg'),
                surface: token('surface'),
                line: token('line'),
                field: token('field'),
                fg: token('fg'),
                muted: token('muted'),
                link: token('link'),
                danger: token('danger'),
                action: { DEFAULT: token('action'), ink: token('action-ink') },
                // The deep-blue band behind the estimate form.
                band: { DEFAULT: token('band'), fg: token('band-fg'), muted: token('band-muted'), line: token('band-line') },
                // Paint chips are white card in both themes, like real ones.
                chip: { DEFAULT: token('chip'), fg: token('chip-fg'), muted: token('chip-muted') },
            },
            transitionTimingFunction: {
                // One shared curve everywhere: quick to start, soft to land.
                shore: 'cubic-bezier(.2, .7, .3, 1)',
            },
            keyframes: {
                // New wall colour rolls across the house from left to right.
                roll: { from: { transform: 'scaleX(0)' }, to: { transform: 'scaleX(1)' } },
            },
            animation: { roll: 'roll 0.9s cubic-bezier(.4, .1, .3, 1) both' },
        },
    },
    plugins: [],
};
