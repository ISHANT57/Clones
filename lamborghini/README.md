# Lamborghini – Next.js rebuild

An unofficial demo that rebuilds part of lamborghini.com, for learning. It starts from an HTTrack mirror
(`../lamborghini-mirror`). All trademarks, images and texts belong to Automobili Lamborghini S.p.A.
Do not deploy it publicly as if it were the real site.

## Stack

- Next.js 16 (App Router, Turbopack) with React 19, TypeScript and Tailwind CSS 4
- Every page is generated at build time (SSG). The app needs no server-side data.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Pages

| Route | Source in mirror |
| --- | --- |
| `/` | `en-en.html` |
| `/models`, `/models/**` | `en-en/models*.html(.tmp)`: 19 pages |
| `/news`, `/news/*` | `en-en/news*.html(.tmp)`: 42 articles |

Links to pages outside this set go to the live lamborghini.com.

## How content works

The original site was also a Next.js app. Each mirrored page embeds its CMS data in
`<script id="__NEXT_DATA__">`. `scripts/extract.py` reads that data and:

- turns every CMS component into a small `Block` shape (`src/lib/content.ts`)
- writes `src/content/pages/*.json`, `site.json` (menus, footer) and `manifest.json` (routes)
- cleans all rich text with an allowlist sanitizer before it is rendered
- copies mirrored assets to `public/mirror/`. Assets that were never mirrored load from lamborghini.com

To regenerate the content after you change the extractor or the mirror, run:

```bash
python3 scripts/extract.py ../lamborghini-mirror/www.lamborghini.com
```

`src/components/Blocks.tsx` maps each block type to a component. Types without their own
component fall back to a generic renderer.

## Problems fixed from the mirror

- The crawl never finished: `hts-in_progress.lock` is still there, and many pages were saved as `*.html.tmp`.
  The `.tmp` files are complete pages, so the extractor reads them too.
- Only 7 of the original JS chunks were downloaded, so no menu, slider or tab worked. The rebuild has
  its own client components for all of these.
- The pages loaded outside scripts (OneTrust, Dynatrace). The rebuild loads none.
- The mirror's links pointed into its own folder layout, and many were broken. Links are now rewritten to clean routes.
- `{{placeholder}}` labels and `FOOTER_YEAR` were filled in on the client by the original app. They are now filled in at build time.
- Only the first 7 news items were in the mirror (the rest came from an API). `/news` now lists all 42 mirrored articles.

## Known limitations

- Videos came from a third-party player (Meride) and are not in the mirror. Poster images are shown
  in their place. Video-only hero slides use the page's share image.
- The 3D viewer, AR, the configurator and the dealer or enquiry forms are left out. Their buttons link to the live site.
- English only (`en-en`). The mirror also has `it`, `de`, `fr`, `es`, `cn`, `jp` and `ko`, and the extractor
  could handle them with a `LOCALE` parameter.
