const assert = require("assert");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(ROOT, file), "utf8");
const redo = "run: npm run build:share-images";

(async () => {
	const { shareImageKey } = await import("../src/lib/shareImage.mjs");
	const { pageGroups } = JSON.parse(read("src/data/name-mapping.json"));
	const drawn = JSON.parse(read("seo/data/share-images.json"));

	for (const page of pageGroups) {
		const file = path.join(ROOT, "public", "og", `${page.slug}.jpg`);
		assert.ok(fs.existsSync(file), `${page.slug} has no share picture; ${redo}`);
		assert.strictEqual(drawn[page.slug], shareImageKey(page), `the share picture of ${page.slug} is out of date; ${redo}`);
		// WhatsApp skips large pictures.
		assert.ok(fs.statSync(file).size < 150000, `the share picture of ${page.slug} is too heavy`);
	}
	assert.strictEqual(fs.readdirSync(path.join(ROOT, "public", "og")).length, pageGroups.length, `leftover share pictures; ${redo}`);
	console.log("share picture tests passed");
})().catch((error) => {
	console.error(error);
	process.exit(1);
});
