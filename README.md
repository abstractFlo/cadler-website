# cadler website

The website of cadler, the open-source code-CAD app, in German and English.
Built with Next.js (App Router), next-intl, Tailwind CSS and three.js, exported
as a static site.

Every page is a drawing sheet: a frame with fields, parts with their titles in
a margin column, and a title block as the footer. The home page opens with a
part in 3D that stands on its own drawing. There is one theme, cadler's own dark
one, and the interface is neutral on purpose: colour comes only from the part,
the logo, the pictures of the app and code, which looks as in cadler's editor
(`components/code.tsx`).

## Getting started

Node 24 and pnpm (the version is pinned in `package.json`).

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `pnpm dev` | Development server with hot reload |
| `pnpm build` | Static export into `out/` |
| `pnpm start` | Serves `out/` |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | TypeScript without emitting; needs a build or `pnpm exec next typegen` before the first run |
| `pnpm check:messages` | Checks that both languages have the same texts, tags and values |
| `pnpm check:contact` | Tests the service of the contact form |
| `pnpm icons` | Makes favicon and app icons from `lib/logo.ts` |
| `pnpm sync:cadler` | Copies version, pictures and measured times from a checkout of cadler (`CADLER_REPO=/path/to/cadler`) |
| `pnpm build:stage` | Builds the part of the 3D opening with cadler's kernel (same checkout) |

| Variable | Default | Used for |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://cadler.example` | Canonical URLs, social cards, sitemap, robots.txt |
| `NEXT_PUBLIC_CONTACT_EMAIL` | `hello@<host of NEXT_PUBLIC_SITE_URL>` | Contact address on the pages |

Both are built into the static files, so a change needs a new build.

The contact form (`/kontakt`) is the one thing that needs more than static files: `contact/` is a small service that
passes each message on as an email and stores nothing. A hidden field, the honeypot, keeps out programs that send
spam. It runs beside nginx from the same image and takes its mailbox from `CONTACT_EMAIL`, `SMTP_HOST`, `SMTP_PORT`,
`SMTP_USER` and `SMTP_PASSWORD`, set on GitHub (`.github/workflows/release.yml`). With `pnpm dev` there is no service,
so the form says that it could not send.

Every push is checked on GitHub: texts, types, lint, and the built site in a
container with its pages, redirects and 404s (`scripts/check-image.sh`). To try
the container yourself:

```bash
docker build --build-arg SITE_URL=https://cadler.example -t cadler-website . && docker run --rm -p 8080:80 cadler-website
```

## Project layout

```
app/
  (de)/               one folder per German address, without a prefix (/3d-druck)
  (en)/en/            the same for English, under /en (/en/3d-printing)
  global-not-found.tsx  the 404 page, in both languages
  globals.css         design tokens and the classes of the sheet
views/                the pages themselves, once for both languages
messages/de/ en/      the texts, one file per page or part of a page; meta.json has titles and descriptions
i18n/                 languages, addresses and links
components/           sheet building blocks, masthead, title block, stage/ (the 3D opening)
lib/                  pages and navigation, metadata, and texts that come with facts (changelog, comparison)
contact/              the service that sends the contact form as an email
content/              what `pnpm sync:cadler` copied from cadler
docker/               nginx configuration of the container
```

Build new pages from the Tailwind theme in [`app/globals.css`](app/globals.css)
(`bg-paper`, `text-ink-2`, `font-lettering`, `text-title`, ...) and the blocks in
[`components/sheet.tsx`](components/sheet.tsx) (`Sheet`, `Opening`, `Lead`,
`Actions`, `Part`, `Terms`).

## Languages

[next-intl](https://next-intl.dev) with German as the default (no prefix) and
English under `/en`, each with addresses of its own (`/3d-druck`,
`/en/3d-printing`). Every address is a real folder of the static export. Nobody
is redirected by browser language; the link in the masthead leads to the same
page in the other language and keeps the section.

- **A text**: change it in `messages/de/` and `messages/en/`. Texts with facts beside them
  (changelog, comparison) are in `lib/`, as `{ de, en }`. Missing and extra texts are found by the
  checks, a changed one is not: change its translation along with it.
- **A page**: its addresses in `i18n/routing.ts`, its name in `lib/pages.ts`, title and description in both
  `meta.json`, its view in `views/`, and a `page.tsx` in `app/(de)` and `app/(en)/en`. Sitemap, hreflang
  and the language link follow from that.
- **Client components** get their words as props, so the messages are not sent to visitors.
- **Section ids** (`#comparison`) are English and the same in both languages.
- English is British (licence, colour) and names buttons as cadler's English interface does.

## The 3D opening

[`components/stage`](components/stage) shows a volume control whose bodies were
built by cadler's kernel, lit and moved with three.js. Scrolling takes it down to
its drawing, builds it from its 29 lines of code, pulls it apart and cuts it open.
The knob and the slider set its width, and the drawing under it is drawn anew.

| File | What it does |
| --- | --- |
| `stage.tsx`, `stage.css` | Markup from the server and its styles; the texts are plain HTML |
| `live-stage.tsx`, `drive.ts` | Follow the scroll, bring the texts and the code lines, start and stop the scene |
| `way.ts` | Which scroll distance is which scene, and which code lines build what |
| `scene.ts`, `materials.ts`, `print.ts`, `views.ts`, `marks.ts` | The part, its surfaces, the drawing, the camera, position numbers and sizes |
| `words.ts` | The words that the stage draws itself, in the language of the page |
| `part.cdlr` → `part.bin`, `part.json` | The part and its bodies (`pnpm build:stage`) |

- three.js and the bodies load after the page, only on the home page and only in browsers with WebGL 2.
- Without WebGL 2, without JavaScript or on slow machines the scenes are still pictures
  (`public/stage/<language>/still-*.webp`). They are screenshots of the stage: take new ones in both
  languages when the part changes, and `lib/og-part-<language>.png` with them.
  `/?3d` keeps the stage live however slow it is.
- With reduced motion, whole scenes follow each other without anything moving in between.

## Masthead and links within a page

The masthead floats at the top of the window, on the home page only below the stage
(`components/floating.tsx`). Links to a section glide there; of a way longer than a window and a half
only the end is seen, so that nobody rushes through all scenes of the stage (`i18n/glide.ts`).

## Rules for every page

- One `h1`, a title and a description of its own in each language, and a canonical URL.
- An unknown address answers with status 404 and the designed page, never with a redirect or a
  rewrite to the home page.
- No cookies, no tracking, nothing stored in the browser, no requests to other servers.
- Sample code is built by cadler's kernel before it goes on a page, also at the ends of its sliders.

## Content from cadler

What cadler knows itself is copied, not typed in by hand (`pnpm sync:cadler`):

| From cadler | To |
| --- | --- |
| `package.json`, `git log` | `content/release.json`: version and date in the title block and on the drawing |
| `comparison/values.json` | `content/measurements.json`: measured times |
| `docs/pictures/*.webp` | `public/pictures/` |
