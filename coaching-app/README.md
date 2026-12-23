# Coaching app

A web app that walks someone through a career change and job search in Switzerland: profile, target roles, CV with six templates, cover letter, application tracker with the monthly RAV record, interview practice and offer check. German and English.

## Run

```sh
npm ci
npm run dev        # http://localhost:5173
npm run typecheck && npm test
npm run e2e        # first: npx playwright install chromium
```

## Deploy

The build is a static site (`dist/`), so any static host works.

- **Vercel:** import the repository and set the root directory to `coaching-app`. `vercel.json` adds the security headers.
- **Docker:** `docker build -t coaching-app . && docker run -p 8080:8080 coaching-app`

Serve it over HTTPS. The app needs a secure context (`crypto.randomUUID`).

## Branding

| Variable | Effect |
| --- | --- |
| `VITE_BRAND_NAME` | Name in the header and tab title. Default `VivaCoaching`. |
| `VITE_LOGO_URL` | Logo image, for example `./brand/logo.svg` placed in `public/brand/` (not committed). |

The fonts are open-licence substitutes (Gilda Display, Hanken Grotesk), served from the app itself.

## Data and privacy

There is no server, account or tracking. Everything is kept in the browser's `localStorage`, can be exported and imported as JSON, and is lost if the browser's site data is cleared. Adding accounts, coach access or AI features changes this and needs a privacy notice under the Swiss FADP first.

## Code

- `src/schema.ts`: stored data, validated on load and import. Bump `version` and migrate when it changes incompatibly.
- `src/domain/`: CV checks, journey progress, RAV record, salary. Pure functions with unit tests.
- `src/components/Sheet.tsx`: the CV page, laid out at A4 size and scaled for the preview and the template thumbnails. To add a template: `templateIds` in `schema.ts`, an entry in `domain/cv.ts`, a `.t-<id>` block in `styles.css`.
- `src/views/`: one file per screen. The three home layouts are in `Home.tsx`.
