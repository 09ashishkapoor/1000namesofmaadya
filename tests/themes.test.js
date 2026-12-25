const assert = require("assert");
const fs = require("fs");
const path = require("path");

const read = (file) => JSON.parse(fs.readFileSync(path.join(__dirname, "..", file), "utf8"));
const { groups, names, notes } = read("src/data/themes.json");
const total = Number(read("public/data_manifest.json").total);
const themes = groups.flatMap((group) => group.themes);
const slugs = new Set(themes.map((theme) => theme.slug));

assert.strictEqual(slugs.size, themes.length, "every theme has its own address");
assert.strictEqual(new Set(groups.map((group) => group.id)).size, groups.length, "every heading has its own id");
for (const { slug, title, intro } of themes) {
	assert.match(slug, /^[a-z]+(-[a-z]+)*$/, `${slug} is a plain address`);
	assert.ok(title && intro.endsWith("."), `${slug} has a title and an introduction`);
}

assert.deepStrictEqual(
	Object.keys(names).map(Number),
	Array.from({ length: total }, (_, index) => index + 1),
	"every name is in a theme, in the order of the text",
);
const used = new Set();
for (const [number, list] of Object.entries(names)) {
	assert.ok(list.length >= 1 && list.length <= 3, `name ${number} has one to three themes`);
	assert.strictEqual(new Set(list).size, list.length, `name ${number} lists no theme twice`);
	for (const slug of list) {
		assert.ok(slugs.has(slug), `name ${number}: ${slug} is a real theme`);
		used.add(slug);
	}
}
assert.strictEqual(used.size, slugs.size, "no theme is empty");
for (const number of Object.keys(notes)) assert.ok(names[number], `the note on ${number} belongs to a name`);

console.log("themes tests passed");
