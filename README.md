# Narasimha Manam · Liquid Aurora

A responsive portfolio built with React 18, Vite, strict TypeScript, React Router, Lenis and Motion. The fonts, project captures and résumé are served locally. The site requires no API keys.

![Desktop portfolio preview](public/preview.jpg)

## Development

Use Node.js 22 or later.

```sh
npm ci
npm run dev
```

## Verify the production build

```sh
npm run build
npx playwright install chromium
npm test
npm run preview
```

With the preview running, audit the mobile build in a second terminal using `npx lighthouse http://localhost:4173 --view`. Playwright checks project filters and dialogs, navigation history, the old routes, image loading, viewport overflow, email copying and PDF availability.

## Maintenance

- Edit the six typed project records, experience, education, skills and contact details in `src/config.ts`. Only set a demo URL after checking that the deployed interface loads.
- The ADAM-1 Enhanced and Simha AI demos were checked on Render. Other cards link to source only. The loan dashboard simulates probabilities. Its Flask inference endpoint is separate.
- Screenshots under `public/projects` come from local frontend builds. DSA Master uses its standalone landing screen. The loan screenshot omits the remote decorative animation. CineSnap shows the login screen.
- The one-page PDF in `public/Narasimha-Manam-Resume.pdf` was compiled from portfolio details. Replace it at the same path when updating the résumé.
- The styling and responsive dock live in `src/studio`. The aurora pauses in background tabs and honors reduced motion. Native view transitions enhance project details on supported browsers.
- Vercel serves `dist` with the SPA rewrite in `vercel.json`. The legacy /myworks URL opens Projects. Unknown routes, including /play, redirect home. Review the feature branch before merging to main.
