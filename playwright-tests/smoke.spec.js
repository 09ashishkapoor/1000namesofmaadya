const { test, expect } = require("@playwright/test");
const { gotoHome, openReader } = require("./helpers/site");

const FIRST_NAME = "श्मशान कालिका";
const SECOND_NAME = "काली";

test("the cover opens the reader", async ({ page }) => {
	await openReader(page);
	await expect(page.locator("#read")).toBeInViewport();
	await expect(page.locator("#toc li")).toHaveCount(11);
});

test("the first set of eleven is readable without a tap", async ({ page }) => {
	await gotoHome(page);

	// Every one of the eleven rows carries Devanagari and IAST in the HTML.
	await expect(page.locator("#toc li")).toHaveCount(11);
	await expect(page.locator('#toc li .w[lang="sa"]').first()).toHaveText(FIRST_NAME);
	await expect(page.locator("#toc li .i").first()).toHaveText("Śmaśāna Kālikā");

	// The open name shows Devanagari, IAST and the one-line meaning.
	await expect(page.locator("#page .page-name")).toHaveText(FIRST_NAME);
	await expect(page.locator("#page .page-iast")).toHaveText("Śmaśāna Kālikā");
	await expect(page.locator("#page .page-one")).toContainText("Cremation Ground");
	await expect(page.locator("#page .page-elab")).not.toBeEmpty();
});

test.describe("without JavaScript", () => {
	test.use({ javaScriptEnabled: false });

	test("the first set stays on the page", async ({ page }) => {
		await page.goto("/", { waitUntil: "load" });
		await expect(page.locator("#toc li")).toHaveCount(11);
		await expect(page.locator("#page .page-name")).toHaveText(FIRST_NAME);
		await expect(page.locator("#page .page-elab")).not.toBeEmpty();
	});
});

test("choosing a name opens it on the right leaf", async ({ page }) => {
	await openReader(page);
	const second = page.locator("#toc li button").nth(1);
	await second.click();

	await expect(page.locator("#page .page-name")).toHaveText(SECOND_NAME);
	await expect(page.locator("#page .page-iast")).toHaveText("Kālī");
	await expect(page.locator("#foot-page")).toHaveText("2");
	await expect(second).toHaveAttribute("aria-current", "true");
	await expect(page.locator('#toc li button[aria-current="true"]')).toHaveCount(1);
});

test("search spans the whole book, is accent-insensitive, and clears back", async ({ page }) => {
	await openReader(page);

	const search = page.locator("#q");
	await search.fill("kali");
	await expect(page.locator("#find-count")).toHaveText(/^\d+ of 1,072$/);

	const results = page.locator("#toc li");
	// The whole book holds eight matches, including names far past the open set.
	await expect(results).toHaveCount(8);
	await expect(page.locator('#toc li[data-number="776"]')).toHaveCount(1);

	// "kali" must reach the Devanagari / IAST row for Kālī (position 2).
	await expect(page.locator('#toc li[data-number="2"] .i')).toHaveText("Kālī");

	await search.fill("");
	await expect(results).toHaveCount(11);
	await expect(page.locator("#find-count")).toHaveText("11 names");
});

test("search finds a name beyond the first set and opens it", async ({ page }) => {
	await openReader(page);

	const search = page.locator("#q");
	await search.fill("Varṇa Japa Mālā Vidhāyinī");
	await expect(page.locator("#find-count")).toHaveText("1 of 1,072");

	const result = page.locator("#toc li").first();
	await expect(result).toContainText("1072");
	await result.locator("button").click();

	await expect(page.locator("#head-set")).toHaveText("98");
	await expect(page.locator("#head-range")).toHaveText("1068–1072");
	await expect(page.locator("#page .page-name")).toHaveText("वर्ण जप माला विधायिनी");
	await expect(page.locator("#toc li")).toHaveCount(5); // names 1068–1072
	await expect(search).toHaveValue("");
});

test("search shows a recoverable empty state", async ({ page }) => {
	await openReader(page);
	await page.locator("#q").fill("zzznomatch");
	await expect(page.locator("#reader-status")).toContainText("No name matches that search");
	await expect(page.locator("#toc li")).toHaveCount(0);
	await page.locator("#q").fill("");
	await expect(page.locator("#toc li")).toHaveCount(11);
	await expect(page.locator("#reader-status")).toBeEmpty();
});

test("next set loads the next eleven names", async ({ page }) => {
	await openReader(page);

	await expect(page.locator("#prev")).toBeDisabled();
	await page.locator("#next").click();

	await expect(page.locator("#head-set")).toHaveText("02");
	await expect(page.locator("#head-range")).toHaveText("12–22");
	await expect(page.locator("#toc li")).toHaveCount(11);
	await expect(page.locator('#toc li .w[lang="sa"]').first()).not.toBeEmpty();
	await expect(page.locator("#prev")).toBeEnabled();

	await page.locator("#prev").click();
	await expect(page.locator("#head-set")).toHaveText("01");
	await expect(page.locator('#toc li .w[lang="sa"]').first()).toHaveText(FIRST_NAME);
});

test("a failed set load explains itself and can be retried", async ({ page }) => {
	await openReader(page);

	let failures = 0;
	await page.route("**/name-spine.json**", async (route) => {
		if (failures < 1) {
			failures += 1;
			await route.abort();
			return;
		}
		await route.continue();
	});

	await page.locator("#next").click();
	await expect(page.locator("#reader-status")).toContainText("could not be loaded");
	await expect(page.locator("#head-set")).toHaveText("01");

	await page.locator("#next").click();
	await expect(page.locator("#head-set")).toHaveText("02");
	await expect(page.locator("#reader-status")).toBeEmpty();
});

test("the night-reading control toggles and persists across pages", async ({ page }) => {
	await gotoHome(page);

	const toggle = page.locator("[data-theme-toggle]");
	await expect(toggle).toHaveAttribute("aria-pressed", "false");
	await expect(toggle.locator(".moon")).toBeVisible();
	await expect(toggle.locator(".sun")).toBeHidden();
	await toggle.click();
	await expect(toggle.locator(".sun")).toBeVisible();
	await expect(toggle.locator(".moon")).toBeHidden();
	await expect(page.locator("html")).toHaveAttribute("data-theme", "night");
	await expect(toggle).toHaveAttribute("aria-pressed", "true");
	await expect(toggle).toHaveAttribute("aria-label", "Switch to day reading");

	await page.goto("/names/kali/", { waitUntil: "load" });
	await expect(page.locator("html")).toHaveAttribute("data-theme", "night");
	await expect(page.locator("[data-theme-toggle]")).toHaveAttribute("aria-pressed", "true");
});

test("fonts come from this site and really load", async ({ page }) => {
	const external = [];
	page.on("request", (request) => {
		if (/fonts\.(googleapis|gstatic)\.com/.test(request.url())) external.push(request.url());
	});
	await gotoHome(page);
	expect(external).toEqual([]);
	const loaded = await page.evaluate(() =>
		[...document.fonts].filter((face) => face.status === "loaded").map((face) => `${face.family.replace(/"/g, "")} ${face.style}`),
	);
	expect(loaded).toEqual(expect.arrayContaining(["Crimson Pro normal", "Crimson Pro italic", "Tiro Devanagari Sanskrit normal"]));
});

test("the reader sets note headings apart, on the first set and after turning the page", async ({ page }) => {
	await openReader(page);
	const note = page.locator("#page .page-elab");
	await expect(note.locator("h3").first()).toHaveText("The Shmashāna as a Symbol");
	await expect(note.locator("p").last()).toHaveText(/[.!?]["”’')]*$/);
	await page.locator("#next").click();
	await expect(page.locator("#set-no")).toHaveText("02");
	await expect(note.locator("p").first()).not.toBeEmpty();
	await expect(note.locator("p").last()).toHaveText(/[.!?]["”’')]*$/);
});

test("phones see the open-the-book link and the PDF link without scrolling", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 664 });
	await gotoHome(page);
	await expect(page.locator(".cover-copy a.open")).toBeInViewport({ ratio: 1 });
	await expect(page.locator(".bar nav").getByRole("link", { name: "PDF" })).toBeInViewport({ ratio: 1 });
});

test("the alias line keeps the space before an inline tag", async ({ page }) => {
	await gotoHome(page);
	await expect(page.locator(".cover-copy")).toContainText("the Adya Kali Sahasranamavali,");
});

test("the running head marks the current section", async ({ page }) => {
	await page.goto("/names/kali/", { waitUntil: "load" });
	const current = page.locator(".bar nav a[aria-current]");
	await expect(current).toHaveText("Names");
	await expect(current).not.toHaveCSS("border-bottom-color", "rgba(0, 0, 0, 0)");
});

for (const path of ["/names/", "/108-names-of-kali/", "/about/"]) {
	for (const width of [390, 760, 1280]) {
		test(`the devotional image is never cropped on ${path} at ${width}px`, async ({ page }) => {
			await page.setViewportSize({ width, height: 900 });
			await page.goto(path, { waitUntil: "load" });
			const image = page.locator(".page-figure img");
			await image.scrollIntoViewIfNeeded();
			const ratio = await image.evaluate((img) => img.clientWidth / img.clientHeight);
			expect(ratio).toBeCloseTo(1920 / 1080, 1);
		});
	}
}

test("the name number sits inside its panel, clear of the heading", async ({ page }) => {
	for (const width of [800, 1280]) {
		await page.setViewportSize({ width, height: 900 });
		await page.goto("/names/sadhaka-prachurananda-sampatti-sukha-dayini/", { waitUntil: "load" });
		await page.evaluate(() => document.fonts.ready);
		const gaps = await page.evaluate(() => {
			const folio = document.querySelector(".sheet .folio").getBoundingClientRect();
			const panel = document.querySelector(".sheet .panel").getBoundingClientRect();
			const range = document.createRange();
			range.selectNodeContents(document.querySelector("#means"));
			return {
				top: folio.top - panel.top,
				right: panel.right - folio.right,
				heading: folio.left - range.getBoundingClientRect().right,
			};
		});
		expect(gaps.top).toBeGreaterThan(10);
		expect(gaps.right).toBeGreaterThan(10);
		expect(gaps.heading).toBeGreaterThan(0);
	}
});

test("the reader table of contents and pager are keyboard reachable", async ({ page }) => {
	await openReader(page);
	const first = page.locator("#toc li button").first();
	await first.focus();
	await page.keyboard.press("Enter");
	await expect(first).toHaveAttribute("aria-current", "true");
});

test.describe("phone reader", () => {
	test.use({ viewport: { width: 390, height: 844 } });
	test("the two-column index carries the same eleven names", async ({ page }) => {
		await openReader(page);
		await expect(page.locator("#m-list li")).toHaveCount(11);
		await expect(page.locator("#m-list li .w").first()).toHaveText(FIRST_NAME);

		await page.locator("#m-list li button").nth(1).click();
		await expect(page.locator("#page .page-name")).toHaveText(SECOND_NAME);
	});

	test("the phone search spans the whole book", async ({ page }) => {
		await openReader(page);
		await page.locator("#mq").fill("Varṇa Japa Mālā Vidhāyinī");
		await expect(page.locator("#m-count")).toHaveText("1 of 1,072");
		await expect(page.locator("#m-list li")).toHaveCount(1);
		await expect(page.locator("#m-list li")).toContainText("1072");
	});
});

test.describe("no horizontal scroll", () => {
	for (const width of [320, 375, 1440]) {
		for (const path of ["/", "/names/kali/", "/names/1-100/", "/names/", "/themes/", "/themes/beauty-and-adornment/", "/108-names-of-kali/", "/about/", "/colophon/"]) {
			test(`${path} at ${width}px`, async ({ page }) => {
				await page.setViewportSize({ width, height: 900 });
				await page.goto(path, { waitUntil: "load" });
				const overflow = await page.evaluate(
					() => document.documentElement.scrollWidth - document.documentElement.clientWidth,
				);
				expect(overflow, `${path} overflows by ${overflow}px at ${width}px`).toBeLessThanOrEqual(1);
			});
		}
	}
});

test.describe("the running head holds together", () => {
	// The head used to overflow between 760px and ~890px (the night control was
	// pushed off-screen and the page scrolled sideways), and below 760px the
	// absolutely positioned night control sat on top of the last nav links.
	// Landscape phones (844px) and small tablets (768px) hit the first case.
	for (const width of [320, 360, 390, 412, 520, 521, 768, 844, 1040, 1041, 1081, 1220, 1221, 1280]) {
		test(`no overlap or sideways scroll at ${width}px`, async ({ page }) => {
			await page.setViewportSize({ width, height: 900 });
			await page.goto("/", { waitUntil: "load" });
			// Measure with the webfont settled: before the swap the fallback serif
			// is wide enough to wrap the nav on a 320px screen for a frame.
			await page.evaluate(() => document.fonts.ready);

			const layout = await page.evaluate(() => {
				const rect = (element) => element.getBoundingClientRect();
				const overlap = (a, b) =>
					Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) *
					Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
				const theme = rect(document.querySelector(".tools"));
				const brand = rect(document.querySelector(".brand"));
				const links = [...document.querySelectorAll(".bar nav a")].filter(
					(link) => getComputedStyle(link).display !== "none",
				);
				return {
					overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
					themeOutside: theme.right > window.innerWidth + 1 || theme.left < -1,
					overlaps: links.filter((link) => overlap(rect(link), theme) > 0 || overlap(rect(link), brand) > 0).length,
					brandHeight: brand.height,
					rows: new Set(links.map((link) => Math.round(rect(link).top))).size,
				};
			});

			expect(layout.overflow, "the page scrolls sideways").toBeLessThanOrEqual(1);
			expect(layout.themeOutside, "the reading controls are off-screen").toBe(false);
			expect(layout.overlaps, "nav links sit under the title or the reading controls").toBe(0);
			expect(layout.brandHeight, "the title wraps").toBeLessThan(30);
			expect(layout.rows, "the nav wraps onto more than one row").toBe(1);
		});
	}
});

test("favicons are real images, not an HTML fallback", async ({ page, request }) => {
	await page.goto("/", { waitUntil: "load" });

	// Chromium, Safari and the Google favicon crawler reject WebP icons, so the
	// head must point at ICO/PNG and those files must exist (a missing asset
	// used to come back as the homepage HTML, which reads as a broken icon).
	await expect(page.locator('link[rel="icon"][href="/favicon-48.png"]')).toHaveCount(1);
	await expect(page.locator('link[rel="icon"][href="/favicon.ico"]')).toHaveCount(1);
	await expect(page.locator('link[rel="apple-touch-icon"][href="/apple-touch-icon.png"]')).toHaveCount(1);
	await expect(page.locator('link[rel="manifest"][href="/site.webmanifest"]')).toHaveCount(1);
	await expect(page.locator('link[rel="icon"][type="image/webp"]')).toHaveCount(0);

	for (const asset of ["/favicon.ico", "/favicon-48.png", "/apple-touch-icon.png", "/site.webmanifest"]) {
		const response = await request.get(asset);
		expect(response.status(), asset).toBe(200);
		expect(String(response.headers()["content-type"]), asset).not.toContain("text/html");
	}
});

test("an unknown URL answers with the real 404 page", async ({ page, request }) => {
	// A 200 homepage for a missing path is a soft 404: crawlers cannot tell a
	// miss from a hit, and missing assets looked like valid pages.
	const response = await request.get("/this-page-does-not-exist/");
	expect(response.status()).toBe(404);

	await page.goto("/this-page-does-not-exist/");
	await expect(page.locator("h1")).toHaveText("This page is not in the pothi");
	await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex,follow");
	await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
});

test("the cover offers no place to continue from on a first visit", async ({ page }) => {
	await gotoHome(page);
	await expect(page.locator("#resume")).toBeHidden();
});

test("the reader's place survives a reload, and looking a name up does not move it", async ({ page }) => {
	await openReader(page);
	await page.locator("#next").click();
	await expect(page.locator("#head-range")).toHaveText("12–22");
	await page.locator('#toc li[data-number="15"] button').click();
	await expect(page.locator("#page .folio")).toHaveText("15");

	// A lookup, then opening what it found, is not reading.
	await page.locator("#q").fill("776");
	await page.locator('#toc li[data-number="776"] button').click();
	await expect(page.locator("#page .folio")).toHaveText("776");

	await gotoHome(page);
	await expect(page.locator("#page .folio")).toHaveText("01");
	await expect(page.locator("#resume")).toHaveText("Continue from name 15");
	await page.locator("#resume").click();
	await expect(page.locator("#page .folio")).toHaveText("15");
	await expect(page.locator("#head-range")).toHaveText("12–22");
	await expect(page.locator("#read")).toBeInViewport();
});

test("the reader turns name by name, across sets, and keeps the place", async ({ page }) => {
	await openReader(page);
	const folio = page.locator("#page .folio");
	await expect(page.locator("#prev-name")).toBeDisabled();
	await page.locator('#toc li[data-number="11"] button').click();
	await page.locator("#next-name").click();
	await expect(folio).toHaveText("12");
	await expect(page.locator("#head-range")).toHaveText("12–22");
	await expect(page.locator("#next-name")).toBeFocused();
	await page.locator("#prev-name").click();
	await expect(folio).toHaveText("11");
	await expect(page.locator("#head-range")).toHaveText("1–11");

	await gotoHome(page);
	await expect(page.locator("#resume")).toHaveText("Continue from name 11");
});

test("the next name leaves search and reads on from the open name", async ({ page }) => {
	await openReader(page);
	await page.locator("#q").fill("776");
	await page.locator('#toc li[data-number="776"] button').click();
	await page.locator("#next-name").click();
	await expect(page.locator("#page .folio")).toHaveText("777");
	await expect(page.locator("#q")).toHaveValue("");
	await expect(page.locator('#toc li[data-number="777"] button')).toHaveAttribute("aria-current", "true");
});

test("next presses made while a set loads are kept", async ({ page }) => {
	await page.route("**/data_chunk_1.json*", async (route) => {
		await new Promise((resolve) => setTimeout(resolve, 600));
		await route.continue();
	});
	await openReader(page);
	await page.locator('#toc li[data-number="11"] button, #toc li:nth-child(11) button').first().click();
	for (let i = 0; i < 3; i += 1) await page.locator("#next-name").click();
	await expect(page.locator("#page .folio")).toHaveText("14");
});

test("the last name has no next name, and a failed load keeps the open one", async ({ page }) => {
	await openReader(page);
	await page.locator("#q").fill("1072");
	await page.locator('#toc li[data-number="1072"] button').click();
	await expect(page.locator("#page .folio")).toHaveText("1072");
	await expect(page.locator("#next-name")).toBeDisabled();

	await page.goto("/");
	await page.locator('#toc li[data-number="11"] button').click();
	await page.route("**/data_chunk_*.json*", (route) => route.abort());
	await page.locator("#next-name").click();
	await expect(page.locator("#reader-status")).toHaveClass(/is-error/);
	await expect(page.locator("#page .folio")).toHaveText("11");
});

test("a phone turning the name starts it from the top", async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 740 });
	await gotoHome(page);
	await page.locator("#next-name").click();
	await expect(page.locator("#page .folio")).toHaveText("02");
	await expect(page.locator("#page .page-name")).toBeInViewport();
});

test("the turn buttons keep to one line on a small phone", async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 640 });
	await gotoHome(page);
	for (const id of ["#prev-name", "#next-name", "#prev", "#next"]) {
		expect((await page.locator(id).boundingBox()).height, id).toBeLessThan(48);
	}
	expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test("pages ask nothing of other sites", async ({ page }) => {
	const outside = [];
	page.on("request", (request) => {
		const url = new URL(request.url());
		if (url.protocol.startsWith("http") && url.host !== new URL(page.url()).host && page.url() !== "about:blank") outside.push(url.href);
	});
	for (const path of ["/", "/names/shmashana-kalika/"]) await page.goto(path, { waitUntil: "networkidle" });
	expect(outside).toEqual([]);
});

test("a damaged saved place is ignored", async ({ page }) => {
	await page.addInitScript(() => localStorage.setItem("pothi-place", "99999"));
	await gotoHome(page);
	await expect(page.locator("#resume")).toBeHidden();
});

test("the reader works when the browser blocks storage", async ({ page }) => {
	await page.addInitScript(() => {
		Object.defineProperty(window, "localStorage", {
			get() {
				throw new DOMException("blocked", "SecurityError");
			},
		});
	});
	await openReader(page);
	await page.locator("#next").click();
	await expect(page.locator("#head-range")).toHaveText("12–22");
	await expect(page.locator("#resume")).toBeHidden();
});

for (const width of [1280, 320]) {
	test(`any page can search the whole book at ${width}px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 740 });
		await page.goto("/names/kali/");
		await page.locator(".hunt summary").click();
		const box = page.locator(".hunt input");
		await expect(box).toBeFocused();
		const scroll = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
		expect(scroll).toBeLessThanOrEqual(0);

		await page.keyboard.press("Escape");
		await expect(box).toBeHidden();
		await expect(page.locator(".hunt summary")).toBeFocused();

		await page.keyboard.press("Enter");
		await box.fill("lotus");
		await page.keyboard.press("Enter");
		await page.waitForURL("**/?q=lotus#read");
		await expect(page.locator("#reader-status")).toContainText("across all 1,072 names");

		// Choosing a result from another set shows that name, on a phone too.
		const list = page.locator(width > 1080 ? "#toc" : "#m-list");
		const result = list.locator("li").last();
		const number = await result.getAttribute("data-number");
		await result.locator("button").click();
		await expect(page.locator("#page .folio")).toHaveText(number);
		await expect(page.locator("#page .page-name")).toBeInViewport();
	});
}

test("a name page links to names close in meaning", async ({ page }) => {
	await page.goto("/names/shmashana-kalika/");
	const related = page.locator('section[aria-labelledby="related"] a');
	await expect(related).toHaveCount(6);
	await related.filter({ hasText: "Śmaśānavāsinī" }).click();
	await expect(page).toHaveURL(/\/names\/shmashanavasini\/$/);
});

test("a name with no close match shows no related section", async ({ page }) => {
	await page.goto("/names/digambara/");
	await expect(page.locator("#means")).toBeVisible();
	await expect(page.locator("#related")).toHaveCount(0);
});

test("the name panel keeps its text inside on a small phone", async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 640 });
	await page.goto("/names/shmashana-kalika/");
	const overflow = await page.locator(".sheet .panel").evaluate((panel) => {
		const edge = panel.getBoundingClientRect().right;
		return [...panel.querySelectorAll("p, dl, dd, h2")].filter((node) => node.getBoundingClientRect().right > edge).length;
	});
	expect(overflow).toBe(0);
});

for (const path of ["/", "/names/kali/", "/kali-sahasranama-pdf/"]) {
	test(`${path} contacts no other site and sets no cookies`, async ({ page, context, baseURL }) => {
		const external = [];
		page.on("request", (request) => {
			const url = new URL(request.url());
			if (/^https?:$/.test(url.protocol) && url.origin !== new URL(baseURL).origin) external.push(request.url());
		});
		await page.goto(path, { waitUntil: "networkidle" });
		expect(external).toEqual([]);
		expect(await context.cookies()).toEqual([]);
	});
}
