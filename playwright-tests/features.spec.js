const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;
const { gotoHome } = require("./helpers/site");

const eyebrow = (page) => page.locator(".page-eyebrow").first();
const openChant = async (page, query = "") => {
	await page.goto(`/chant/${query}`, { waitUntil: "networkidle" });
};

test("the text size steps up, persists and returns to standard", async ({ page }) => {
	await gotoHome(page);
	const button = page.locator("[data-text-size]");
	const size = () => page.locator("#page .page-one").evaluate((node) => parseFloat(getComputedStyle(node).fontSize));
	const standard = await size();
	await button.click();
	expect(await size()).toBeCloseTo(standard * 1.2, 1);
	await button.click();
	await expect(button).toHaveAttribute("aria-label", /larger\. Return to standard/);
	await page.reload({ waitUntil: "load" });
	expect(await size()).toBeCloseTo(standard * 1.4, 1);
	await button.click();
	expect(await size()).toBeCloseTo(standard, 1);
});

for (const path of ["/", "/names/kali/", "/names/301-400/", "/108-names-of-kali/", "/kali-sahasranama-lyrics/", "/chant/", "/saved/", "/themes/", "/themes/rivers-mountains-and-living-things/"]) {
	test(`the largest text fits a small phone: ${path}`, async ({ page }) => {
		await page.setViewportSize({ width: 320, height: 640 });
		await page.addInitScript(() => {
			localStorage.setItem("pothi-text", "larger");
			localStorage.setItem("pothi-saved", "[378,951]");
		});
		await page.goto(path, { waitUntil: "networkidle" });
		const extra = await page.evaluate(
			() => document.documentElement.scrollWidth - document.documentElement.clientWidth,
		);
		expect(extra).toBeLessThanOrEqual(0);
	});
}

test("print keeps the day colours when night reading is on", async ({ page }) => {
	await page.addInitScript(() => localStorage.setItem("pothi-theme", "night"));
	await page.goto("/names/kali/", { waitUntil: "load" });
	const paper = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--paper").trim());
	expect(await paper()).toBe("#1a1410");
	await page.emulateMedia({ media: "print" });
	expect(await paper()).toBe("#faf3e3");
	await expect(page.locator(".tools")).toBeHidden();
	await expect(page.locator(".name-actions")).toBeHidden();
});

test("a name saved in the reader is listed on the saved page and can be removed", async ({ page }) => {
	await gotoHome(page);
	await expect(page.locator("[data-saved-link]")).toBeHidden();
	await page.locator("#toc button").nth(2).click();
	await page.locator("[data-save]").click();
	await expect(page.locator("[data-save]")).toHaveText("Saved");
	await page.locator("#next-name").click();
	await expect(page.locator("[data-save]")).toHaveText("Save");
	await page.locator("[data-saved-link]").click();

	await expect(page.locator("#savedList .no")).toHaveText(["3"]);
	await expect(page.locator("#savedList .nrow")).toHaveAttribute("href", "/names/bhadrakali/");
	await expect(page.locator("#savedList .one")).toHaveText("The All-auspicious Dark Mother.");
	await expect(page.locator("#savedEmpty")).toBeHidden();
	await page.getByRole("button", { name: /^Remove/ }).click();
	await expect(page.locator("#savedList li")).toHaveCount(0);
	await expect(page.locator("#savedEmpty")).toBeVisible();
});

test("a name page shows whether the name is saved, at any of its positions", async ({ page }) => {
	await page.goto("/names/kamada/", { waitUntil: "load" });
	const save = page.locator("[data-save]");
	await expect(save).toHaveText("Save");
	// Saved from the reader at the later of its two positions.
	await page.evaluate(() => localStorage.setItem("pothi-saved", "[969]"));
	await page.reload({ waitUntil: "load" });
	await expect(save).toHaveText("Saved");
	await save.click();
	await expect(save).toHaveText("Save");
	expect(await page.evaluate(() => localStorage.getItem("pothi-saved"))).toBe("[]");
});

test("share hands the open name to the device's share menu", async ({ page }) => {
	await page.addInitScript(() => {
		navigator.share = async (data) => {
			window.shared = data;
		};
	});
	await gotoHome(page);
	await page.locator("#next-name").click();
	await page.locator("[data-share]").click();
	const shared = await page.evaluate(() => window.shared);
	expect(shared.url).toMatch(/\/names\/kali\/$/);
	expect(shared.text).toBe("काली · Kālī\nThe Black Goddess, Ruler of Time.");
});

test("share copies the name when there is no share menu", async ({ page, context }) => {
	await context.grantPermissions(["clipboard-read", "clipboard-write"]);
	await page.addInitScript(() => {
		Object.defineProperty(Navigator.prototype, "share", { value: undefined, configurable: true });
	});
	await page.goto("/names/kali/", { waitUntil: "load" });
	await page.locator("[data-share]").click();
	await expect(page.locator(".act-status")).toHaveText("Copied, ready to paste.");
	expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/Kālī[\s\S]*\/names\/kali\/$/);
});

test("chanting moves by tap, key and number, and keeps its own place", async ({ page }) => {
	await openChant(page, "?name=11");
	const number = page.locator("#chantNo");
	await expect(number).toHaveValue("11");
	await page.locator("#stage").click();
	await expect(number).toHaveValue("12");
	await page.keyboard.press("ArrowRight");
	await page.keyboard.press("Space");
	await expect(number).toHaveValue("14");
	await page.keyboard.press("ArrowLeft");
	await expect(number).toHaveValue("13");
	// Space on a focused button presses it once, not twice.
	await page.locator("#chantNext").focus();
	await page.keyboard.press("Space");
	await expect(number).toHaveValue("14");

	await number.fill("1072");
	await number.press("Enter");
	await expect(page.locator("#chantNext")).toBeDisabled();
	await expect(page.locator("#chantStatus")).toContainText("last of the 1,072 names");
	await number.fill("4000");
	await number.press("Enter");
	await expect(number).toHaveValue("1072");

	await page.reload({ waitUntil: "networkidle" });
	await expect(number).toHaveValue("1072");
	expect(await page.evaluate(() => localStorage.getItem("pothi-place"))).toBeNull();
	await page.locator("#chantRestart").click();
	await expect(number).toHaveValue("1");
});

test.describe("on a touch screen", () => {
	test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

	test("a swipe turns the name either way", async ({ page }) => {
		await openChant(page, "?name=11");
		const swipe = (from, to) =>
			page.locator("#stage").evaluate(
				(stage, [x1, x2]) => {
					const touch = (x) => new Touch({ identifier: 1, target: stage, clientX: x, clientY: 300 });
					stage.dispatchEvent(new TouchEvent("touchstart", { touches: [touch(x1)], changedTouches: [touch(x1)] }));
					stage.dispatchEvent(new TouchEvent("touchend", { touches: [], changedTouches: [touch(x2)] }));
				},
				[from, to],
			);
		await swipe(300, 100);
		await expect(page.locator("#chantNo")).toHaveValue("12");
		await swipe(100, 300);
		await expect(page.locator("#chantNo")).toHaveValue("11");
		await page.locator("#stage").tap();
		await expect(page.locator("#chantNo")).toHaveValue("12");
	});
});

test("the reader opens the chanting view at the open name", async ({ page }) => {
	await gotoHome(page);
	await page.locator("#toc button").nth(4).click();
	await expect(eyebrow(page)).toContainText("Name 05 of");
	await page.locator("[data-chant]").click();
	await expect(page.locator("#chantNo")).toHaveValue("5");
});

test("the chanting view offers another try when the names do not load", async ({ page }) => {
	await page.route("**/name-spine.json*", (route) => route.abort());
	await openChant(page);
	await expect(page.locator("#chantStatus")).toContainText("Could not load the names.");
	await expect(page.locator("#chantNext")).toBeDisabled();
	await page.unroute("**/name-spine.json*");
	await page.getByRole("button", { name: "Try again" }).click();
	await page.locator("#chantNext").click();
	await expect(page.locator("#chantNo")).toHaveValue("2");
});

for (const size of ["standard", "larger"]) {
	test(`every name and control fits the chanting view on a small phone: ${size} text`, async ({ page }) => {
		await page.setViewportSize({ width: 320, height: 640 });
		await page.addInitScript((value) => localStorage.setItem("pothi-text", value), size);
		await openChant(page);
		const result = await page.evaluate(async () => {
			const next = document.getElementById("chantNext");
			const name = document.getElementById("chantDev");
			const wide = [];
			for (let n = 1; n <= 1072; n += 1) {
				if (name.scrollWidth > name.clientWidth + 1) wide.push(n);
				next.click();
			}
			const edge = document.querySelector(".chant-progress").getBoundingClientRect().right;
			return { wide, last: document.getElementById("chantNo").value, over: next.getBoundingClientRect().right - edge };
		});
		expect(result.wide).toEqual([]);
		expect(result.last).toBe("1072");
		expect(result.over, "the next button passes the margin").toBeLessThanOrEqual(0.5);
	});
}

test("the meaning shows while chanting only when asked for, and stays chosen", async ({ page }) => {
	const requests = [];
	page.on("request", (request) => requests.push(new URL(request.url()).pathname));
	await openChant(page, "?name=2");
	const meaning = page.locator("#chantMeaning");
	const toggle = page.getByRole("button", { name: "Meaning" });
	await expect(meaning).toBeHidden();
	expect(requests).not.toContain("/search-index.json");
	await toggle.click();
	await expect(meaning).toHaveText("The Black Goddess, Ruler of Time.");
	await page.locator("#chantNext").click();
	await expect(meaning).toHaveText("The All-auspicious Dark Mother.");
	await page.reload({ waitUntil: "networkidle" });
	await expect(meaning).toHaveText("The All-auspicious Dark Mother.");
	await expect(toggle).toHaveAttribute("aria-pressed", "true");
	const { violations } = await new AxeBuilder({ page }).analyze();
	expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
	await toggle.click();
	await expect(meaning).toBeHidden();
	await expect(page.locator("#chantNo")).toHaveValue("3");
});

test("chanting goes on when the meanings do not load", async ({ page }) => {
	await page.route("**/search-index.json*", (route) => route.abort());
	await openChant(page);
	await page.getByRole("button", { name: "Meaning" }).click();
	await expect(page.locator("#chantStatus")).toContainText("Could not load the meanings.");
	await expect(page.getByRole("button", { name: "Meaning" })).toHaveAttribute("aria-pressed", "false");
	await page.locator("#chantNext").click();
	await expect(page.locator("#chantNo")).toHaveValue("2");
});

test.describe("the daily plan", () => {
	const at = (iso) => new Date(`${iso}T09:00:00`);
	const plan = (page) => page.locator("#chantPlan");
	const number = (page) => page.locator("#chantNo");
	const start = async (page, day, query) => {
		await page.clock.setFixedTime(at(day));
		await openChant(page, query);
	};
	const choose = async (page, label, shown = /^Today: /) => {
		await plan(page).click();
		await page.getByRole("dialog").getByRole("button", { name: label }).click();
		// The choice takes effect just after the dialog closes.
		await expect(plan(page)).toHaveText(shown);
	};

	test("counts today's names, says when they are done and goes on the next day", async ({ page }) => {
		await start(page, "2027-01-01", "?name=5");
		await expect(plan(page)).toHaveText("Daily plan");
		await choose(page, /^11 a day/);
		await expect(plan(page)).toHaveText("Today: 1 of 11");
		for (let i = 0; i < 9; i += 1) await page.locator("#chantNext").click();
		await expect(plan(page)).toHaveText("Today: 10 of 11");
		await expect(page.locator("#chantStatus")).toBeEmpty();
		await page.locator("#stage").click();
		await expect(plan(page)).toHaveText("Today: 11 of 11");
		await expect(page.locator("#chantStatus")).toHaveText("Today's names are complete. Tomorrow begins at name 16.");

		await start(page, "2027-01-02", "");
		await expect(number(page)).toHaveValue("16");
		await expect(plan(page)).toHaveText("Today: 1 of 11");
	});

	test("missed days do not pile up", async ({ page }) => {
		await start(page, "2027-01-01", "");
		await choose(page, /^27 a day/);
		for (let i = 0; i < 4; i += 1) await page.locator("#chantNext").click();
		await start(page, "2027-01-09", "");
		await expect(number(page)).toHaveValue("5");
		await expect(plan(page)).toHaveText("Today: 1 of 27");
	});

	test("names chanted beyond the day's end are not asked for again", async ({ page }) => {
		await start(page, "2027-01-01", "");
		await choose(page, /^11 a day/);
		for (let i = 0; i < 13; i += 1) await page.locator("#chantNext").click();
		await expect(plan(page)).toHaveText("Today: 11 of 11");
		await start(page, "2027-01-02", "");
		await expect(number(page)).toHaveValue("15");
	});

	test("looking at another name does not move the plan", async ({ page }) => {
		await start(page, "2027-01-01", "");
		await choose(page, /^11 a day/);
		await page.locator("#chantNext").click();
		await start(page, "2027-01-01", "?name=500");
		await page.locator("#chantNext").click();
		await expect(number(page)).toHaveValue("501");
		await expect(plan(page)).toHaveText("Today: 2 of 11");
		await start(page, "2027-01-01", "");
		await expect(number(page)).toHaveValue("2");
	});

	test("the last days end at the last name and a new round begins", async ({ page }) => {
		await start(page, "2027-01-01", "?name=1070");
		await choose(page, /^108 a day/);
		await expect(plan(page)).toHaveText("Today: 1 of 3");
		await page.locator("#chantNext").click();
		await page.locator("#chantNext").click();
		await expect(page.locator("#chantStatus")).toHaveText("Today's names are complete. Tomorrow begins at name 1.");
		await start(page, "2027-01-02", "");
		await expect(number(page)).toHaveValue("1");
		await expect(plan(page)).toHaveText("Today: 1 of 108");
	});

	test("a tab left open overnight begins the new day", async ({ page }) => {
		await start(page, "2027-01-01", "");
		await choose(page, /^11 a day/);
		await page.clock.setFixedTime(at("2027-01-02"));
		await page.locator("#chantNext").click();
		await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
		await expect(plan(page)).toHaveText("Today: 1 of 11");
		await expect(number(page)).toHaveValue("2");
	});

	test("can be closed, stopped, and used without a mouse", async ({ page }) => {
		await page.setViewportSize({ width: 320, height: 640 });
		await start(page, "2027-01-01", "");
		await plan(page).focus();
		await page.keyboard.press("Enter");
		const { violations } = await new AxeBuilder({ page }).analyze();
		expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
		await page.keyboard.press("ArrowRight");
		await page.keyboard.press("Escape");
		await expect(number(page)).toHaveValue("1");
		await expect(plan(page)).toHaveText("Daily plan");
		await expect(plan(page)).toBeFocused();
		await choose(page, /^54 a day/);
		await expect(plan(page)).toHaveText("Today: 1 of 54");
		await choose(page, "Stop the plan", "Daily plan");
	});
});

test("the name of the day follows the reader's own date", async ({ page }) => {
	const seen = [];
	for (const day of ["2027-01-01T00:05:00", "2027-01-01T23:55:00", "2027-01-02T00:05:00"]) {
		await page.clock.setFixedTime(new Date(day));
		await gotoHome(page);
		await expect(page.locator("#daily-name")).not.toBeEmpty();
		await expect(page.locator("#daily-one")).not.toBeEmpty();
		seen.push(await page.locator("#daily-iast").textContent());
	}
	expect(seen[1]).toBe(seen[0]);
	expect(seen[2]).not.toBe(seen[0]);
	const iast = seen[2];
	await page.locator("#daily-name").click();
	await expect(page.locator("h1 .iast")).toHaveText(iast);
});

test("the name of the day keeps its room, and leaves when it cannot load", async ({ page }) => {
	await page.route("**/search-index.json*", async (route) => {
		await new Promise((resolve) => setTimeout(resolve, 400));
		await route.continue();
	});
	await page.goto("/", { waitUntil: "load" });
	const top = () => page.locator("#read").evaluate((node) => Math.round(node.getBoundingClientRect().top + scrollY));
	await page.evaluate(() => document.fonts.ready);
	const before = await top();
	await expect(page.locator("#daily-name")).not.toBeEmpty();
	expect(Math.abs((await top()) - before)).toBeLessThanOrEqual(60);
	const gap = await page.evaluate(
		() => document.getElementById("daily").getBoundingClientRect().top - document.querySelector(".cover").getBoundingClientRect().bottom,
	);
	expect(gap, "the band meets the cover").toBeCloseTo(0, 0);

	await page.unroute("**/search-index.json*");
	await page.route("**/search-index.json*", (route) => route.abort());
	await page.reload({ waitUntil: "load" });
	await expect(page.locator("#daily")).toBeHidden();
});

test("a shared name page carries its own picture, other pages the general one", async ({ page, request }) => {
	const picture = () => page.locator('meta[property="og:image"]').getAttribute("content");
	await page.goto("/names/kali/", { waitUntil: "load" });
	expect(await picture()).toBe("https://1000namesofmakali.com/og/kali.jpg");
	await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute("content", await picture());
	const response = await request.get(new URL(await picture()).pathname);
	expect(response.headers()["content-type"]).toBe("image/jpeg");
	const size = await page.evaluate(async () => {
		const image = new Image();
		image.src = "/og/kali.jpg";
		await image.decode();
		return [image.naturalWidth, image.naturalHeight].map(String);
	});
	for (const [index, side] of ["width", "height"].entries()) {
		await expect(page.locator(`meta[property="og:image:${side}"]`)).toHaveAttribute("content", size[index]);
	}
	await page.goto("/names/1-100/", { waitUntil: "load" });
	expect(await picture()).toBe("https://1000namesofmakali.com/og-share.jpg");
});

test("the chanting view asks for the screen to stay on", async ({ page }) => {
	await page.addInitScript(() => {
		Object.defineProperty(navigator, "wakeLock", { value: { request: async () => new EventTarget() } });
	});
	await openChant(page);
	await expect(page.locator("#chantAwake")).toBeVisible();
});

test("a reader goes from a name to its theme and on to another name", async ({ page }) => {
	await page.goto("/names/", { waitUntil: "load" });
	await page.getByRole("link", { name: /Her tenderness/ }).click();
	await expect(page.locator("#tenderness-heading")).toBeInViewport();
	await page.locator("main").getByRole("link", { name: /Compassion and protection/ }).click();
	await expect(page.locator("h1")).toHaveText("Compassion and protection");
	await expect(page.locator(".bar nav a[aria-current]")).toHaveText("Names");

	const rows = page.locator(".index-list .nrow");
	await expect(page.locator(".page-kicker")).toContainText(`${await rows.count()} names`);
	await rows.filter({ hasText: "The Bestower of Sorrow." }).click();
	await expect(page.locator("main")).toContainText("Theme of this name");
	await page.getByRole("region", { name: "Theme of this name" }).getByRole("link").click();
	await expect(page).toHaveURL(/\/themes\/compassion-and-protection\/$/);
});

for (const path of ["/chant/", "/saved/", "/offline/", "/themes/", "/themes/self-born-flower/"]) {
	for (const theme of ["day", "night"]) {
		test(`${path} passes the accessibility scan by ${theme}`, async ({ page }) => {
			await page.addInitScript((value) => {
				localStorage.setItem("pothi-theme", value);
				localStorage.setItem("pothi-saved", "[1,12]");
			}, theme);
			await page.goto(path, { waitUntil: "networkidle" });
			const { violations } = await new AxeBuilder({ page }).analyze();
			expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
		});
	}
}
