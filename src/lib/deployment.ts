// The GitHub Pages preview serves the site from a subfolder (/dsp) as static
// files, with no server behind it. Everywhere else this is an empty string.
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
export const IS_PREVIEW = BASE_PATH !== '';

// Next adds the subfolder to its own scripts, but not to plain links or images.
export function publicPath(path: string): string {
    return `${BASE_PATH}${path}`;
}
