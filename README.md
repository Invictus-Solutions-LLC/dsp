# Dream Scene Painting website

The website for Dream Scene Painting, a house painting company on Oʻahu, Hawaiʻi. One page that
explains the services, shows what island weather does to paint, lets visitors try color schemes on
an illustrated house, and takes estimate requests by email.

Built with Next.js (pages router), TypeScript and Tailwind CSS. It uses
JSON-driven content, a strict security policy, a small Docker image and an optional nginx + certbot
stack.

## Before launch

The committed content is placeholder copy. Run `make content-check`; it fails until these are real:

- **Contractor license number** (`site.json`). Hawaiʻi requires it in contractor advertising.
- **Phone, email and domain** (`contact.json`, `site.json`).
- **Logo** (see below).

The check cannot judge wording. Have the owner confirm the services, hours, service area, process
and FAQ answers, because customers will treat them as promises.

## Get started

```bash
make setup    # install dependencies, seed content/*.json, create .env
make dev      # http://localhost:3000
```

`make help` lists every command.

## Content

Text, colors and contact details live in `content/`. Real files (`*.json`) are ignored by git; the
`*.example.json` templates are committed. Files are read on each request and validated, and an
error names the exact field that is wrong.

| File | Controls |
| --- | --- |
| `site.json` | Business name, logo, license number, copyright year, established year (hidden while empty), domain, search and sharing text |
| `hero.json` | Headline, introduction and buttons |
| `palettes.json` | Color schemes for the house illustration |
| `services.json` | Service cards |
| `climate.json` | The island conditions section |
| `process.json` | The steps of a job |
| `projects.json` | Recent work. The section stays hidden while the list is empty |
| `areas.json` | Service area by region |
| `faq.json` | Questions and answers |
| `contact.json` | Phone, email, hours, form wording. Empty details are not shown |

### Add the logo

1. Put the file in `public/`, for example `public/logo.svg`.
2. Set `"logo": "/logo.svg"` in `content/site.json`. If it is hard to read on dark blue, add a
   light version as `logoDark`.
3. Replace the icons in `public/` (`favicon.ico`, `favicon-32x32.png`, `apple-touch-icon.png`,
   `icon-192.png`, `icon-512.png`).

### Add a project

Put the photo in `public/projects/` and add an entry to `projects.json`:

```json
{
    "name": "Beach cottage exterior",
    "location": "Kailua",
    "description": "What was done, in a sentence.",
    "image": "/projects/beach-cottage.jpg",
    "imageAlt": "What the photo shows"
}
```

## Opening animation

A paint roller covers the screen and reveals the business name. It plays once per visit (open a
private window to see it again), can be skipped with any tap or key, and never plays for section
links or for visitors who prefer reduced motion. Timing and colors are in the "opening animation"
part of `src/styles/globals.css`.

## Estimate form

`POST /api/contact` validates the request, applies rate limits and sends it through
[Resend](https://resend.com). It needs `RESEND_API_KEY`; without it, visitors are asked to call or
email instead. All settings are described in [.env.example](./.env.example).

## Project layout

```
config/       Content Security Policy and the pre-paint theme script
content/      Site content (see above)
e2e/          Browser tests
nginx/        Reverse proxy configs for both deployment options
scripts/      Asset generation, content check, local production server
src/
  components/ One file per page section, plus shared pieces
  lib/        Content loading, form validation, rate limiting, structured data
  pages/      The page, API routes, and generated robots/sitemap/manifest files
  styles/     Color tokens and shared styles
```

Colors are CSS variables in `src/styles/globals.css`, with one set per theme.

## Checks

```bash
make verify   # lint, types, unit tests, production build
make e2e      # browser tests against the production build
make audit    # dependency advisories
```

The browser tests run in Chromium and Safari's engine against the example content, so editing
`content/*.json` never breaks them. They cover seven screen sizes, automated accessibility checks in both themes, keyboard
use, the estimate form, security headers and rate limiting. CI runs everything on pull requests.

After changing the headline or the illustration, run the app and `yarn assets` to regenerate the
sharing image.

## Draft preview

Every push to `main` also publishes a static draft to
<https://invictus-solutions-llc.github.io/dsp/> for design feedback. It is saved from the real site,
using the public `content/*.example.json` files, so never put private details in those. The form
checks its fields but does not send, and search engines are asked not to list the page.

To see it before pushing, run `make preview`. To retire it, delete
`.github/workflows/preview.yml` and turn Pages off in the repository settings.

## Deploy

Pushing to `main` builds and publishes `ghcr.io/invictus-solutions-llc/dsp`. See
[DEPLOY.md](./DEPLOY.md) for server setup.
