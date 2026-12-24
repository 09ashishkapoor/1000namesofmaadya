// The recovered Hindi text. See seo/hindi-recovery-report.md.
const assert = require("assert");
const fs = require("fs");
const path = require("path");

const data = path.join(__dirname, "..", "src", "data");
const read = (file) => JSON.parse(fs.readFileSync(path.join(data, file), "utf8"));

// Entries still to be written. Remove a number here once its text is in place.
const MISSING_NOTE = [135, 335, 975];

const files = fs.readdirSync(path.join(data, "hindi")).sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
const entries = files.flatMap((file) => {
	const rows = read(`hindi/${file}`);
	assert.strictEqual(file, `${rows[0].number}-${rows[rows.length - 1].number}.json`, `${file} holds the names it says`);
	return rows;
});

const names = read("name-mapping.json").rows;
assert.deepStrictEqual(
	entries.map((entry) => entry.number),
	names.map((row) => Number(row.number)),
	"every name has one Hindi entry, in order",
);

const without = (field) => entries.filter((entry) => entry[field] === null).map((entry) => entry.number);
assert.deepStrictEqual(without("meaning"), [], "every name has a meaning");
assert.deepStrictEqual(without("note"), MISSING_NOTE, "only the known notes are missing");

// Each Hindi meaning keeps the English line it was written from. When the English
// changes, update the Hindi to match and then copy the new English line across.
const stale = entries.filter((entry, i) => entry.english !== names[i].meaning).map((entry) => entry.number);
assert.deepStrictEqual(stale, [], "these names' English changed after their Hindi was written");

for (const { number, meaning, note } of entries) {
	assert.match(meaning, /^[^A-Za-z/\n]+।$/u, `${number}: the meaning is one Hindi line`);
	assert.doesNotMatch(meaning, /प्राप्त करने में असमर्थ/u, `${number}: the meaning is not a failure message`);
	if (note !== null) {
		assert.ok(note.length > 1500, `${number}: the note is complete`);
		assert.match(note, /[।॥!?.|"”’')\]]$/u, `${number}: the note ends at the end of a sentence`);
		assert.doesNotMatch(note, /\ufffd|\*\*|<\/?[a-z]+>/u, `${number}: the note has no broken characters or markup`);
	}
}

console.log("Hindi text tests passed");
