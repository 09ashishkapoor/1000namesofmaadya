// Search-result titles for the name pages: the name first, then "Meaning", and
// always within the 60 characters Google shows. Longer names get a shorter ending.
export const TITLE_LIMIT = 60;

export function nameTitle({ spelling_common: name, numbers }) {
	const [number] = numbers;
	const candidates = [
		`${name} Meaning | 1000 Names of Maa Kali`,
		`${name} Meaning | Names of Maa Kali`,
		`${name} Meaning | Maa Kali`,
	];
	// "Name 1040 of the 1000 Names" would read as a mistake, and a repeated name
	// has no single number, so both skip the numbered form.
	if (numbers.length === 1 && number <= 1000) {
		candidates.unshift(`${name} Meaning: Name ${number} of the 1000 Names of Maa Kali`);
	}
	return candidates.find((title) => title.length <= TITLE_LIMIT) ?? `${name} Meaning`;
}
