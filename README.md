# babakeegs.com

Static site for BabaKeegs (Keegan Brady), deployed with Cloudflare Pages from the `main` branch. No build step: the repo root is the site.

- `index.html` – home (listen, ceremonies, Heart Space Sanctuary, courses, shop, partners, booking form)
- `sanctuary/` – Heart Space Sanctuary
- `builds/<BUILD-ID>/` – NFC build pages for each device (one folder per build)
- `free/` – free workshop companions
- `_redirects` – Cloudflare Pages redirects; `404.html` – not-found page

The contact form posts to Formspree (form `xjgpkkln`).

## Booking system (no third-party apps)

- `/book/` booking page + AI booking assistant (`booking.js`)
- `functions/api/` Cloudflare Pages Functions: `availability`, `book`, `chat` (Workers AI), `contact`, `admin`
- Hours and offerings: `functions/_lib/config.js` (Mon–Fri 10–5 Eastern, 24h notice, weekends by request)
- Storage: Cloudflare D1 database bound as `DB` (schema in `schema.sql`)
- Email: `worker-mailer/` Worker with a `send_email` binding `SEB`, called from Pages via service binding `MAILER`; mail goes to the verified inbox
- AI: Workers AI bound as `AI`
- Admin: `/admin/` with the `ADMIN_KEY` environment variable; optional `PAYMENT_URL` shows a pay button after booking

## Muted: Mycology (Dec 21, 2026)
The mycology offering is hidden but kept. To bring it back: restore the cards/links removed in commits
"Mute mycology" and "Strip mycology markers" (git show them), remove the /mycology redirects in _redirects,
remove the robots noindex tag in mycology/index.html, re-add the sitemap entry, and uncomment
'mycology-lesson' in booking.js, functions/_lib/config.js and the chat.js prompt line.
