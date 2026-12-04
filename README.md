# Clones

Learning clones of real-world websites, rebuilt from scratch, one folder per project.

**Live demo:** https://clones-eight.vercel.app (the `lamborghini/` rebuild)

## What it is

Each folder is a separate app that rebuilds part of an existing public website to practise front-end work: page structure, layout, client-side menus and sliders, and static generation. Every folder is deployed as its own Vercel project (Root Directory = folder name) from this one repository.

| Folder | Stack | What it is |
| --- | --- | --- |
| [`lamborghini/`](lamborghini) | Next.js 16 | Static rebuild of the home page, 19 model pages and 42 news articles of lamborghini.com, generated from an HTTrack mirror. See [its README](lamborghini/README.md) for how the content is extracted and what was left out. |

These are unofficial demos made for learning. They are not affiliated with or endorsed by the companies whose sites they copy, and all trademarks, images and text belong to their owners.

## Tech stack

- Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4
- Every page is generated at build time (SSG); no server-side data
- Python 3 script (`lamborghini/scripts/extract.py`) that turns the mirrored pages into JSON content

## How to run

Each clone is a standalone npm project. You need Node.js 20.9 or newer (required by Next.js 16).

```bash
cd lamborghini
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```
