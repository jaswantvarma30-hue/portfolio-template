# Portfolio template

An award-style personal portfolio built with plain HTML, CSS and JavaScript. There's no framework and no build step. It includes:

- **A WebGL hero.** Your photo tears into sliding pixel blocks under the pointer, while work cards orbit and curl with the scroll.
- **A liquid page effect.** Sections drag like a thick liquid under the mouse.
- **Clickable case studies.** Each project opens as a working mini-app filled with sample data.
- **Experience chapters.** Each company gets its own page with its own colours and its own little world, including an optional 3D office floor built in three.js.
- **A sideways experience timeline, a toolkit, numbers that count up and a contact page.**
- **Extras:** a music toggle, sound effects, a lights-off mode and local clocks.
- **An optional chat bot.** It answers visitors' questions about you, using Claude if you add an API key and scripted answers if you don't.

Everything personal in it is placeholder content: **Alex Morgan**, five made-up companies (Northwind, Brightline/Hirewell, Kitepoint, Juniper Goods, Gigloft), sample numbers, silhouette photos, simple logos and an original music loop. Swap them for your own.

## Run it locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` straight from disk won't work, because browsers block ES modules and WebGL textures on `file://`.

## Make it yours

Work through this list in order. Afterwards, search the project for the leftover placeholders (see the end of this section).

### 1. Name, contact and location

| What | Where |
|---|---|
| Name, page title, meta description, headings, About copy, contact copy | `index.html` |
| Email | `index.html` (contact button) and `js/v8.js` (`const EMAIL`) |
| Email and LinkedIn used by the chat bot | `js/bot.js` (top of file, `MAIL` and `LI`) |
| LinkedIn link | `index.html` (two places) |
| Your city's clock | `index.html` (`London (UK)` label) and `js/v8.js` (`timeZone: 'Europe/London'`) |
| Footer copyright | `index.html` (`2026 © Alex Morgan`) |

### 2. Photos

| File | Size | Notes |
|---|---|---|
| `assets/portrait.webp` | 1122 × 1402 | Hero and contact photo. Use a **cut-out with a transparent background** for the best effect. |
| `assets/about.webp` | 1725 × 1860 | About section photo |
| `assets/awards/award-1600.webp`, `award-960.webp` | 1600 × 1131, 960 × 679 | Optional certificate in the third experience chapter |

If your images have different sizes, update the `width` and `height` attributes in `index.html` to match.

### 3. Companies and experience

The five experience "slots" are `c1` to `c5`. Each slot has:

- a logo: `assets/logos/c1.svg` … `c5.svg` (any image format works; update the path in `js/v8.js` and `js/chapters.js`)
- a timeline entry: the `STOPS` list in `js/v8.js`
- a full chapter page: the `CH` object in `js/chapters.js` (text), plus `js/ch-c1.js` … `js/ch-c5.js` and `css/ch-c1.css` … `css/ch-c5.css` (each chapter's own illustration)

To use fewer than five companies, remove the slot's entries from `CARDS` and `STOPS` in `js/v8.js` and from `CH` in `js/chapters.js`. Then drop its `<link>` and `<script>` tags from `index.html`.

### 4. Work cards and case studies

- **Orbiting cards:** the `CARDS` list in `js/v8.js`. Each card opens the case named by its `key`.
- **Case studies:** the `CASES` object near the end of `js/cases.js`, which holds the title, summary, meta, stats, steps and screens. The interactive screens above it use sample data, so rewrite or delete them to fit your projects.
- **Systems list:** the `SYS` list in `js/v8.js`.
- **The 3D office floor** (`js/floor.js`) is shown inside the first chapter. To leave it out, remove the floor section from `js/ch-c1.js`.

**The WebGL hero draws the cards from pictures**, `assets/cards/0.webp` to `15.webp`, at 492 × 657 each and in the same order as `CARDS`. After changing the cards, re-shoot them: open the site, take a screenshot of each card at about 3.8× zoom, and save it at that size. If a picture doesn't match its card, the WebGL version shows the old picture.

### 5. Numbers, process and toolkit

- **Count-up numbers, the before/after bar and the four "How I work" steps:** the `process` section of `index.html`.
- **Toolkit:** the `SKILLS` list in `js/v8.js`.

### 6. Chat bot (optional)

The bot always works with scripted answers, which live in the `K` list near the top of `js/bot.js`. To let it answer freely with Claude:

1. Rewrite the facts in `api/_profile.js`. They are the only things the bot is allowed to say about you.
2. In Vercel, add an environment variable `ANTHROPIC_API_KEY` with your key. Optionally add `CHAT_MODEL` to pick a different model.
3. **Set a monthly spend limit on that key** in the Anthropic Console. The bot limits each visitor, but only on a best-effort basis.

### 7. Music and sounds

`assets/music/theme.mp3` is an original placeholder loop, free to use. To use your own track, replace the file and keep the name. Only use music you have a licence to play on a public website. Buying a song usually doesn't include that licence.

### 8. Colours and fonts

The colours are CSS variables in the `:root` block at the top of `css/v8.css`. The fonts are in `assets/fonts/` under the SIL Open Font License, and their licence files must stay with them.

### Find the leftovers

```
grep -rniE "alex|morgan|northwind|brightline|hirewell|kitepoint|juniper|gigloft|example\.com|your-profile|london" --exclude-dir=vendor .
```

## Deploy

### Vercel (recommended, needed for the AI chat bot)

1. Push your copy to GitHub.
2. In Vercel, choose **Add New → Project**, import the repo, set Framework Preset to **Other**, and leave the build, output and install settings empty.
3. Deploy. Every push to `main` redeploys.

`vercel.json` already sets security headers: a strict Content-Security-Policy, X-Frame-Options, HSTS and others. It also stops `README.md` and `package.json` from being served. If you add an inline `<script>`, an outside script or a font CDN, update the CSP in `vercel.json`, or the browser will block it. The importmap's hash is already allowed. If you change the importmap, put the new hash in the CSP.

### Any static host

Netlify, GitHub Pages and Cloudflare Pages all work for everything except the AI chat bot, which falls back to scripted answers. Copy the headers from `vercel.json` into your host's own format, such as a `_headers` file on Netlify or Cloudflare.

## Tips

- When you change a CSS or JS file, bump its `?v=` number in `index.html` so visitors don't get a cached copy.
- Keep personal data you don't want scraped, like your phone number or home address, out of the page. Anything in the HTML or JS is public.
- three.js (MIT) is vendored in `js/vendor/` with its licence.

## Licence

MIT. See `LICENSE`. Fonts and three.js keep their own licences, included alongside them.
