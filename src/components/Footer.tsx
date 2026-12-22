import React from 'react';
import Logo from '@/components/Logo';

type Props = Pick<SiteProps, 'name' | 'logo' | 'logoDark' | 'license' | 'copyrightYear' | 'established'> & Pick<ContactProps, 'phone' | 'email'>;

function Footer({ name, logo, logoDark, license, copyrightYear, established, phone, email }: Props) {
    return (
        <footer>
            <div className='container-page flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between'>
                <Logo name={name} logo={logo} logoDark={logoDark} />
                <div className='flex flex-col gap-1.5 text-[15px] text-muted md:text-right'>
                    <p className='flex flex-wrap gap-x-5 gap-y-1 md:justify-end'>
                        {phone && <a href={`tel:${phone.replace(/[^+\d]/g, '')}`} className='inline-link'>{phone}</a>}
                        {email && <a href={`mailto:${email}`} className='inline-link [overflow-wrap:anywhere]'>{email}</a>}
                    </p>
                    {established && <p>{`Established ${established}`}</p>}
                    {license && <p>{`Hawaiʻi contractor license ${license}`}</p>}
                    <p>{`© ${copyrightYear || new Date().getFullYear()} ${name}`}</p>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
