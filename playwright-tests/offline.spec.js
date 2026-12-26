const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { test, expect } = require("@playwright/test");

const DIST = path.join(__dirname, "..", "dist");
const TYPES = {
	".html": "text/html; charset=utf-8",
	".js": "text/javascript",
	".css": "text/css",
	".json": "application/json",
	".webmanifest": "application/manifest+json",
	".woff2": "font/woff2",
};

// Playwright's offline switch does not reach requests made by a service
// worker, so these tests have a server of their own that really goes away.
let server;
let origin;

test.beforeEach(async () => {
	server = http.createServer((request, response) => {
		let file = path.join(DIST, decodeURIComponent(new URL(request.url, "http://x").pathname));
		if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
		if (!fs.existsSync(file)) {
			response.writeHead(404).end();
			return;
		}
		response.writeHead(200, { "Content-Type": TYPES[path.extname(file)] ?? "application/octet-stream" });
		fs.createReadStream(file).pipe(response);
	});
	await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
	origin = `http://127.0.0.1:${server.address().port}`;
});

async function stopServer() {
	if (!server.listening) return;
	const closed = new Promise((resolve) => server.close(resolve));
	server.closeAllConnections();
	await closed;
}

test.afterEach(stopServer);

test.use({ serviceWorkers: "allow" });

async function openOnlineOnce(page, route = "/") {
	await page.goto(`${origin}${route}`, { waitUntil: "load" });
	await page.evaluate(() => navigator.serviceWorker.ready);
	await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
}

test("after one visit to any page the whole book reads offline", async ({ page }) => {
	await openOnlineOnce(page, "/names/bhadrakali/");
	await page.goto(`${origin}/names/kali/`, { waitUntil: "load" });
	await expect.poll(() => page.evaluate(async () => Boolean(await caches.match("/names/kali/")))).toBe(true);
	await stopServer();

	// The reader and the far end of the book, neither ever opened before.
	await page.goto(`${origin}/?q=1072`, { waitUntil: "load" });
	await expect(page.locator("#toc button")).toHaveCount(1);
	await page.locator("#toc button").click();
	await expect(page.locator("#head-set")).toHaveText("98");
	await expect(page.locator(".page-elab p").first()).not.toBeEmpty();
	expect(await page.evaluate(() => document.fonts.check('20px "Tiro Devanagari Sanskrit"', "काली"))).toBe(true);
	expect(await page.locator(".frontis img").evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);

	await page.goto(`${origin}/chant/?name=900`, { waitUntil: "load" });
	await expect(page.locator("#chantNo")).toHaveValue("900");

	await page.evaluate(() => localStorage.setItem("pothi-saved", "[2]"));
	await page.goto(`${origin}/saved/`, { waitUntil: "load" });
	await expect(page.locator("#savedList .iast")).toHaveText("Kālī");

	await page.goto(`${origin}/names/kali/`, { waitUntil: "load" });
	await expect(page.locator("h1 .iast")).toHaveText("Kālī");

	await page.goto(`${origin}/names/kapalini/`, { waitUntil: "load" });
	await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page is not on your device");
});

test("online readers get the current page, not the stored one", async ({ page }) => {
	await openOnlineOnce(page);
	await page.evaluate(async () => {
		const cache = await caches.open("adya-pages");
		await cache.put("/about/", new Response("<h1>old copy</h1>", { headers: { "Content-Type": "text/html" } }));
	});
	await page.goto(`${origin}/about/`, { waitUntil: "load" });
	await expect(page.getByRole("heading", { level: 1 })).not.toHaveText("old copy");
});

test("a missing page is still a missing page, and is not stored", async ({ page }) => {
	await openOnlineOnce(page);
	const response = await page.goto(`${origin}/no-such-page/`);
	expect(response.status()).toBe(404);
	await page.goto(`${origin}/`, { waitUntil: "load" });
	expect(await page.evaluate(async () => Boolean(await caches.match("/no-such-page/")))).toBe(false);
});

test("stores from earlier versions are cleared", async ({ page }) => {
	await openOnlineOnce(page);
	await page.evaluate(async () => {
		await caches.open("adya-shell-v5"); // the store of the worker before this one
		await (await navigator.serviceWorker.ready).unregister();
	});
	await openOnlineOnce(page);
	await expect
		.poll(() => page.evaluate(async () => (await caches.keys()).includes("adya-shell-v5")))
		.toBe(false);
});

test("a reader who saves data gets no offline copy", async ({ page }) => {
	await page.addInitScript(() => {
		Object.defineProperty(navigator, "connection", { value: { saveData: true } });
	});
	await page.goto(`${origin}/`, { waitUntil: "networkidle" });
	expect(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)).toBe(0);
});
