# cadler website

The website of cadler, the open-source code-CAD app, in German and English.
Built with Next.js (App Router), next-intl and Tailwind CSS, and run
by the Next.js server.

Every page is a drawing sheet: a frame with fields, parts with their titles in
a margin column, and a title block as the footer. The home page opens with a
part in cadler, beside its code. There is one theme, cadler's own dark
one, and the interface is neutral on purpose: color comes only from the logo,
the pictures of the app and code, which looks as in cadler's editor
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
| `pnpm build` | Builds the server into `.next/standalone` |
| `pnpm start` | Starts what `pnpm build` made |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | TypeScript without emitting; needs a build or `pnpm exec next typegen` before the first run |
| `pnpm check:messages` | Checks that both languages have the same texts, tags and values |
| `pnpm check:contact` | Tests how the contact form is answered |
| `pnpm check:report` | Tests how a report from cadler is answered and what its email holds |
| `pnpm check:release` | Tests how the newest release is read from GitHub's answer |
| `pnpm icons` | Makes favicon and app icons from `lib/logo.ts` |
| `pnpm sync:version` | Writes cadler's newest releases on GitHub to `content/releases.json` |
| `pnpm sync:cadler` | Copies pictures and measured times from a checkout of cadler (`CADLER_REPO=/path/to/cadler`) |

| Variable | Default | Used for |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://cadler.example` | Canonical URLs, social cards, sitemap, robots.txt |
| `NEXT_PUBLIC_CONTACT_EMAIL` | `hello@<host of NEXT_PUBLIC_SITE_URL>` | Contact address on the pages |

Both are built into the pages, so a change needs a new build.

The contact form (`/kontakt`) posts to `app/api/contact`, which passes each message on as an email and stores nothing.
A hidden field, the honeypot, keeps out programs that send spam, and nobody can send more than five times a minute.
What a message has to be stands in `lib/contact/schema.ts` (Zod), for the browser and the server alike.
The server takes its mail server from `SMTP_HOST`, `SMTP_PORT` (587 where it is not set), `SMTP_USER` and
`SMTP_PASSWORD` when it runs; for `pnpm dev` they can stand in `.env.local`. Without them the form says that it could
not send.

cadler sends its reports of bugs and wishes to `app/api/report`, which passes them on to `no-reply@cadler.de` with
their pictures and code, and stores nothing. It takes PNG, JPEG and WebP by what is in the file, at most 8 and 10 MB
together, 5 reports an hour from one visitor and 100 a day from all, and from no page but the web app and the window of
the desktop app. That mailbox is on the same mail server, with `REPORT_SMTP_USER` and `REPORT_SMTP_PASSWORD`.

Every push is checked on GitHub: texts, types, lint, and the built site in a
container with its pages, redirects and 404s (`scripts/check-image.sh`). To try
the container yourself:

```bash
docker build --build-arg SITE_URL=https://cadler.example -t cadler-website . && docker run --rm -p 8080:3000 cadler-website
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
components/           sheet building blocks, masthead, title block
lib/                  pages and navigation, metadata, and texts that come with facts (comparison)
content/              what `pnpm sync:version` and `pnpm sync:cadler` got from cadler
docker/               the stack that runs on the server
```

Build new pages from the Tailwind theme in [`app/globals.css`](app/globals.css)
(`bg-paper`, `text-ink-2`, `font-lettering`, `text-title`, ...) and the blocks in
[`components/sheet.tsx`](components/sheet.tsx) (`Sheet`, `Opening`, `Lead`,
`Actions`, `Part`, `Terms`).

## Languages

[next-intl](https://next-intl.dev) with German as the default (no prefix) and
English under `/en`, each with addresses of its own (`/3d-druck`,
`/en/3d-printing`). Every address is a real folder. Nobody
is redirected by browser language; the link in the masthead leads to the same
page in the other language and keeps the section.

- **A text**: change it in `messages/de/` and `messages/en/`. Texts with facts beside them
  (comparison) are in `lib/`, as `{ de, en }`. Missing and extra texts are found by the
  checks, a changed one is not: change its translation along with it.
- **A page**: its addresses in `i18n/routing.ts`, its name in `lib/pages.ts`, title and description in both
  `meta.json`, its view in `views/`, and a `page.tsx` in `app/(de)` and `app/(en)/en`. Sitemap, hreflang
  and the language link follow from that.
- **Client components** get their words as props, so the messages are not sent to visitors.
- **Section ids** (`#comparison`) are English and the same in both languages.
- English is American (license, color). Buttons are named as in cadler's English interface.

## Masthead and links within a page

The masthead stays at the top of the window (`components/floating.tsx`). Links to a section glide there
(`i18n/glide.ts`).

## Rules for every page

- One `h1`, a title and a description of its own in each language, and a canonical URL.
- An unknown address answers with status 404 and the designed page, never with a redirect or a
  rewrite to the home page.
- No cookies, no tracking, nothing stored in the browser, no requests from the browser to other servers.
- Sample code is built by cadler's kernel before it goes on a page, also at the ends of its sliders.

## Content from cadler

What cadler knows itself is copied, not typed in by hand:

| From cadler | To | With |
| --- | --- | --- |
| releases on GitHub | `content/releases.json`: the newest five and the nightly build, the fallback | `pnpm sync:version` |
| `checks/comparison/values.json` | `content/measurements.json`: measured times | `pnpm sync:cadler` |
| `docs/pictures/*.webp` | `public/pictures/`, `lib/og-part.png` | `pnpm sync:cadler` |

The version and date on the pages and the whole changelog come from GitHub by themselves (`lib/release/`): the server
asks for the releases and keeps the answer for an hour. Then the pages are made anew, without a new build. The
visitor's browser never contacts GitHub. While GitHub does not answer, or names no release `vX.Y.Z`, the pages show
`content/releases.json`, also after a build during which it did not.

The changelog shows the newest five releases, each with five highlights and all other changes to unfold, and the
pre-release `nightly` where it is newer than the newest release. It reads their text (`lib/release/notes.ts`): an opening sentence that begins in bold, topics
as headings, one change per list entry, the most important first. The topic "Get cadler" is left out.

The comparison names the version it was checked against by hand: `comparisonVersion` in `lib/comparison.ts`.
