const assert = require("assert");
const fs = require("fs");
const path = require("path");

const { pageGroups } = JSON.parse(
	fs.readFileSync(path.join(__dirname, "..", "src", "data", "name-mapping.json"), "utf8"),
);

async function run() {
	const { relateNames, RELATED_LIMIT } = await import("../src/lib/relatedNames.mjs");
	const related = relateNames(pageGroups);
	const position = new Map(pageGroups.map((page, index) => [page.slug, index]));

	assert.strictEqual(related.size, pageGroups.length, "every page has an entry");
	for (const [slug, slugs] of related) {
		assert.ok(slugs.length === 0 || (slugs.length >= 2 && slugs.length <= RELATED_LIMIT), `${slug}: ${slugs.length} names`);
		assert.strictEqual(new Set(slugs).size, slugs.length, `${slug}: no name is listed twice`);
		for (const other of slugs) {
			assert.ok(position.has(other), `${slug}: ${other} is a real page`);
			assert.ok(
				Math.abs(position.get(other) - position.get(slug)) > 1,
				`${slug}: ${other} is neither the page itself nor already in the pager`,
			);
		}
	}

	const covered = [...related.values()].filter((slugs) => slugs.length > 0).length;
	assert.ok(covered / pageGroups.length > 0.9, `only ${covered} pages have related names`);

	// Groupings a reader would expect, whatever the wording of each meaning.
	const expected = {
		"shmashana-kalika": ["shmashanavasini", "pretasana"],
		kalika: ["kali", "shmashana-kalika"],
		vajrini: ["vajrangi"],
		mudramitasita: ["smitasya"],
		asurantaka: ["chamunda"],
	};
	for (const [slug, others] of Object.entries(expected)) {
		for (const other of others) assert.ok(related.get(slug).includes(other), `${slug} is related to ${other}`);
	}
	// "Born without a womb" is not one of the mother names.
	assert.ok(!related.get("ayonija").includes("mata"), "ayonija is not grouped with the mother names");

	console.log("related names tests passed");
}

run().catch((error) => {
	console.error(error);
	process.exitCode = 1;
});
