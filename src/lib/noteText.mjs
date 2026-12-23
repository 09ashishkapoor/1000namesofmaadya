// The long notes are plain text: blank lines separate blocks, and most blocks
// open with a short heading on its own line. These helpers recover that shape.
// public/app.js carries the same two functions for the browser; tests/app.test.js
// checks that both give identical results for every name.

export const EXCERPT_LIMIT = 640;

export function splitNote(text) {
	if (typeof text !== "string") return [];
	const groups = text
		.split(/\r?\n\s*\r?\n/)
		.map((group) => group.split(/\r?\n/).map((line) => line.trim()).filter(Boolean))
		.filter((group) => group.length);
	const blocks = [];
	groups.forEach((group, groupIndex) => {
		group.forEach((line, lineIndex) => {
			const hasTextAfter = group.length > 1 || groupIndex < groups.length - 1;
			const heading =
				lineIndex === 0 && hasTextAfter && line.length <= 100 && !/^\d+\.\s/.test(line) && !/[.!?:;,]["”’')]*$/.test(line);
			blocks.push({ heading, text: line });
		});
	});
	return blocks;
}

// The opening of a note: whole paragraphs while they fit, then whole sentences.
export function excerptNote(text, limit = EXCERPT_LIMIT) {
	const blocks = splitNote(text);
	const kept = [];
	let used = 0;
	for (const block of blocks) {
		if (block.heading) {
			kept.push(block);
			continue;
		}
		const room = limit - used;
		if (block.text.length <= room) {
			kept.push(block);
			used += block.text.length;
			continue;
		}
		const sentences = block.text.slice(0, room + 1).match(/^[\s\S]*[.!?]["”’')]*(?=\s)/);
		if (sentences) kept.push({ heading: false, text: sentences[0] });
		else if (!used) kept.push({ heading: false, text: `${block.text.slice(0, room).replace(/[\s,;:]\S*$/, "")}…` });
		break;
	}
	// Never end on a heading or on a line that introduces a list.
	while (kept.length > 1 && (kept[kept.length - 1].heading || /:$/.test(kept[kept.length - 1].text))) kept.pop();
	return kept;
}
