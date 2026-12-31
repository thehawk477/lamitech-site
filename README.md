# Lami Tech Repair website

Website for Lami Tech Repair, game console and controller repair in Peabody and the North Shore, MA.

Live: https://www.lamitechrepair.com (test site: https://staging.lamitechrepair.pages.dev)

## How it's hosted
Cloudflare Pages, connected to this repo. Every push to `main` deploys the live site. Changes go to `staging` first.

Cloudflare Pages settings:
- Production branch: `main`
- Framework preset: None
- Build command: (empty)
- Build output directory: `/`

## Files
- `index.html` - home page; other pages: shop, legal, drift-test, consoles, controllers, which-model and the 4 repair pages (styles and script inline)
- `motion.css`, `motion.js` - animations and the plus contact button shared by every page. `motion.js` has its own copy of the phone number and email: change them there too. Pages and these two files are served with `max-age=0, must-revalidate` (see `_headers`, including the clean addresses like `/ps5-repair`), so browsers check for a new copy every visit; still raise the `?v=3` number when either file changes, as a belt-and-braces cache break. Images and fonts are cached for a week, so give a changed image a new `?v=` number too
- Uptime Kuma on the mini PC looks for the words "What needs fixing?" on Home. If that heading changes, change the keyword there too, or it reports the site as down
- `_redirects` - old page addresses forwarded to current ones
- `favicon.ico`, `favicon.png`, `apple-touch-icon.png` - browser and phone icons
- `og-image.png` - preview image when the link is shared on Facebook or in texts
- `robots.txt`, `sitemap.xml` - help search engines find the site

## Contact
(857) 244-1258 · lamitechrepair@gmail.com
