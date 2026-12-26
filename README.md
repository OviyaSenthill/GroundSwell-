# Groundswell

> **`new-look` branch:** `/` serves the static homepage in `public/` (`index.html`, `styles.css`, `site.js`, `assets/`).
> Edit its words in `public/index.html`. Connect the form with the steps in `forms/README.md` before going live; until then
> no invitation requests are saved. The previous design, described below, is at `/original` for comparison.

Marketing site for Groundswell, an invite-only summit at UC San Diego.
Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion and a small raw WebGL shader.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Before launch

In `content.ts`, replace the two placeholders at the top of the file:

- `interestForm`: `[INTEREST FORM URL]`, the full form URL
- `contactEmail`: `[CONTACT EMAIL]`, the address only, without `mailto:`

Until then, the buttons in the two cards at the bottom of the page do not lead anywhere useful.

## Edit the content

All copy, links, stats and page metadata are in `content.ts`. Save the file and the dev server updates.

- Section order: `app/page.tsx`
- Colours and fonts: the top of `app/globals.css`. Each section picks a `surface-*` class (foam, tide, sand or deep) that sets its text and border colours. The wave art and the dot visual keep their own colours, in `scripts/build-wave.mjs` and `components/visuals/RoomField.tsx`.
- Social card: replace `app/opengraph-image.png` (1200 x 630) and its `.alt.txt`. It is an image, so it does not follow edits to `content.ts`.
- Icons: `app/icon.svg`, `app/favicon.ico`, `app/apple-icon.png`

## Change the hero wave

`scripts/build-wave.mjs` draws the wave as three SVG layers in `public/wave`. Edit shapes or colours there, then run:

```bash
npm run wave
```

The SVGs load first. Where a GPU is available, `lib/wave-gl.ts` animates the same three layers in a WebGL shader, and pauses when the hero is off screen or the tab is hidden. The still picture stays for reduced motion, missing WebGL, or a device that can't keep up. Speed and movement are the numbers in the fragment shader.

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. At vercel.com/new, import the repository. The defaults are correct and no environment variables are needed.
3. Add your domain under Settings > Domains, then redeploy so social image links use it.
