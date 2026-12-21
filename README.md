# babakeegs.com

Static site for BabaKeegs (Keegan Brady), deployed with Cloudflare Pages from the `main` branch. No build step: the repo root is the site.

- `index.html` – home (listen, ceremonies, Heart Space Sanctuary, courses, shop, partners, booking form)
- `sanctuary/` – Heart Space Sanctuary
- `builds/<BUILD-ID>/` – NFC build pages for each device (one folder per build)
- `free/` – free workshop companions
- `_redirects` – Cloudflare Pages redirects; `404.html` – not-found page

The contact form posts to Formspree (form `xjgpkkln`).
