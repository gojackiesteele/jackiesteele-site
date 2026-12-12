# jackiesteele.dev

Jackie Steele's personal site: a single page with an interactive lake scene (tap the loon or the bike), an about section, work history, a photo gallery and contact links.

Built with [Next.js](https://nextjs.org) and hosted on Vercel.

## Where things live

- `app/page.tsx`: all the words on the page (intro, bio, jobs, contact links).
- `app/globals.css`: colors, fonts and layout.
- `components/LakeScene.tsx`: the loon and bike scene, including the sounds.
- `components/lakeArt.ts`: the drawing itself.
- `components/photos.ts`: the gallery list, in display order. Each photo has a description and a crop position.
- `public/photos/`: the image files.

## Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.
