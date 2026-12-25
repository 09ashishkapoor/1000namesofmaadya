// Builds the picture shown when a name page is shared: public/og/<slug>.jpg.
//
//   node seo/build-share-images.mjs           pictures that are new or changed
//   node seo/build-share-images.mjs --all     every picture
//   node seo/build-share-images.mjs --only=kali,kamada --out=<dir>   a trial run
//
// Run it after a name's Devanagari or IAST changes, or after a change to the
// design below, and commit the result. tests/share-images.test.js fails when a
// picture is missing or out of date. The meaning is left out on purpose: it is
// the text under the picture, so correcting one never needs a new picture.
//
// Chrome draws the pictures, because Devanagari conjuncts need real shaping.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { getNamePageGroups } from "../src/lib/staticNames.js";
import { SHARE_IMAGE, shareImageKey } from "../src/lib/shareImage.mjs";

const args = process.argv.slice(2);
const option = (name) => args.find((arg) => arg.startsWith(`--${name}=`))?.split("=")[1];
const only = option("only")?.split(",");
const trial = option("out");
const out = trial ?? join(process.cwd(), "public", "og");
const listPath = join(process.cwd(), "seo", "data", "share-images.json");

const dataUrl = (type, ...path) =>
	`data:${type};base64,${readFileSync(join(process.cwd(), "public", ...path)).toString("base64")}`;
const font = (family, style, file) =>
	`@font-face{font-family:"${family}";font-style:${style};font-weight:200 900;src:url(${dataUrl("font/woff2", "fonts", `${file}.woff2`)})}`;

const html = `<!doctype html><meta charset="utf-8"><style>
${font("Tiro", "normal", "tiro-devanagari-sanskrit-devanagari-400-normal")}
${font("Crimson", "normal", "crimson-pro-latin-wght-normal")}
${font("CrimsonExt", "normal", "crimson-pro-latin-ext-wght-normal")}
${font("Crimson", "italic", "crimson-pro-latin-wght-italic")}
${font("CrimsonExt", "italic", "crimson-pro-latin-ext-wght-italic")}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;display:grid;grid-template:100% / 370px minmax(0,1fr);background:#faf3e3;color:#1b1510;font-family:Crimson,CrimsonExt,serif;overflow:hidden}
.maa{background:url(${dataUrl("image/webp", "MaaAdyaKali_5.webp")}) 46.5% 18%/auto 200%;filter:grayscale(1) sepia(.34) contrast(1.06) brightness(.94) blur(1.2px)}
.leaf{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:20px 44px 82px;position:relative;border-left:6px solid #9c2b1c}
#dev,#iast{text-wrap:balance}
#dev{font-family:Tiro;font-weight:400;line-height:1.36}
#iast{font-style:italic;color:#9c2b1c;line-height:1.25;margin-top:10px}
.foot{position:absolute;left:44px;right:44px;bottom:24px;border-top:1px solid #cdbc9c;padding-top:14px;display:flex;justify-content:space-between;font-size:25px;color:#5b5142}
</style><div class="maa"></div><div class="leaf"><div id="box"><p id="dev" lang="sa"></p><p id="iast"></p></div>
<div class="foot"><span>Maa Ādya Mahākālī Sahasranāma</span><span>1000namesofmakali.com</span></div></div>`;

// The largest type at which the whole name fits its leaf.
function draw({ devanagari, iast }) {
	const dev = document.getElementById("dev");
	const latin = document.getElementById("iast");
	const box = document.getElementById("box");
	dev.textContent = devanagari;
	latin.textContent = iast;
	const leaf = box.parentElement;
	const style = getComputedStyle(leaf);
	const width = leaf.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
	const height = leaf.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
	for (let size = 150; size >= 44; size -= 2) {
		dev.style.fontSize = `${size}px`;
		latin.style.fontSize = `${Math.max(34, Math.min(60, size * 0.42))}px`;
		if (box.scrollWidth <= width && dev.scrollWidth <= width && latin.scrollWidth <= width && box.offsetHeight <= height) return size;
	}
	throw new Error(`"${iast}" does not fit the picture`);
}

const keys = Object.fromEntries(getNamePageGroups().map((page) => [page.slug, shareImageKey(page)]));
const drawn = existsSync(listPath) ? JSON.parse(readFileSync(listPath, "utf8")) : {};
const pages = getNamePageGroups().filter(({ slug }) =>
	only
		? only.includes(slug)
		: args.includes("--all") || drawn[slug] !== keys[slug] || !existsSync(join(out, `${slug}.jpg`)),
);
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const queue = [...pages];
await Promise.all(
	Array.from({ length: Math.min(4, queue.length) }, async () => {
		const tab = await browser.newPage({
			viewport: { width: 1200, height: 630 },
			deviceScaleFactor: SHARE_IMAGE.width / 1200,
		});
		await tab.setContent(html);
		await tab.evaluate(() => Promise.all([...document.fonts].map((face) => face.load())));
		for (let page = queue.shift(); page; page = queue.shift()) {
			await tab.evaluate(draw, page);
			await tab.screenshot({ path: join(out, `${page.slug}.jpg`), type: "jpeg", quality: 64 });
		}
	}),
);
await browser.close();

if (!trial) {
	for (const file of readdirSync(out)) {
		if (!keys[file.replace(/\.jpg$/, "")]) rmSync(join(out, file)); // a name that is gone
	}
	writeFileSync(listPath, `${JSON.stringify(keys, null, "\t")}\n`);
}
console.log(`Drew ${pages.length} pictures in ${out}.`);
