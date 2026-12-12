# Narasimha Manam — Portfolio

A responsive personal portfolio with project case studies, experience and contact links.

## Run locally

Requires Node.js 22 or newer.

```sh
npm ci
npm run dev
```

## Production and checks

```sh
npm run build
npm run preview
npx playwright install chromium
npm test
```

The production build includes TypeScript checking. Playwright checks desktop and mobile layouts, project dialogs, navigation, reduced-motion behavior and direct routes. GitHub Actions runs the build and browser checks on pushes and pull requests.

## Structure

- `src/studio/Portfolio.tsx`: portfolio content, navigation, case studies and contact interactions.
- `src/studio/studio.css`: responsive design and reduced-motion styles.
- `src/config.ts`: profile, contact, resume and experience data.


## Deployment

Existing Vercel deployment: https://narasimha-manam-portfolio.vercel.app

Build command: `npm run build`; output directory: `dist`. `vercel.json` supplies the SPA rewrite for `/play` and `/myworks` (the former redirects home). On another static host, configure an equivalent rewrite from `/*` to `/index.html` with status 200. No environment secrets are needed for the portfolio.
