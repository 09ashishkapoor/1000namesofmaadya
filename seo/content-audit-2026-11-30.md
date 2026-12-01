# Content audit — brand query `adya kali sahasranamavali`

**Date:** 2026-11-30 · **Scope:** read-only, no edits · **Trigger:** live SERP check showed the site at ~#8 for this
query while `adya kali sahasranama` stays at #2.

**Question asked:** "we do explain the names — what is actually lacking?"

**Short answer:** nothing is lacking in the explanations. What is missing is that **no page on the site is built
around the word `sahasranamavali`** — and the two tasks that would have done it (A3, A4) were never applied. The
site loses this query on entry-point matching, not on depth.

---

## 1. What exists today (verified in source and live HTML)

| URL | Visible text | `sahasranamavali` | Notes |
|---|---|---|---|
| `/` (the URL that actually ranks) | 6,313 chars | **1×** (one sentence) + 2× in JSON-LD | cover page: H1 Devanagari/IAST, "also known as…" line, reader, 4 FAQs — **no name list in the body** |
| `/kali-sahasranama-lyrics/` | 4,806 chars | **0×** | good page about chant order; never uses the word |
| `/names/` (hub) | — | **0×** | links the 11 ranges |
| `/names/101-200/` (range sample) | 11,033 chars | 0× | **100 names, each with Devanagari + IAST + one-line meaning, static HTML**, each linking to its own name page |
| `/names/<slug>/` (1,039 pages) | — | 0× | one name per page: meaning, alternate spellings, occurrences |

Whole-site grep for `Adya Kali`: **6 occurrences, all on the home page** — 4 in structured data (`alternateName`),
2 in the "also known as" sentence. No title, no H1/H2, no URL, no FAQ answer anywhere uses the phrase.

## 2. What the page that outranks us actually is

`https://www.kaliputra.com/sahasranamavali` (owner's sister site, not a competitor per decision 2026-11-30):

- HTML 402 KB, but only **~2,965 characters of visible text** — a JavaScript pager showing **one name at a time**
  (`966 / 1008`), each with its own explanation.
- Title: `Adya Kali Sahasranamavali: 1008 Names of Maa Kali with Meaning`.
- Slug is the query.

So it does **not** beat us on content depth. Our range pages carry ~11k characters of names + meanings in static
HTML per 100 names; theirs carries one name in renderable text. It beats us on **exact-match entry point**: slug,
title, and a per-name page that is genuinely about the *avali* form.

## 3. Findings

**F1 — The query's head noun appears once on the entire site.** A searcher types `sahasranamavali`; our page says
it in a subordinate clause. Google has no title, heading or URL on our domain that matches the term, so it falls
back to the home page — a cover page, not an answer to "show me the sahasranamavali".

**F2 — A3 never shipped.** `growth-plan.md` Lane A3 required: one FAQ on `/kali-sahasranama-lyrics/` ("Is the Kali
Sahasranama the same as a Sahasranamavali?") plus one body mention. Source shows **0 occurrences** of the word on
that page — the task is absent, not partially done.

**F3 — A4 never shipped.** The home FAQ has 4 questions; the planned 5th ("What is Adya Kali Sahasranama?") is not
there. The closest is "What is Adya Mahakali 1000 Names?", which answers the *other* query.

**F4 — The explanations are not the problem, and more of them is not the fix.** 1,072 names × (Devanagari, IAST,
one-line meaning, long note, own URL) is already deeper and more crawlable than the page that outranks us. Adding
more prose would not change the entry point.

## 4. What would close the gap (proposal — nothing done)

**Status 2026-11-30:** items 1–3 **implemented** (see §6); item 4 respected — the home page was not touched.
**A4 (home 5th FAQ) closed the same day by owner decision** — stick with what exists.

Ordered by cost, all within existing URLs (no new pages, per §4 non-goals):

1. **Apply A3 as written.** FAQ + one body mention on `/kali-sahasranama-lyrics/`. Cheapest, already specified,
   already owned by Lane A. Gives an existing URL an H3 and an answer containing the exact phrase.
2. **One extra sentence on the `sahasranama`/`sahasranamavali` distinction**, in the same FAQ: *sahasranama* = the
   thousand-name hymn; *sahasranamavali* = the name-by-name recitation form of it. This is the actual information
   gap — the site never explains the difference, and it is the honest answer to the query.
3. **Optionally** surface the same phrase on `/names/` (the browse-all page) as one sentence or a small H2, since
   that is the page whose job is "show me all the names".
4. **Do not** retitle the home page: it currently serves `adya kali sahasranama` correctly and is the URL Google
   picked; changing it risks the working query for the failing one.

## 5. Honest limits

- Fixing the entry point does not guarantee displacing a sister site that Google currently prefers for this query,
  and per the 2026-11-30 owner decision that is not a goal anyway.
- Content work does not fix discovery. 902 URLs remain "Discovered – currently not indexed"; this audit changes
  which page *can* win, not how often Google fetches.
- The GSC position for this query (2.1) is unreliable at 14 impressions/28d; re-measure before and after any change
  with a fixed pair of queries and both viewports.

---

## 6. Implemented 2026-11-30

Approved by the owner and applied. No new URLs, no title changes, no home-page edits.

| File | Change |
|---|---|
| `src/pages/kali-sahasranama-lyrics/index.astro` | FAQ **"Is the Kali Sahasranama the same as a Sahasranamavali?"** (visible + `FAQPage`, now 5 questions, with the sahasranama-vs-avali distinction in the answer); one body sentence in "How the Kali Sahasranama is structured" naming the **Adya Kali Sahasranamavali** and stating the ranges follow avali order |
| `src/pages/names/index.astro` | one intro sentence: read straight through, the ranges are the **Adya Kali Sahasranamavali** — same 1,072-name hymn in name-by-name recitation order |

Verification: `npm run build` → 1,063 pages · `npm test` → all unit suites pass · `npm run check:syntax` → clean ·
`npx playwright test smoke.spec.js` → **45/45 pass** (includes `/names/` and `/kali-sahasranama-lyrics/` layout,
320–1440 px, no horizontal scroll). Built HTML: `sahasranamavali` ×6 on the lyrics page, ×1 on the hub; lyrics title
52 chars, description 152 chars (unchanged); sitemap `lastmod` still max 2026-11-21, so the DoD guardrail holds.

**Not deployed at the time of writing** — `main` auto-deploys on push, and this has not been committed. Re-measure
after deploy: the same two queries on desktop and mobile, expecting the lyrics page (not the home page) to become
the candidate URL for `adya kali sahasranamavali`.
