// The recovered Hindi text. See seo/hindi-recovery-report.md.
const assert = require("assert");
const fs = require("fs");
const path = require("path");

const data = path.join(__dirname, "..", "src", "data");
const read = (file) => JSON.parse(fs.readFileSync(path.join(data, file), "utf8"));

// Entries still to be written. Remove a number here once its text is in place.
const MISSING_MEANING = [975, 998];
const MISSING_NOTE = [135, 975];

const files = fs.readdirSync(path.join(data, "hindi")).sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
const entries = files.flatMap((file) => {
	const rows = read(`hindi/${file}`);
	assert.strictEqual(file, `${rows[0].number}-${rows[rows.length - 1].number}.json`, `${file} holds the names it says`);
	return rows;
});

assert.deepStrictEqual(
	entries.map((entry) => entry.number),
	read("name-mapping.json").rows.map((row) => Number(row.number)),
	"every name has one Hindi entry, in order",
);

const without = (field) => entries.filter((entry) => entry[field] === null).map((entry) => entry.number);
assert.deepStrictEqual(without("meaning"), MISSING_MEANING, "only the known meanings are missing");
assert.deepStrictEqual(without("note"), MISSING_NOTE, "only the known notes are missing");

for (const { number, meaning, note } of entries) {
	if (meaning !== null) {
		assert.match(meaning, /^[^A-Za-z\n]+।$/u, `${number}: the meaning is one Hindi line`);
		assert.doesNotMatch(meaning, /प्राप्त करने में असमर्थ/u, `${number}: the meaning is not a failure message`);
	}
	if (note !== null) {
		assert.ok(note.length > 1500, `${number}: the note is complete`);
		assert.match(note, /[।॥!?.|"”’')\]]$/u, `${number}: the note ends at the end of a sentence`);
		assert.doesNotMatch(note, /\ufffd|\*\*|<\/?[a-z]+>/u, `${number}: the note has no broken characters or markup`);
	}
}

console.log("Hindi text tests passed");
