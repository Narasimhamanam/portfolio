# Narasimha Manam · Refraction

A responsive portfolio built with React 18, Vite, strict TypeScript, React Router, Lenis and Motion. The fonts, project captures and résumé are served locally. The site requires no API keys.

## Rendering

The hero uses a procedural WebGL 2 trefoil in `src/studio/Prism.tsx`. The tube shares vertices between faces. The fragment shader approximates a glass surface using reflected and refracted directions in an analytic lighting environment. It requires no model, texture or remote asset.

Animation is capped at 30 fps and stops outside the viewport, in hidden tabs, in project dialogs and on pause. Devices with a coarse pointer or up to four logical cores receive one frame at up to 480 pixels per side. Reduced motion disables scrolling interpolation and decorative animation. A CSS sculpture remains available if WebGL is unavailable or loses context.

The Open Graph image is the existing `public/preview.jpg`. It still depicts the earlier design.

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

## Portrait sequence

The About section samples the local transparent WebP to position the particles. Scrolling moves them from a cloud into the photo silhouette and then into a circular light structure. Scrolling back restores the portrait. Pausing motion or enabling reduced motion shows the ordinary image. Use a transparent 4:5 crop for future replacements.
