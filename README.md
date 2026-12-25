# ॥ Maa Ādya Mahākālī Sahasranāma ॥

[![Live Site](https://img.shields.io/badge/Live%20Site-1000namesofmakali.com-crimson?style=flat-square)](https://1000namesofmakali.com/)
[![Public Repo](https://img.shields.io/badge/Public%20Repo-GitHub-181717?style=flat-square&logo=github)](https://github.com/09ashishkapoor/1000namesofmaadya)
[![Built with Astro](https://img.shields.io/badge/Built%20with-Astro-FF5D01?style=flat-square&logo=astro&logoColor=white)](https://astro.build)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

A live devotional website for reading and studying the **1,072 sacred names of Maa Ādya Mahākālī** with English meanings and elaborations.

- **Live website:** [https://1000namesofmakali.com/](https://1000namesofmakali.com/)
- **Public repository:** [https://github.com/09ashishkapoor/1000namesofmaadya](https://github.com/09ashishkapoor/1000namesofmaadya)

---

## About

This project exists to support devotional reading and spiritual study of the Maa Ādya Mahākālī Sahasranāma. It is designed as a calm, mobile-first reading experience for returning devotees and first-time readers who want to move through the names with focus and reverence.

The site is static, fast, searchable, and open source. It requires no backend API at runtime.

---

## Features

- **1,072 sacred names** with English meanings and detailed elaborations
- **The Pothi** — a paper-on-desk reading system: one stylesheet, one running head, one colophon on every page
- **Search on every page** for finding names or meanings quickly
- **The reader's place is kept** in the browser, so the cover offers to continue from the last name read
- **Reading pagination** in sets of 11 names for slower devotional pacing
- **Devanagari first** — the reader server-renders its first set of eleven with Devanagari, IAST and meaning, so the text is readable without JavaScript
- **Night reading** on every page — a button in the running head, a pre-paint script so the choice never flashes, and a warm ink-black token set (not an inversion)
- **Static names reference pages** for all [1,000 names of Maa Kali](https://1000namesofmakali.com/names/) — the hub plus range and per-name pages for SEO, sharing, and no-JavaScript access
- **Individual name pages** at `/names/<slug>/` with Devanagari, IAST, alternate spellings, meaning, full elaboration, and links to names close in meaning
- **Theme pages** at `/themes/`: every name grouped by its English meaning, from the hand-edited `src/data/themes.json`
- **Head-term guides** for [108 names](https://1000namesofmakali.com/108-names-of-kali/), [1,008 names](https://1000namesofmakali.com/1008-names-of-kali/), [PDF](https://1000namesofmakali.com/kali-sahasranama-pdf/), [lyrics](https://1000namesofmakali.com/kali-sahasranama-lyrics/), and [benefits](https://1000namesofmakali.com/kali-sahasranama-benefits/)
- **Printable PDF edition** generated from the site data (68 pages, Devanagari + English, 2.57 MB) with the Maa Adya Mahakali devotional image on the cover
- **Generated sitemap** covering every URL, plus structured data (`Article`, `DefinedTerm`, `Book`, `FAQPage`, `BreadcrumbList`)
- **Crimson Pro + Tiro Devanagari Sanskrit** typography, with the same paper, ink and cinnabar tokens in both themes
- **Mobile-first interface** with large touch targets and resilient text wrapping
- **Design system documented in `design-demos/POTHI-SYSTEM.md`** (supersedes `PRODUCT.md`, `DESIGN.md` and `DESIGN.json`)
- **Readable offline** after one visit, and installable: `src/pages/sw.js.js` generates the service worker, which keeps the whole text on the device
- **Chanting view** at `/chant/` - one large name at a time by tap, swipe or key, with its own remembered place, the meaning if wanted, and a daily plan (108, 54, 27 or 11 names a day)
- **Name of the day** on the home page, the same for everyone on a given date
- **Text size** in three steps on every page, beside the night-reading control
- **Saved names and sharing** without an account; the list stays in the reader's browser
- **A share picture for every name** in `public/og/`, drawn by `npm run build:share-images`; run it after a name's Devanagari or IAST changes
- **Validation baseline** with unit tests, Playwright smoke tests, accessibility checks, visual snapshots, and performance budgets
- **Static deployment** suitable for Cloudflare Pages or any static host

---

## Tech Stack

| Layer     | Technology                                       |
| --------- | ------------------------------------------------ |
| Framework | [Astro](https://astro.build) static output       |
| Runtime   | Vanilla JavaScript ES modules                    |
| Styling   | Plain CSS with OKLCH design tokens               |
| Data      | Static JSON chunks in `public/data_chunk_*.json` |
| Testing   | Node.js regression tests + Playwright            |
| CI        | GitHub Actions validation and link checking      |
| Hosting   | Cloudflare Pages                                 |

---

## Project Structure

```text
├── src/
│   ├── data/name-mapping.json      # Generated spellings, slugs, page groups
│   ├── layouts/ReferenceLayout.astro # Shared chrome for any page except the landing page
│   ├── lib/staticNames.js          # Static names-page data helpers
│   └── pages/
│       ├── index.astro             # Main interactive reader
│       ├── names/                  # Hub, 100-name ranges, and per-name pages
│       ├── themes/                 # Theme index and one page per theme
│       ├── 108-names-of-kali/      # Head-term landing pages
│       ├── 1008-names-of-kali/
│       ├── kali-sahasranama-pdf/
│       ├── kali-sahasranama-lyrics/
│       ├── kali-sahasranama-benefits/
│       ├── about/ · contact/ · privacy/
│       └── sources/
├── seo/                            # SEO plan and generated-artifact pipelines
│   ├── build-name-mapping.mjs      # Devanagari/IAST → spelling mapping
│   ├── build-sitemap.mjs           # public/sitemap.xml (also runs in prebuild)
│   ├── build-print-pdf.mjs         # public/downloads/kali-sahasranama-names.pdf
│   ├── data/                       # Legacy spelling cache + overrides
│   ├── owner-actions.md            # External steps (Search Console, Cloudflare, backlinks)
│   └── name-mapping-report.md
├── public/
│   ├── app.js                      # Reader/search/pagination logic
│   ├── navigation.js               # Floating navigation controls
│   ├── search.js                   # Search implementation
│   ├── styles.css / styles.min.css # Interactive reader visual system CSS
│   ├── reference.css               # Static reference pages (sister-site design system)
│   ├── downloads/                  # Printable PDF edition
│   ├── data_chunk_1-6.json         # Chunked names dataset
│   ├── data_manifest.json          # Chunk metadata
│   ├── mahakali_sahasranama_meanings.json
│   ├── sw.js                       # Service worker
│   ├── sitemap.xml                 # Generated
│   └── robots.txt
├── playwright-tests/               # Browser, a11y, visual, and performance tests
├── tests/                          # Node regression tests
├── docs/validation-baseline.md     # Validation policy and update rules
├── PRODUCT.md                      # Product and brand context
├── DESIGN.md                       # Human-readable design system
└── DESIGN.json                     # Machine-readable design sidecar
```

---

## Local Development

### Prerequisites

- Node.js 22 recommended, Node.js 18+ should work for local development
- npm

### Install

```bash
npm install
```

### Run locally

```bash
npm run dev
```

Open the local URL printed by Astro, usually `http://localhost:4321`.

### Build

```bash
npm run build
```

`npm run build` regenerates `public/sitemap.xml` first (via the `prebuild` script) so every
name page and landing page is included.

### Rebuilding generated artifacts

```bash
node seo/build-name-mapping.mjs   # src/data/name-mapping.json + seo/name-mapping.csv
node seo/build-sitemap.mjs        # public/sitemap.xml
node seo/build-print-pdf.mjs      # public/downloads/kali-sahasranama-names.pdf (Chrome/Edge required)
```

The spelling mapping is generated, not hand-maintained: edit the transliteration helpers in
`seo/lib/transliterate.mjs` or add an entry to `seo/data/name-overrides.json`, then rerun the script.

### Preview the production build

```bash
npm run preview
```

---

## Validation

Run the full local validation suite before opening a pull request:

```bash
npm run validate
```

This runs:

1. Node regression tests
2. syntax checks for Playwright files
3. Astro production build
4. Playwright smoke tests
5. scoped axe accessibility check
6. visual regression snapshots
7. performance budget test

Useful commands:

```bash
npm run test:unit
npm run check:syntax
npm run test:browser
npm run test:browser:update
```

Use `npm run test:browser:update` only when a visual change is intentional, then review changed files in `playwright-tests/visual.spec.js-snapshots/` before committing.

See [`docs/validation-baseline.md`](docs/validation-baseline.md) for the test policy, CI behavior, and snapshot update rules.

---

## Data Notes

- The dataset contains **1,072 entries**.
- The interactive reader pre-renders the first 11 names and progressively loads the rest from chunked JSON.
- `public/data_manifest.json` describes the chunk count and total entry count.
- `public/mahakali_sahasranama_meanings.json` is kept as the full reference dataset.
- `src/data/name-mapping.json` is generated from the dataset: one row per name position plus one
  page group per unique name page (repeated names share a page). It carries the common English
  spelling, IAST, Devanagari, alternate spellings, and URL slug for each name.
- Static reference pages under `/names/` make the content available without relying only on client-side JavaScript.
- Every name page is generated at build time from `src/data/name-mapping.json`; no runtime database is involved.
- `seo/owner-actions.md` lists the external steps (Search Console, Bing, Cloudflare caching, PDF
  hosting, backlinks) that are done outside the repository.

---

## Design System

The site uses **The Pothi**, a paper-on-desk devotional reading system. It is documented in:

- [`design-demos/POTHI-SYSTEM.md`](design-demos/POTHI-SYSTEM.md) — tokens, page-by-page mapping, technical notes, risks
- [`design-demos/NIGHT-MODE.md`](design-demos/NIGHT-MODE.md) — the night-reading token table and control
- [`design-demos/direction-approved.md`](design-demos/direction-approved.md) — what was approved, in the client's words
- [`design-demos/dir-2.html`](design-demos/dir-2.html), [`pothi-name-page.html`](design-demos/pothi-name-page.html), [`pothi-range-page.html`](design-demos/pothi-range-page.html) — the approved prototypes

`PRODUCT.md`, `DESIGN.md` and `DESIGN.json` describe the previous "Midnight Shrine" direction and are kept for history only. Do not build against them.

Implementation:

| Concern | Where |
| --- | --- |
| Tokens, type, components, both themes | `public/pothi.css` (the only stylesheet) |
| Night-reading control | `public/pothi-theme.js` + the inline pre-paint script in each `<head>` |
| Running head, colophon, fore-edge | `src/components/` |
| Shared head, SEO, schema | `src/layouts/ReferenceLayout.astro` |
| Reader script (sets, search, selection) | `public/app.js` |

Core design rules:

- The Devanagari is the hero on every page; the IAST sits under it in cinnabar italic
- One accent (cinnabar) per screen, never as a gradient
- Night mode is the same paper after dark — a second token set, never an inversion
- Every page opens with the same running head and closes with the same colophon
- No cards, no pills, no emoji, no uppercase micro-labels, no glow

---

## Contributing

This is a public devotional website and public repository. Corrections and improvements are welcome.

Good contributions include:

- corrections to names, meanings, or elaborations
- accessibility improvements
- performance improvements
- SEO/static-page improvements
- test coverage that protects existing behavior
- documentation improvements

For content corrections, please include a brief explanation and source/context when possible. For larger changes, open an issue or discussion first so the devotional reading experience remains consistent.

Before submitting a pull request:

```bash
npm run validate
```

---

## Deployment

The site builds to static files with Astro:

```bash
npm run build
```

The generated `dist/` directory can be deployed to Cloudflare Pages or any static host. The live production site is:

[https://1000namesofmakali.com/](https://1000namesofmakali.com/)

---

## Dedication

This site is dedicated to GuruShreshta Maa Ādya Mahākālī and to my Guru Shri Praveen Radhakrishnan and Khyapa Parampara.

> Jai Ma Krishna  
> Jai Mā Ādya Mahākālī  
> Jai Kālabhairava

---

## License

This project is open source under the [MIT License](LICENSE).
