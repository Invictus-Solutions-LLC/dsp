import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const EXAMPLES = path.join(process.cwd(), 'content');
let dir: string;

// CONTENT_DIR is read at import, so each test loads a fresh module.
function load(): typeof import('@/lib/content') {
    let loaded!: typeof import('@/lib/content');
    process.env.CONTENT_DIR = dir;
    jest.isolateModules(() => { loaded = require('@/lib/content'); });
    return loaded;
}

function edit(file: string, change: (value: Record<string, unknown>) => void): void {
    const target = path.join(dir, file);
    const value = JSON.parse(fs.readFileSync(target, 'utf-8'));
    change(value);
    fs.writeFileSync(target, JSON.stringify(value));
}

beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsp-content-'));
    fs.readdirSync(EXAMPLES).filter((name) => name.endsWith('.example.json')).forEach((name) => {
        fs.copyFileSync(path.join(EXAMPLES, name), path.join(dir, name.replace('.example', '')));
    });
});

afterEach(() => {
    delete process.env.CONTENT_DIR;
    fs.rmSync(dir, { recursive: true });
});

it('every committed example passes its own validation', () => {
    const content = load();
    expect(content.getSiteContent().name).toBe('Dream Scene Painting');
    [content.getHeroContent, content.getPalettesContent, content.getServicesContent, content.getClimateContent,
        content.getProcessContent, content.getProjectsContent, content.getAreasContent, content.getFaqContent,
        content.getContactContent].forEach((get) => { expect(get().constructor).toBe(Object); });
});

it('names the missing field, including inside lists', () => {
    edit('contact.json', (value) => { delete value.phone; });
    edit('faq.json', (value) => { value.questions = [{ question: 'Only half' }]; });
    expect(() => load().getContactContent()).toThrow(/contact\.json.*"phone"/);
    expect(() => load().getFaqContent()).toThrow(/questions\[0\]\.answer/);
});

it('explains missing and malformed files', () => {
    fs.rmSync(path.join(dir, 'hero.json'));
    fs.writeFileSync(path.join(dir, 'faq.json'), '{ nope');
    expect(() => load().getHeroContent()).toThrow(/was not found/);
    expect(() => load().getFaqContent()).toThrow(/not valid JSON/);
});

it('rejects colours that would paint nothing, and an empty palette', () => {
    edit('services.json', (value) => { (value.services as Array<Service>)[0]!.color = 'teal'; });
    edit('palettes.json', (value) => { value.schemes = []; });
    expect(() => load().getServicesContent()).toThrow(/#RRGGBB: teal/);
    expect(() => load().getPalettesContent()).toThrow(/at least one/);
});

it('reports the newest content change, or null when unreadable', () => {
    expect(load().getContentLastModified()).toBeInstanceOf(Date);
    const real = dir;
    dir = path.join(real, 'missing');
    expect(load().getContentLastModified()).toBeNull();
    dir = real;
});
