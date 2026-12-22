import React, { useId } from 'react';
import { useTheme } from '@/hooks/useTheme';

const OPTIONS: Array<{ value: Theme; label: string }> = [
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
    { value: 'system', label: 'Auto' },
];

// Native radios rather than styled buttons, so arrow keys and announcements
// come from the browser. The toggle can appear twice on a page, hence useId:
// two groups sharing a name would uncheck each other.
function ThemeToggle({ className = '' }: { className?: string }) {
    const { theme, setTheme } = useTheme();
    const group = useId();

    return (
        <fieldset className={`rounded-lg border border-line p-0.5 ${className}`}>
            <legend className='sr-only'>Color theme</legend>
            <div className='flex gap-0.5'>
                {
                    OPTIONS.map(({ value, label }) => {
                        const selected = theme === value;
                        return (
                            <label
                                key={value}
                                className={
                                    'choice relative cursor-pointer rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors duration-200 ' +
                                    (selected ? 'bg-line text-fg' : 'text-muted hover:text-fg')
                                }
                            >
                                <input
                                    type='radio'
                                    name={group}
                                    value={value}
                                    checked={selected}
                                    onChange={() => { setTheme(value); }}
                                    className='absolute inset-0 cursor-pointer opacity-0'
                                />
                                {label}
                            </label>
                        );
                    })
                }
            </div>
        </fieldset>
    );
}

export default ThemeToggle;
