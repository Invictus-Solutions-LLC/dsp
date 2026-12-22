import { formatEstimate, LIMITS, parseEstimate } from '@/lib/estimate';

const valid = { name: 'Kai', email: 'kai@example.com', town: 'Kailua', projectType: 'Exterior', message: 'Two storeys.' };

describe('parseEstimate', () => {
    it('trims values and fills optional fields', () => {
        expect(parseEstimate({ ...valid, name: '  Kai ' })).toMatchObject({ name: 'Kai', phone: '', colors: '', website: '' });
    });

    it.each([null, 'text', [], 42, {}])('rejects %p', (input) => {
        expect(parseEstimate(input)).toBeNull();
    });

    it.each(['name', 'email', 'town', 'projectType', 'message'])('requires %s', (key) => {
        expect(parseEstimate({ ...valid, [key]: '   ' })).toBeNull();
    });

    it('rejects non-string values instead of throwing', () => {
        expect(parseEstimate({ ...valid, name: { toString: 'x' } })).toBeNull();
        expect(parseEstimate({ ...valid, phone: 808 })).toBeNull();
    });

    it('rejects over-long values and bad emails', () => {
        expect(parseEstimate({ ...valid, message: 'x'.repeat(LIMITS.message + 1) })).toBeNull();
        expect(parseEstimate({ ...valid, email: 'kai@example' })).toBeNull();
    });

    it('rejects header injection but allows a multi-line message', () => {
        expect(parseEstimate({ ...valid, town: 'Kailua\r\nBcc: a@b.co' })).toBeNull();
        expect(parseEstimate({ ...valid, message: 'one\ntwo' })?.message).toBe('one\ntwo');
    });
});

it('formats only the details that were given', () => {
    const text = formatEstimate(parseEstimate({ ...valid, colors: 'Lagoon' })!);
    expect(text).toContain('Colors: Lagoon');
    expect(text).not.toContain('Phone:');
    expect(text.endsWith('Two storeys.')).toBe(true);
});
