/** @jest-environment node */
import { createMocks } from 'node-mocks-http';
import type { NextApiRequest, NextApiResponse } from 'next';

const send = jest.fn();
jest.mock('resend', () => ({ Resend: jest.fn(() => ({ emails: { send } })) }));
jest.mock('@/lib/content', () => ({
    getContactContent: () => ({ email: 'office@example.com' }),
    getSiteContent: () => ({ name: 'Dream Scene Painting' }),
}));

type Handler = (req: NextApiRequest, res: NextApiResponse) => unknown;
const valid = { name: 'Kai', email: 'kai@example.com', town: 'Kailua', projectType: 'Exterior', message: 'Peeling eaves.' };
let handler: Handler;

async function call(target: Handler, method: 'GET' | 'POST', body?: object, ip = '203.0.113.1') {
    const { req, res } = createMocks<NextApiRequest, NextApiResponse>({ method, body });
    Object.defineProperty(req, 'socket', { value: { remoteAddress: ip } });
    await target(req, res);
    return res;
}

beforeEach(() => {
    // Limiters live at module scope; a fresh module means fresh buckets.
    jest.isolateModules(() => { handler = require('@/pages/api/contact').default; });
    send.mockReset().mockResolvedValue({ error: null });
    process.env.RESEND_API_KEY = 'test';
    delete process.env.RESEND_TO_EMAIL;
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => { jest.restoreAllMocks(); });

describe('/api/contact', () => {
    it('emails a valid request to the business, replying to the customer', async () => {
        expect((await call(handler, 'POST', valid)).statusCode).toBe(200);
        expect(send).toHaveBeenCalledWith(expect.objectContaining({
            to: 'office@example.com', replyTo: 'kai@example.com', subject: 'Estimate request: Exterior in Kailua',
        }));
    });

    it('prefers the configured delivery inbox', async () => {
        process.env.RESEND_TO_EMAIL = 'jobs@example.com';
        await call(handler, 'POST', valid);
        expect(send).toHaveBeenCalledWith(expect.objectContaining({ to: 'jobs@example.com' }));
    });

    it('rejects other methods and invalid bodies without sending', async () => {
        const wrong = await call(handler, 'GET');
        expect(wrong.statusCode).toBe(405);
        expect(wrong.getHeader('Allow')).toBe('POST');
        expect((await call(handler, 'POST', { ...valid, email: 'nope' })).statusCode).toBe(400);
        expect(send).not.toHaveBeenCalled();
    });

    it('quietly drops honeypot submissions', async () => {
        expect((await call(handler, 'POST', { ...valid, website: 'http://spam' })).statusCode).toBe(200);
        expect(send).not.toHaveBeenCalled();
    });

    it('fails without leaking why', async () => {
        send.mockResolvedValueOnce({ error: { name: 'x', message: 'secret' } });
        const rejected = await call(handler, 'POST', valid);
        expect(rejected.statusCode).toBe(502);
        expect(JSON.stringify(rejected._getJSONData())).not.toContain('secret');

        send.mockRejectedValueOnce(new Error('secret'));
        expect((await call(handler, 'POST', valid)).statusCode).toBe(500);

        delete process.env.RESEND_API_KEY;
        expect((await call(handler, 'POST', valid)).statusCode).toBe(500);
    });

    it('limits one caller, and invalid requests never use the shared allowance', async () => {
        for (let i = 0; i < 40; i++) {
            await call(handler, 'POST', {}, `198.51.100.${i}`);
        }
        const codes: Array<number> = [];
        for (let i = 0; i < 6; i++) {
            codes.push((await call(handler, 'POST', valid)).statusCode);
        }
        expect(codes).toEqual([200, 200, 200, 200, 200, 429]);
    });

    it('caps total volume across callers', async () => {
        let last = 0;
        for (let i = 0; i < 31; i++) {
            last = (await call(handler, 'POST', valid, `198.51.100.${i}`)).statusCode;
        }
        expect(last).toBe(429);
        expect(send).toHaveBeenCalledTimes(30);
    });
});

it('/api/health answers GET only', async () => {
    const health = require('@/pages/api/health').default as Handler;
    expect((await call(health, 'GET')).statusCode).toBe(200);
    expect((await call(health, 'POST')).statusCode).toBe(405);
});
