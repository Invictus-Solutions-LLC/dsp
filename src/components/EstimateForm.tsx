import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import type { SubmitHandler } from 'react-hook-form';
import Field from '@/components/Field';
import { EMAIL_PATTERN, LIMITS } from '@/lib/estimate';
import { IS_PREVIEW } from '@/lib/deployment';
import type { EstimateInputs } from '@/lib/estimate';

type Status = { kind: 'idle' | 'sending' | 'success' | 'error'; message: string };

type Props = Pick<ContactProps, 'submitLabel' | 'successMessage' | 'projectTypes'> & {
    // Filled in when the visitor arrives from the paint picker.
    colors: string;
};

// Generous for a send that normally takes under a second. fetch has no timeout
// of its own, and without one a stalled phone connection would leave the button
// disabled and the message trapped.
const SEND_TIMEOUT_MS = 20_000;

const OFFLINE = 'We could not reach the server. Check your connection and try again, or call or email us.';

function EstimateForm({ submitLabel, successMessage, projectTypes, colors }: Props) {
    const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<EstimateInputs>();
    const [status, setStatus] = useState<Status>({ kind: 'idle', message: '' });
    const sending = status.kind === 'sending';

    useEffect(() => {
        if (colors) {
            setValue('colors', colors);
        }
    }, [colors, setValue]);

    const onSubmit: SubmitHandler<EstimateInputs> = async (inputs) => {
        if (IS_PREVIEW) {
            setStatus({ kind: 'success', message: 'This is a draft preview, so nothing was sent.' });
            return;
        }

        setStatus({ kind: 'sending', message: 'Sending your request…' });
        const controller = new AbortController();
        const timeout = setTimeout(() => { controller.abort(); }, SEND_TIMEOUT_MS);

        try {
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(inputs),
                signal: controller.signal,
            });
            // A proxy error page is not JSON; it still has to read as a failure.
            const data = await response.json().catch(() => { return {}; }) as Partial<ErrorResponse>;

            if (!response.ok) {
                setStatus({ kind: 'error', message: data.message ?? OFFLINE });
                return;
            }
            reset();
            setStatus({ kind: 'success', message: successMessage });
        }
        catch {
            setStatus({ kind: 'error', message: OFFLINE });
        }
        finally {
            clearTimeout(timeout);
        }
    };

    const blank = (message: string) => {
        return (value: string) => { return value.trim() !== '' || message; };
    };

    return (
        <form
            noValidate
            method='post'
            onSubmit={handleSubmit(onSubmit)}
            className='card grid gap-4 p-5 text-fg sm:grid-cols-2 sm:p-7'
        >
            <Field id='estimate-name' label='Name' error={errors.name?.message}>
                {(control) => {
                    return <input type='text' autoComplete='name' maxLength={LIMITS.name} {...control} {...register('name', { validate: blank('Enter your name.') })} />;
                }}
            </Field>

            <Field id='estimate-email' label='Email' error={errors.email?.message}>
                {(control) => {
                    return (
                        <input
                            type='email'
                            autoComplete='email'
                            maxLength={LIMITS.email}
                            {...control}
                            {...register('email', {
                                required: 'Enter your email address.',
                                pattern: { value: EMAIL_PATTERN, message: 'Enter an email address like name@example.com.' },
                            })}
                        />
                    );
                }}
            </Field>

            <Field id='estimate-phone' label='Phone' optional>
                {(control) => {
                    return <input type='tel' autoComplete='tel' maxLength={LIMITS.phone} {...control} {...register('phone')} />;
                }}
            </Field>

            <Field id='estimate-town' label='Town or neighborhood' error={errors.town?.message}>
                {(control) => {
                    return <input type='text' autoComplete='address-level2' maxLength={LIMITS.town} {...control} {...register('town', { validate: blank('Enter your town or neighborhood.') })} />;
                }}
            </Field>

            <Field id='estimate-project' label='What needs painting?' error={errors.projectType?.message}>
                {(control) => {
                    return (
                        <select defaultValue='' {...control} {...register('projectType', { required: 'Choose the closest match.' })}>
                            <option value='' disabled>Choose one</option>
                            {projectTypes.map((type) => { return <option key={type} value={type}>{type}</option>; })}
                        </select>
                    );
                }}
            </Field>

            <Field id='estimate-colors' label='Colors in mind' optional>
                {(control) => {
                    return <input type='text' autoComplete='off' maxLength={LIMITS.colors} {...control} {...register('colors')} />;
                }}
            </Field>

            <Field id='estimate-message' label='About the job' error={errors.message?.message} className='sm:col-span-2'>
                {(control) => {
                    return <textarea rows={5} maxLength={LIMITS.message} {...control} {...register('message', { validate: blank('Tell us a little about the job.') })} />;
                }}
            </Field>

            <div className='hidden' aria-hidden='true'>
                <label htmlFor='estimate-website'>Leave this empty</label>
                <input id='estimate-website' type='text' tabIndex={-1} autoComplete='off' {...register('website')} />
            </div>

            <div className='flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:gap-5'>
                <button type='submit' disabled={sending} className='btn-primary shrink-0 disabled:cursor-not-allowed disabled:opacity-60'>
                    {sending ? 'Sending…' : submitLabel}
                </button>
                <p role='status' className={`text-[15px] ${status.kind === 'error' ? 'text-danger' : 'font-semibold text-link'}`}>
                    {status.message}
                </p>
            </div>
        </form>
    );
}

export default EstimateForm;
