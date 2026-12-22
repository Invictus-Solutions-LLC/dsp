import React, { useEffect, useRef, useState } from 'react';
import Logo from '@/components/Logo';
import ThemeToggle from '@/components/ThemeToggle';

export type NavItem = { href: string; label: string };

type Props = {
    name: string;
    logo: string;
    logoDark: string;
    ctaLabel: string;
    nav: Array<NavItem>;
};

function Header({ name, logo, logoDark, ctaLabel, nav }: Props) {
    const [open, setOpen] = useState(false);
    const menuButton = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!open) {
            return;
        }
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setOpen(false);
                menuButton.current?.focus();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => { window.removeEventListener('keydown', onKeyDown); };
    }, [open]);

    return (
        <header className='sticky top-0 z-40 border-b border-line bg-bg'>
            <div className='container-page flex items-center justify-between gap-3 py-3'>
                <a href='#top' className='min-w-0 rounded-md'>
                    <Logo name={name} logo={logo} logoDark={logoDark} />
                </a>

                <nav aria-label='Sections' className='hidden items-center gap-5 xl:flex'>
                    {nav.map(({ href, label }) => {
                        return <a key={href} href={href} className='nav-link'>{label}</a>;
                    })}
                </nav>

                <div className='flex shrink-0 items-center gap-2.5'>
                    <ThemeToggle className='hidden xl:block' />
                    <a href='#contact' className='btn-primary hidden px-4 sm:inline-flex'>
                        {ctaLabel}
                    </a>
                    <button
                        ref={menuButton}
                        type='button'
                        aria-expanded={open}
                        aria-controls='site-menu'
                        onClick={() => { setOpen((value) => { return !value; }); }}
                        className='btn-secondary px-4 xl:hidden'
                    >
                        {open ? 'Close' : 'Menu'}
                    </button>
                </div>
            </div>

            <div
                id='site-menu'
                hidden={!open}
                className='absolute inset-x-0 top-full max-h-[calc(100dvh-100%)] overflow-y-auto border-b border-line bg-bg xl:hidden'
            >
                <div className='container-page flex flex-col gap-4 py-4'>
                    <nav aria-label='Menu'>
                        <ul>
                            {nav.map(({ href, label }) => {
                                return (
                                    <li key={href} className='border-b border-line'>
                                        <a
                                            href={href}
                                            onClick={() => { setOpen(false); }}
                                            className='block py-3 text-lg font-medium'
                                        >
                                            {label}
                                        </a>
                                    </li>
                                );
                            })}
                        </ul>
                    </nav>
                    <a
                        href='#contact'
                        onClick={() => { setOpen(false); }}
                        className='btn-primary sm:hidden'
                    >
                        {ctaLabel}
                    </a>
                    <ThemeToggle className='self-start' />
                </div>
            </div>
        </header>
    );
}

export default Header;
