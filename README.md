# No Signals. — website

Next.js (App Router) storefront with a Three.js hero, 3D book pages and free online puzzles.

## Run locally

```
npm install
npm run dev        # http://localhost:3000
```

## Deploy on Vercel

1. Push this repo to GitHub.
2. In Vercel: **Add New → Project →** import the repo.
3. Set **Root Directory** to `website` (the framework is detected as Next.js automatically).
4. Deploy. No environment variables are needed.

## Launch switch for each volume

At the top of `lib/data.js`:

```js
export const VOLUME_STATUS = {
  1: env[1] || "live",
  2: env[2] || "soon",
};
```

| Value | What visitors see |
| --- | --- |
| `"live"` | Books and Full Set on sale, in the bag and checkout |
| `"soon"` | "Coming soon" teaser + Notify me on WhatsApp; book pages are previews and can't be bought |
| `"off"` | Hidden everywhere, no pages |

To launch Vol. 02, change `2: env[2] || "soon"` to `"live"` and push, **or** without touching code:
Vercel → Project → Settings → Environment Variables → add `NEXT_PUBLIC_VOL2` = `live` (or `soon` / `off`) → Redeploy.

Vol. 02 covers are in `public/covers/v2/`; its book pages are `/book/v2-mix`, `/book/v2-sudoku`, …

## Edit the shop

Prices, WhatsApp number, UPI ID, Instagram and all book text live in `lib/data.js`.
Every price and saving shown on the site is calculated from that file.

| Folder | What's in it |
| --- | --- |
| `app/` | Pages: home `/`, books `/book/[id]`, games `/play` |
| `components/` | Nav, bag drawer + WhatsApp checkout, cards, 3D viewers |
| `lib/` | Shop data, puzzle generators (`games.js`), Three.js scenes (`three/`) |
| `public/covers/` | Book cover images |
