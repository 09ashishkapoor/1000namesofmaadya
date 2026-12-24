// Names close in meaning, for the foot of each name page.
//
// Two names are related when their one-line meanings or their Sanskrit words
// share something uncommon. Words are weighted by rarity, so "skull" counts for
// a lot and "goddess" for almost nothing. THEMES joins different words for the
// same idea ("corpse" and "cremation ground"), which plain matching would miss.
//
// Everything is worked out at build time from the committed data. To correct a
// grouping, edit THEMES or COMMON below; tests/related.test.js guards the result.

export const RELATED_LIMIT = 6;
const MIN_RELATED = 2;
const MIN_SCORE = 0.16;
const MIN_SHARE_OF_BEST = 0.45;
const ASIDE_WEIGHT = 0.5;
const THEME_WEIGHT = 1.6;
const SANSKRIT_WEIGHT = 0.8;

// Each pattern is tested against the start of a word in the one-line meaning.
export const THEMES = {
	"cremation ground": /^(cremat|corpse|burning|pyre|funer|graveyard)/,
	"skulls and severed heads": /^(skull|sever|decapitat|beheaded)/,
	blood: /^(blood|gore)/,
	time: /^(time|yuga|death|dissolution|aeon|eon)/,
	night: /^(night|nocturn)/,
	darkness: /^(dark|black|raincloud|kali$)/,
	fierceness: /^(fierce|terrif|terrible|frightful|wrath|fearsome|ferocious|dreadful|formidable)/,
	demons: /^(demon|asura|slayer|slays)/,
	roar: /^(roar|thunderous|laugh)/,
	intoxication: /^(intoxicat|ecsta|wine|liquor|drunk)/,
	bliss: /^(bliss|joy|delight)/,
	desire: /^(desir|passion|wish|erotic|amorous)/,
	knowledge: /^(wisdom|knowledge|learning|intelligence|intellect|omniscien)/,
	scripture: /^(veda|vedic|scriptur|upanishad|mantra|hymn|gayatri|syllable|rigveda|samaveda)/,
	speech: /^(speech|eloquen|words|speaks|language)/,
	music: /^(music|song|melod|flute|lute|veena|sings|singer|dance|dancing|dancer)/,
	light: /^(radian|luminous|light|effulgen|splendor|splendour|shining|glow|brillian)/,
	moon: /^(moon|lunar)/,
	sun: /^(sun|solar)$/,
	fire: /^(fire|flame|blaz|agni)/,
	lotus: /^(lotus)/,
	water: /^(river|ocean|sea$|water|stream|flowing|ganges|ganga)/,
	mountain: /^(mountain|himalaya)/,
	serpent: /^(snake|serpent|cobra|kundalini|coiled)/,
	yoga: /^(yoga|yogi|yogic|chakra|siddhi|ascetic|austerit|meditat)/,
	liberation: /^(liberat|moksha|freedom)/,
	purity: /^(pure|purity|purif|holy|stainless|spotless)/,
	wealth: /^(wealth|prosper|fortune|abundan|riches)/,
	auspicious: /^(auspicious)/,
	protection: /^(protect|guardian|refuge|shelter)/,
	compassion: /^(compassion|mercy|merciful|kindness)/,
	"consort of Shiva": /^(shiva|rudra|consort|spouse|mahakala|bhairava|shankara|maheshwara)/,
	vishnu: /^(vishnu|narayan|hari$|krishna|kriishhna|rama$)/,
	lineage: /^(kula$|kaula|lineage|clan|family)/,
	motherhood: /^(mother|nurtur)/,
	sovereignty: /^(sovereign|queen|empress|ruler|royal)/,
	"eyes and gaze": /^(eye|eyes|eyed|gaze)$/,
	"arms and hands": /^(arms|armed|hands)$/,
	hair: /^(hair|tresses|locks)/,
	teeth: /^(teeth|fang)/,
	smile: /^(smil)/,
	weapons: /^(sword|trident|weapon|bow$|arrow|spear|noose|goad|archer)/,
	thunderbolt: /^(thunderbolt|vajra)/,
	worship: /^(worship|praise|adoration|adored)/,
	offering: /^(offering|sacrific|oblation|yagny)/,
	truth: /^(truth|satya)/,
	illusion: /^(illusion|delusion|maya$|enchant)/,
	pervading: /^(pervas|pervad|omnipresen|immanent|everywhere)/,
	courage: /^(hero|valiant|valor|courage|brave|warrior|battle|prowess)/,
	youth: /^(young|youth|maiden|girl|virgin)/,
	teaching: /^(teacher|guru|guide|scholar|disciple)/,
	stillness: /^(still|steadfast|immovable|unmoving|unwavering|firm|tranquil|serene|serenity|peace|calm)/,
	motion: /^(swift|moving|movement|trembl|restless|speed)/,
	eternity: /^(etern|immortal|deathless|undecaying|imperish)/,
	victory: /^(victor|triumph|invincib|unconquer)/,
	formless: /^(formless|attributeless)/,
	animals: /^(lion|tiger|elephant|jackal|swan|deer|bird|horse|boar)/,
	garland: /^(garland)/,
	red: /^(red|crimson|vermil|ruddy)$/,
	modesty: /^(modest|bashful|shy)/,
	jewels: /^(jewel|gem|pearl|diamond|rub(y|ies)|coral|crown|diadem|necklace|ornament)/,
	fragrance: /^(musk|camphor|sandalwood|kumkum|fragran|perfum|odor|scent)/,
	sleep: /^(sleep|slumber)/,
	suffering: /^(suffer|afflict|misery|miseries|misfortune|sorrow|hellish)/,
	creator: /^(creator|originator|womb)/,
	"features of her body": /^(nose|ears|waist|thigh|navel|abdomen|neck|brow|breast)/,
	earth: /^(earth|soil|vegetable|grain)/,
	secrecy: /^(hidden|secret|conceal)/,
	age: /^(ancient|elder$|seniority|primeval)/,
	patience: /^(patien|forbear|forgiv)/,
	stars: /^(star|starry|constellat)/,
};

// Words that describe nearly every name, and so say nothing about any two.
const COMMON = new Set(
	`a an the and or of in on at to by with from for as into upon beyond within through all every each any no not
	one who whose whom which that this these those it its is are be being been has have having her hers herself she he his
	him they their goddess devi divine maa ma embodying embodiment embodies embody embodied possessing symbolizing
	signifying representing revealing expressing goes also yet even very most more than both ever like such own itself
	great supreme beautiful power powerful essence nature universe world cosmic cosmos universal beings life
	bestows bestower grants granting giver granter gives giving brings bearing bears bearer adorned wearing endowed
	filled dwelling dwells dweller abides abode seated resides representing revealed manifest manifestation
	devotees sacred spiritual ultimate absolute existence reality creation true deep deeply profound force
	especially there when where up out over symbol sign aspect aspects bright wondrous first highest form forms formed`.split(/\s+/),
);

const SANSKRIT_COMMON = new Set("ca maha rupa rupini svarupini svarupa mayi sarva su sri priya tatha devi".split(" "));

function plain(text) {
	return String(text ?? "")
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.toLowerCase();
}

function stem(word) {
	return word
		.replace(/(ies)$/, "y")
		.replace(/(ingly|edly|ness|ing|ed|ous|es|s|ly)$/, "")
		.replace(/(.)\1$/, "$1");
}

function features({ meaning, iast }) {
	const found = new Map();
	const add = (key, weight) => found.set(key, Math.max(weight, found.get(key) ?? 0));
	// "The Serpent Goddess, embodying hidden wisdom": the name is about the
	// serpent; what follows the first comma is an aside.
	const [main, ...asides] = plain(meaning).split(/[,:;]/);
	for (const [text, share] of [[main, 1], [asides.join(" "), ASIDE_WEIGHT]]) {
		for (const word of text.split(/[^a-z]+/)) {
			if (word.length < 3 || COMMON.has(word)) continue;
			const themes = Object.keys(THEMES).filter((theme) => THEMES[theme].test(word));
			for (const theme of themes) add(`theme:${theme}`, THEME_WEIGHT * share);
			if (!themes.length) add(`word:${stem(word)}`, share);
		}
	}
	for (const word of plain(iast).split(/[^a-z]+/)) {
		if (word.length > 2 && !SANSKRIT_COMMON.has(word)) found.set(`sanskrit:${word.replace(/^kalika$/, "kali")}`, SANSKRIT_WEIGHT);
	}
	return found;
}

/**
 * Maps every page slug to the slugs of the pages closest in meaning, best first.
 * A page with fewer than MIN_RELATED good matches gets an empty list: showing
 * nothing is better than a forced link.
 */
export function relateNames(pages) {
	const rows = pages.map(features);
	const seenIn = new Map();
	for (const row of rows) for (const key of row.keys()) seenIn.set(key, (seenIn.get(key) ?? 0) + 1);

	const holders = new Map();
	rows.forEach((row, index) => {
		for (const [key, weight] of row) row.set(key, weight * Math.log(pages.length / seenIn.get(key)));
		const length = Math.hypot(...row.values()) || 1;
		for (const [key, weight] of row) {
			row.set(key, weight / length);
			if (!holders.has(key)) holders.set(key, []);
			holders.get(key).push(index);
		}
	});

	return new Map(
		pages.map((page, index) => {
			const scores = new Map();
			for (const [key, weight] of rows[index]) {
				for (const other of holders.get(key)) {
					// The pager already links the neighbours.
					if (Math.abs(other - index) <= 1) continue;
					scores.set(other, (scores.get(other) ?? 0) + weight * rows[other].get(key));
				}
			}
			const taken = new Set([page.devanagari]);
			const related = [];
			const ranked = [...scores].sort((a, b) => b[1] - a[1] || a[0] - b[0]);
			const cutoff = Math.max(MIN_SCORE, (ranked[0]?.[1] ?? 0) * MIN_SHARE_OF_BEST);
			for (const [other, score] of ranked) {
				if (score < cutoff || related.length === RELATED_LIMIT) break;
				if (taken.has(pages[other].devanagari)) continue;
				taken.add(pages[other].devanagari);
				related.push(pages[other].slug);
			}
			return [page.slug, related.length >= MIN_RELATED ? related : []];
		}),
	);
}
