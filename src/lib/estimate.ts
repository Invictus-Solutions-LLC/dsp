// Shared by the form and the API route, so the browser and the server can
// never disagree about what a valid estimate request is.
export type EstimateInputs = {
    name: string;
    email: string;
    phone: string;
    town: string;
    projectType: string;
    colors: string;
    message: string;
    // Honeypot: hidden from people, filled in by form-stuffing bots.
    website: string;
};

export const LIMITS: Record<keyof EstimateInputs, number> = {
    name: 100,
    email: 254,
    phone: 40,
    town: 100,
    projectType: 60,
    colors: 200,
    message: 3000,
    website: 200,
};

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const REQUIRED: Array<keyof EstimateInputs> = ['name', 'email', 'town', 'projectType', 'message'];

// Newlines in single-line fields could smuggle extra headers into the outgoing
// email; other control characters have no business in any of them.
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;

// Returns a trimmed, fully-typed submission, or null when anything is off.
// `input` is whatever JSON the caller sent, so nothing about it is assumed.
export function parseEstimate(input: unknown): EstimateInputs | null {
    if (typeof input !== 'object' || input === null || Array.isArray(input)) {
        return null;
    }

    const source = input as Record<string, unknown>;
    const result = {} as EstimateInputs;

    for (const key of Object.keys(LIMITS) as Array<keyof EstimateInputs>) {
        const raw = source[key] ?? '';
        if (typeof raw !== 'string') {
            return null;
        }
        const value = raw.trim();
        if (value.length > LIMITS[key]) {
            return null;
        }
        if (key !== 'message' && CONTROL_CHARS.test(value)) {
            return null;
        }
        result[key] = value;
    }

    if (REQUIRED.some((key) => { return result[key] === ''; }) || !EMAIL_PATTERN.test(result.email)) {
        return null;
    }

    return result;
}

export function formatEstimate(estimate: EstimateInputs): string {
    const rows: Array<[string, string]> = [
        ['Name', estimate.name],
        ['Email', estimate.email],
        ['Phone', estimate.phone],
        ['Town', estimate.town],
        ['Project', estimate.projectType],
        ['Colors', estimate.colors],
    ];

    return [
        ...rows.filter(([, value]) => { return value !== ''; }).map(([label, value]) => { return `${label}: ${value}`; }),
        '',
        estimate.message,
    ].join('\n');
}
