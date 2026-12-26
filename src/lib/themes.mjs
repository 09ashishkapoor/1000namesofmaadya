// Browse by theme: the groups, and the names in each.
//
// src/data/themes.json is edited by hand. The first theme of a name is its main
// one. Names are grouped by their English meaning, so a name that occurs twice
// can sit in different themes at each position.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { getStaticNamesData } from "./staticNames.js";

let cached = null;

export function getThemes() {
	if (cached) return cached;

	const data = JSON.parse(readFileSync(join(process.cwd(), "src", "data", "themes.json"), "utf8"));
	const { ranges, siteUrl } = getStaticNamesData();

	const groups = data.groups.map((source) => {
		const group = { ...source };
		group.themes = source.themes.map((theme) => ({
			...theme,
			group,
			path: `/themes/${theme.slug}/`,
			canonical: `${siteUrl}/themes/${theme.slug}/`,
			entries: [],
		}));
		return group;
	});
	const themes = groups.flatMap((group) => group.themes);
	const bySlug = new Map(themes.map((theme) => [theme.slug, theme]));

	for (const entry of ranges.flatMap((range) => range.entries)) {
		for (const slug of data.names[entry.index]) {
			bySlug.get(slug).entries.push({ ...entry, note: data.notes[entry.index] ?? null });
		}
	}

	/** The themes of a name page, main ones first, over all its positions. */
	const themesOf = (numbers) => {
		const lists = numbers.map((number) => data.names[number]);
		const slugs = new Set([...lists.map((list) => list[0]), ...lists.flat()]);
		return [...slugs].map((slug) => bySlug.get(slug));
	};

	cached = { groups, themes, themesOf };
	return cached;
}
