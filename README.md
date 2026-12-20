# flickbean

Browser game. Rub, don't tap. Live: https://flickbean.jonbailey.xyz/

Adults only. Visitors must check "I am 18 or older" before play.

v1.4.0  Keyboard play with the arrow keys. Styled 404 and error pages. Dialogs keep focus, close on Escape and fit small screens. Security headers on every page. Lighter first load.
v1.3.1  Visit counter loads only after the 18+ check. Heat and frenzy meters have names for screen readers. Small labels are easier to read.
v1.3.0  Daily streak. Consecutive UTC claims add a small bonus, capped at 8 days. js-yaml 4.3.2. brace-expansion 1.1.21 and 5.0.12.
v1.2.1  Hits widget waits for 18+ confirm.
v1.2    18+ confirmation gate.
v1.1    Daily Flick, mute, share cards, OG tweet image.

```bash
npm install
npm run dev
```

Dev server listens on port 8080.

## Checks

```bash
npm test
npm run typecheck
npm run lint
npm run test:browser
```

`npm test` runs the daily-streak, keyboard and page-header checks. `npm run test:browser` starts its own dev server (stop any other one first) and checks the 404 page, focus, keyboard play, small-screen dialogs and damaged saves in headless Chromium. `node scripts/test-age-gate.mjs` checks the 18+ gate against a running dev server.

## Sign-in

Sign-in talks to this app at `/api/auth/*`. It stays off unless a broker client is configured. The public deploy sets `VITE_AUTH_ENABLED=false`.

When sign-in is on, the identity provider redirects back to `/api/auth/oauth2/callback/<provider>` (`grok-google` or `grok-x`). Better Auth 1.7 handles that login on `/api/auth/callback/<provider>`. This app keeps sending the older redirect and maps that request onto the new handler, so an existing registration can stay as it is. Preview hosts still use `https://*.grok-sandbox.com/api/auth/oauth2/callback/*`.

## Deploy

Live host is Cloudflare Pages: https://flickbean.jonbailey.xyz/

```bash
NITRO_PRESET=cloudflare_pages VITE_AUTH_ENABLED=false npm run build
npx wrangler pages deploy dist --project-name=flickbean-jonbailey
```

Windows helper: `deploy.ps1` (rewrites `public/og.jpg`, then the same build).

Vercel: from this root, `vercel deploy` or `vercel --prod`. Set `VITE_AUTH_ENABLED=false`. Do not commit `.vercel`. Point the custom domain at that project if you switch hosts.

Optional job file: `.github/workflows/pages.yml`.

MIT. Issues on this repo only.
