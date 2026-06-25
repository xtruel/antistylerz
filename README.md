# ANTISTYLERZ

Underground social network & marketplace for graffiti and street art culture.
Bilingual (EN / 日本語), raw photocopied-zine aesthetic. Frontend-only (React + Vite + Tailwind), mock data — backend (auth, storage, payments) to be wired later.

## Run locally

**Prerequisites:** Node.js

```bash
npm install
npm run dev
```

App runs at http://localhost:3000

## Build

```bash
npm run build      # outputs to ./dist
npm run preview    # preview the production build
```

## Deploy (Render)

This repo ships a `render.yaml` Blueprint. On [render.com](https://render.com):
New + → Blueprint → connect this repo → Apply. It deploys as a Static Site
(build `npm install && npm run build`, publish dir `dist`).
