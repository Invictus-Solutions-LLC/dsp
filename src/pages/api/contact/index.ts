import type { NextApiRequest, NextApiResponse } from 'next';
import { Resend } from 'resend';
import { getContactContent, getSiteContent } from '@/lib/content';
import { formatEstimate, parseEstimate } from '@/lib/estimate';
import { RateLimiter } from '@/lib/rateLimit';
import { rateLimitKey } from '@/lib/clientIp';

const SEND_FAILED = 'We could not send your request. Please try again, or call or email us.';
const TOO_MANY = 'That is a lot of requests in a short time. Please wait a few minutes and try again.';

// One process, one instance (see DEPLOY.md), so in-memory limits are enough.
const callerLimiter = new RateLimiter({ windowMs: 10 * 60 * 1000, max: 5 });

// A per-caller limit cannot stop distributed abuse, and every accepted request
// spends mail quota and lands in a real inbox. Checked after validation, so
// junk cannot use up the allowance real customers need.
const globalLimiter = new RateLimiter({ windowMs: 60 * 60 * 1000, max: 30 });

// The longest field is 3,000 characters. Refusing at the parser keeps junk
// from being read into memory before validation sees it.
export const config = {
    api: { bodyParser: { sizeLimit: '32kb' } },
};

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse<ErrorResponse>
) {
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        res.status(405).json({ message: 'Invalid HTTP method.' });
        return;
    }

    const caller = callerLimiter.check(rateLimitKey(req));
    if (!caller.allowed) {
        res.setHeader('Retry-After', String(caller.retryAfterSeconds));
        res.status(429).json({ message: TOO_MANY });
        return;
    }

    const estimate = parseEstimate(req.body);
    if (!estimate) {
        res.status(400).json({ message: 'Please check the form. A required detail is missing or not valid.' });
        return;
    }

    // Answered exactly like a success, so a bot learns nothing from it.
    if (estimate.website !== '') {
        res.status(200).json({ message: 'ok' });
        return;
    }

    const overall = globalLimiter.check('global');
    if (!overall.allowed) {
        res.setHeader('Retry-After', String(overall.retryAfterSeconds));
        res.status(429).json({ message: TOO_MANY });
        return;
    }

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
        console.error('[contact] RESEND_API_KEY is not set, cannot send');
        res.status(500).json({ message: SEND_FAILED });
        return;
    }

    try {
        // `||` not `??`: compose files pass these as empty strings when unset.
        const from = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';
        const to = process.env.RESEND_TO_EMAIL || getContactContent().email;

        const { error } = await new Resend(apiKey).emails.send({
            from: `${getSiteContent().name} website <${from}>`,
            to,
            replyTo: estimate.email,
            subject: `Estimate request: ${estimate.projectType} in ${estimate.town}`,
            text: formatEstimate(estimate),
        });

        if (error) {
            // Logged only. Provider details never reach the visitor.
            console.error(`[contact] resend rejected send: ${error.name}: ${error.message}`);
            res.status(502).json({ message: SEND_FAILED });
            return;
        }

        res.status(200).json({ message: 'ok' });
    }
    catch (error) {
        console.error('[contact] send failed:', error instanceof Error ? error.message : error);
        res.status(500).json({ message: SEND_FAILED });
    }
}
