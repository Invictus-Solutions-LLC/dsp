import React from 'react';

type Props = {
    id: string;
    label: string;
    optional?: boolean;
    error?: string;
    className?: string;
    // Receives the ids and states that tie the control to its label and error.
    children: (control: {
        id: string;
        className: string;
        'aria-invalid': boolean;
        'aria-describedby': string | undefined;
    }) => React.ReactNode;
};

function Field({ id, label, optional = false, error, className = '', children }: Props) {
    const errorId = `${id}-error`;

    return (
        <div className={`min-w-0 ${className}`}>
            <label htmlFor={id} className='mb-1.5 block text-[15px] font-semibold'>
                {label}
                {optional && <span className='font-normal text-muted'> (optional)</span>}
            </label>
            {children({
                id,
                className: 'field',
                'aria-invalid': Boolean(error),
                'aria-describedby': error ? errorId : undefined,
            })}
            {
                error &&
                <p id={errorId} role='alert' className='mt-1.5 text-[15px] text-danger'>
                    {error}
                </p>
            }
        </div>
    );
}

export default Field;
