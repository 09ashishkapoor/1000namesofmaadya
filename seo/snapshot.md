# SEO snapshot — 2026-11-21

Minimal audit note for Lane C (C0). The full Search Console baseline — clicks, impressions, queries,
pages, indexation and links — lives in [`growth-plan.md`](growth-plan.md) §2 and is owned by D1; do not
duplicate or invent numbers here.

## Crawl waste — 90 days to 2026-11-21

GSC crawl stats show **747 requests**, split **81% refresh / 19% discovery**; by file type HTML 53%,
JS 16%, JSON 13%, CSS 10%; by host apex 585 vs www 162 (**22% of the budget**). The www row does not
behave the way `public/_redirects` implies: live probes on 2026-11-21 (`curl -I --max-redirs 0`,
`cf-cache-status: DYNAMIC`) show `https://www.1000namesofmakali.com/`, `/names/`, `/names/kali/` and
`/llms.txt` all returning **200**; only `http://www…` → 301 → `https://www…` (scheme hop) redirects, and
GSC lists `https://www.1000namesofmakali.com/` under "Alternate page with proper canonical tag", not
"Page with redirect". So the host 301 in the repo file is **not honoured on the www custom domain**: www
is a **200 duplicate that depends on the cross-domain canonical**, and the GSC 162 most likely counts the
`http`→`https` scheme 301s before Google's final fetch lands on that 200. The JS+JSON share traces to the
home page (`src/pages/index.astro`), which preloads `/data_manifest.json`, loads `/app.js` and
`/pothi-theme.js`, and registers `/sw.js`; `app.js` then fetches `/name-spine.json` and
`/data_chunk_1..6.json` (~2.0 MB across six chunks, plus a 78 KB spine) once it runs. `sw.js` precaches
the shell plus `data_chunk_1.json` for real visitors, but Googlebot does not run service workers, so the
service worker is unlikely to be the crawl driver — the home page's own subresource requests are. With
81% refresh, the same home-page JS/JSON is simply re-fetched each time Google revisits.

## Fix status — 2026-11-21

Both host redirects are now live at the Cloudflare zone, not in the repo:

- **www → apex (C0 fix).** Zone `1000namesofmakali.com` → Redirect Rules → "www.1000namesofmakali.com to
  apex (301)", wildcard `https://www.*` → `https://${1}`, 301, preserve query string. Spot checks:
  `https://www…/`, `/names/?x=1` and `/names/kali/` all 301 to the apex equivalents; apex 200. The wizard
  warned www might not be proxied; "Ignore and deploy rule anyway" was used and the redirect is verified
  live.
- **`1008namesofmakali.com` whole-domain 301 (C5).** Zone `1008namesofmakali.com` → Redirect Rules →
  "1008namesofmakali.com to 1000namesofmakali.com (301)", expression
  `http.host eq "1008namesofmakali.com"`, dynamic target
  `concat("https://1000namesofmakali.com", http.request.uri.path)`, 301, preserve query string. Spot
  checks: `/`, `/names/kali/?probe=c5`, `/pdf/` and `/does-not-exist/` all 301 to the same path on the
  apex; apex `/names/kali/` still 200.

## Recommendation

Both host redirects are now deployed at the Cloudflare zone, not in the repo — see the fix status above.
The remaining work is verification: re-probe `https://www.1000namesofmakali.com/names/` for a 301 to the
apex, watch GSC move the www URL out of "Alternate page with proper canonical tag", and check that the
`1008namesofmakali.com` URLs drop out after Google's next crawl. Keep `public/_redirects` for the path
redirects that do work (e.g. `/pdf/` → `/kali-sahasranama-pdf/`); a repo file cannot enforce the host
rule on the www custom domain. `1008namesofmakali.com` is on auto-renew (confirmed 2026-11-23; expires
2027-03-27) — keep it registered and redirecting. For JS+JSON, leave
offline behaviour alone — no change to `sw.js`, its `CORE_ASSETS`, or the `/sw.js` registration, and no
new dependencies. A future optional win is to serve the home page's already server-rendered first set of
names without the `app.js` JSON fetches (drop the `data_manifest.json` preload or defer the fetch until
interaction); not worth risking the offline path now.

**Changes made for this audit:** none to `sw.js`, the service-worker registration, or the home-page
reader. This lane's repo edits are the C1 hub deep links and the C3 README link; the C0/C5 redirects are
Cloudflare zone rules, not repo changes.

---

## Weekly review log

Manual, from Google Search Console (`sc-domain:1000namesofmakali.com`, account `adyakaligeneral@gmail.com` /
"Maa Kaali"). No automation. The baseline row is §2 of [`growth-plan.md`](growth-plan.md); add one row per weekly
review. **Next review: 2026-12-07.**

| Date | Indexed | Not indexed | Discovered-not-indexed | Crawled-not-indexed | Redirect | Alt-canonical | Clicks 28d | Impr. 28d | CTR 28d | Pos 28d | Clicks 90d | Impr. 90d | CTR 90d | Pos 90d | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-11-21 | 124 | 944 | 933 | 7 | 2 | 2 | 138 | 2.31K | 6.0% | 10.2 | 275 | 3.63K | 7.6% | 9.6 | baseline |
| 2026-11-30 | 156 | 913 | 902 | 6 | 4 | 1 | 131 | 3.08K | 4.3% | 11.4 | 281 | 4.5K | 6.2% | 10.4 | Indexation finally moving (+32 in 9 days) and the two 301s are consolidating www/1008 into apex, but 28d clicks are flat and the brand query slipped out of the ≤3 guard — no code change, re-measure next week. |

### 2026-11-30 — detail

GSC Pages report, last update **11/26/26**: `Not indexed 913 (4 reasons)` = Page with redirect 4 · Alternate page
with proper canonical tag 1 · Discovered – currently not indexed 902 · Crawled – currently not indexed 6.

**Brand queries** (must stay ≤3)

| Query | 90d clicks / impr / CTR / pos | 28d clicks / impr / CTR / pos |
|---|---|---|
| adya kali sahasranama | 44 / 156 / 28.2% / **3.6** | 15 / 66 / 22.7% / **4.7** |
| adya kali sahasranamavali | 27 / 51 / 52.9% / **1.5** | 5 / 14 / 35.7% / **2.1** |

`adya kali sahasranama` is **outside** the ≤3 guard on both windows (was 2.5 at baseline; CTR 35.1% → 28.2%).
`adya kali sahasranamavali` is inside on GSC's numbers. Not a code change — re-check next week before concluding
anything.

**Brand SERP check — 2026-11-30 (live, Google, `pws=0`, `gl=in`, footer: "Results are not personalised · India")**

Checked both queries on desktop (1440) and mobile (390, iPhone 14 emulation; mobile is 83% of traffic).

| Query | Position (desktop) | Position (mobile) | What is above us |
|---|---|---|---|
| adya kali sahasranama | **#2 organic** — first item in "Web results", after a `kaliputra.com` site-links block and the AI Overview | **#2** — right after the `kaliputra.com` block, *above* the AI Overview | `kaliputra.com` (owner's sister site) + AI Overview |
| adya kali sahasranamavali | **~#8** — second-to-last result on page 1, just before Reddit | **~#8** — same relative position | `kaliputra.com` ×2, Instagram, Facebook, YouTube, `rudranaad.com`, `adyakali.com` |

Read:
- **`adya kali sahasranama` ranking is intact.** We are still #2 behind `kaliputra.com`, exactly as at baseline. The
  GSC 3.6/4.7 is **layout, not rank loss**: the AI Overview and the sister site's site-links block sit above the web
  results on desktop. Google's own SERP widget confirms 3.6 (+1.3) and 43 clicks / 155 impressions / +52% for the
  query over 90 days.
- **`adya kali sahasranamavali` is the one that actually moved.** Live position is ~8 on both viewports, against
  GSC's 2.1 and the baseline's 1.1–1.3. New entrants (Instagram, Facebook, YouTube, `rudranaad.com`) plus a second
  `kaliputra.com` URL now fill the page above us. GSC's 2.1 rests on only 14 impressions in 28 days, so treat the
  guard for this query as **not being met in practice** until a second sample confirms it.
- Three of the top slots across both queries belong to the owner's own publisher ("KaliPutra Mission"):
  `kaliputra.com` (×2 on the avali query) and `adyakali.com`. **Owner decision 2026-11-30: not competition** — the
  sister sites are left to do their own thing, no consolidation and no cross-property link requests. This site
  stands on its content depth alone. Recorded in `growth-plan.md` §9; context only, not an action item.

**Top 5 queries, 28 days (by clicks)**

| Query | Clicks | Impr. | CTR | Pos |
|---|---|---|---|---|
| adya kali sahasranama | 15 | 66 | 22.7% | 4.7 |
| kali sahasranama benefits | 6 | 96 | 6.3% | 6.1 |
| adya kali sahasranamavali | 5 | 14 | 35.7% | 2.1 |
| 1000 names of maa kali | 4 | 14 | 28.6% | 7.9 |
| maa kali 1008 names pdf | 3 | 48 | 6.3% | 7.4 |

**New low-CTR cluster (28d)** — name-page / dictionary-style queries now pulling real impressions with zero
clicks: `sarvajna` 29 impr / 0 clicks / pos 10.2 · `bhadrakali` 25 / 0 / 49.0 · `kunti in english` 23 / 0 / 11.9 ·
`vishista meaning` 19 / 0 / 10.6 · `kunti meaning` 19 / 0 / 10.8 · `gauri spelling` 18 / 0 / 11.2. None were in
the baseline top list. This is the long tail of the name pages starting to surface — exposure is being bought
mostly at positions 10+, which is what drags the site-wide CTR and average position down.

**Redirect / duplicate consolidation**

- `Page with redirect` = **4**: `http://1000namesofmakali.com/` (crawled Nov 27),
  `http://www.1000namesofmakali.com/` (Nov 25), `https://www.1000namesofmakali.com/` (Nov 25),
  `https://1000namesofmakali.com/pdf/` (Nov 24). The `https://www…/` URL has **moved out of alt-canonical into
  redirect** — the C0 www 301 is now the reason Google records it, which is the intended end state.
- `Alternate page with proper canonical tag` = **1**, down from 2: only
  `https://www.1000namesofmakali.com/pdf/` remains, and its **last crawl is May 4, 2026** — stale, untouched since
  before the 301s. Expected to drop on its next fetch; nothing to fix.
- Live probes today (curl, no redirect follow): `https://www.1000namesofmakali.com/`, `/names/`, `/pdf/` all
  **301 → apex**; `https://1008namesofmakali.com/` and `/names/kali/` all **301 → apex**; apex `/pdf/` → 301
  `/kali-sahasranama-pdf/`. Both host 301s are live and behaving.
- No `1008namesofmakali.com` URL appears in this property's index buckets — it is a separate property, so it
  cannot show up here; the 301 is what removes it from Google's index.

**Home page — recrawl confirmed**

URL Inspection for `https://1000namesofmakali.com/`: **URL is on Google**, Page is indexed, Crawl allowed Yes,
Page fetch Successful, Googlebot smartphone, user-declared canonical `https://1000namesofmakali.com/`,
**Last crawl Nov 27, 2026, 4:15:38 PM**. Live HTML today: title `1000 Names of Maa Kali with Meanings | Kali
Sahasranama`, H1 `आद्या महाकाली सहस्रनाम Maa Ādya Mahākālī Sahasranāma`, body contains "Adya Kali" **6×**. So the
A1/A2 brand changes have been crawled and are what Google now holds — the pre-change title is no longer served.

**Crawl stats — 2026-11-28 (90 days)**

| Metric | 2026-11-21 | 2026-11-30 |
|---|---|---|
| Crawl requests | 747 | **860** |
| Download size | — | 18M |
| Avg response time | 146 ms | 154 ms |
| Hosts | apex 585 · www 162 (22%) | apex 715 · www **145 (17%)** |
| By response | 200: 94% · 301: 6% | 200: 94% · 301: 6% · **404: <1%** |
| By purpose | Refresh 81% · Discovery 19% | Refresh 81% · Discovery 19% |
| By file type | HTML 53 · JS 16 · JSON 13 · CSS 10 · other 6 | HTML **61** · JS **12** · JSON **9** · CSS **8** · other 6 |

No regression worth acting on: requests up 15%, www share down 22% → 17%, JS+JSON down 29% → 21%. Two things to
watch, neither actionable now: **404 <1% is new** (a handful of requests; the sitemap and every known URL are 200)
and response time drifted 146 → 154 ms. Sitemap still `Success`, last read **Nov 27**, **1,062** discovered pages
(was 1,061).

**`Crawled – currently not indexed` (6)** — `/names/ijya-pujya/` (Nov 28 — newest, and a real page to watch),
`/sitemap.xml` (Nov 23), `/sw.js?v=` (Nov 14), `/names/901-1000/` (Nov 3), `/names/601-700/` (Jul 13),
`/names/401-500/` (Jun 16). No baseline URL list was recorded, so these are reported as-is; the count fell 7 → 6.
The three range pages are over four months stale — fetched but not selected, which is a duplication/content
signal, not a fetch problem.

**Content change (after these numbers were pulled):** A3 shipped 2026-11-30 on
`/kali-sahasranama-lyrics/` (+ one sentence on `/names/`) — FAQ "Is the Kali Sahasranama the same as a
Sahasranamavali?" and a body naming of the avali. See [`content-audit-2026-11-30.md`](content-audit-2026-11-30.md).
Not deployed when this snapshot was taken, so none of the figures above reflect it.

### Definition of Done — progress

| Target | Baseline | 2026-11-30 | Status |
|---|---|---|---|
| Indexed 124 → 300+ | 124 | **156** (+32) | ~52 % of the lift in 9 days; needs +144 more |
| 90-day clicks 275 → 500+ | 275 | **281** (+6) | far behind — +219 needed |
| Brand ≤3 | 2.5 / 1.2 | **3.6 / 1.5** (90d), 4.7 / 2.1 (28d) | **breach** on `adya kali sahasranama`; live SERP also puts `adya kali sahasranamavali` at ~#8, so treat both guards as failing until re-measured |

Indexation is the one lane clearly working: +32 pages in 9 days against ~1 page/day for the prior 90, with the
home recrawl and the www/1008 consolidation both confirmed. Clicks have not followed yet. On brand: the
`sahasranama` query is still #2 in live SERPs, so its GSC slide is AI-Overview layout, not lost rank; the
`sahasranamavali` query is the one that needs a second sample before it is called a trend.
