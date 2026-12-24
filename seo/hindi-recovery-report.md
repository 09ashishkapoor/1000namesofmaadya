# Hindi text recovery report

**Date:** 2026-12-24 · **Plan:** [`hindi-plan.md`](hindi-plan.md) · **Issue:** [#6](https://github.com/09ashishkapoor/1000namesofmaadya/issues/6)

## Result

| | Count |
|---|---|
| Names | 1,072 |
| One-line meanings | 1,072 (1,069 recovered, 3 written new) |
| Full notes recovered | 1,069 |
| Notes to write | 3 (names 135, 335 and 975) |

The text is in `src/data/hindi/`, one file per 100 names.
Each entry has the name's number, its one-line `meaning`, the `english` line that meaning follows, and its full `note`.
The Devanagari spelling is not repeated there: it comes from `src/data/name-mapping.json`, as it does for the English pages.
Nothing is published yet, because no page reads these files.

## Where it came from

The source is `public/data_chunk_1.json` to `data_chunk_6.json` at `98a786d^`, the last version of the site with both languages.
It was already keyed by name number, so the 22,000-line text file named in the plan did not need parsing.
An older copy at `7eb337d^` is the same except for names 629, 633 and 634, which were corrected later.
The notes are unchanged, apart from spaces at line ends.
The one-line meanings were then corrected to follow the English, as described below.

## What was checked

- Every number from 1 to 1072 appears once.
- The Hindi name was compared with the site's Devanagari for all 1,072 names. Only 740 differs widely, and its text is about the right name.
- No note is cut off, and none has broken characters or markup. The shortest is about 2,000 characters and the typical one about 3,900.
- All the one-line meanings were read against the current English.
- Large parts of three notes (115, 611 and 1003) were read, plus the openings of eight more. They fit their names, except for 135 and 975 below.
- The name each note opens with was compared with its own name. Only 335 was about a different name.

The notes have not had a full proofreading. Most of them have not been read by a person since recovery.

`tests/hindi.test.js` keeps the count, order and completeness from slipping.

## 1. The one-line meanings follow the English

The owner decided on 2026-12-24 that the Hindi meanings follow the English meanings.
131 lines were changed: 2, 8, 14, 21, 29, 36, 55, 64, 110, 132, 135, 136, 143, 154, 161, 164, 168, 177, 263, 266, 267, 285, 297, 299, 301, 310, 331, 335, 340, 359, 377, 386, 414, 422, 427, 446, 451, 454, 455, 457, 479, 490, 497, 504, 532, 557, 560, 561, 571, 584, 611, 612, 622, 631, 632, 633, 642, 647, 651, 659, 670, 677, 679, 685, 694, 765, 767, 771, 773, 774, 778, 785, 804, 811, 812, 817, 822, 825, 832, 841, 849, 850, 858, 864, 868, 870, 884, 887, 892, 900, 903, 904, 928, 930, 934, 936, 945, 955, 959, 960, 970, 971, 974, 975, 979, 995, 996, 997, 998, 999, 1000, 1001, 1002, 1003, 1004, 1005, 1006, 1007, 1008, 1009, 1010, 1011, 1012, 1028, 1030, 1031, 1032, 1040, 1051, 1067, 1072.

- Lines that said something different from the English were rewritten.
- Repeated names used to share one Hindi line. Each now follows the English for its own position.
- शुक्र is the creative essence. It is the planet or Shukracharya only where the English says so: 985, 986, 987, 990, 991, 997, 1002 and 1003.
- Harsh or broken wording, repeated words and choices joined by a slash were cleaned up.
- 335, 975 and 998 had no usable line and were written new.

Eight names have a different usual reading in Sanskrit: 37, 38, 266, 286, 791, 800, 881 and 893.
The English is kept as it is, and the Hindi follows it.

The English and Hindi drifted apart because the English was edited after the Hindi was written.
`tests/hindi.test.js` now fails when a name's English line changes and its Hindi has not been looked at again.

- [ ] A Hindi reader checks the changed lines before the first pages go live.

## 2. Notes to write

These are left empty so that the wrong text cannot be published by mistake.

- [ ] **135 श्यामला.** The old text was the note for the next name, 136 श्यामा.
- [ ] **335 श्री.** The old text was about 779, श्रीमत् त्रिपुरा सुंदरी.
- [ ] **975 मोक्ष.** The old text was the note for the next name, 976 मोक्षार्थ-प्रकाशिनी.

## 3. Notes that still disagree with the English

Only the one-line meanings were aligned. The full notes keep their old text.

- [ ] **Shukra.** The notes for 995, 1001, 1003, 1004, 1005, 1006, 1008, 1009 and 1011 read it as the planet Venus.
  Some of them also promise relief from planetary troubles, which goes against the site's rule that claims stay devotional.
- [ ] **Repeated names.** They still share one note. It matters most for डाकिनी (187, 263 and 817).
- [ ] The other notes need to be read against the English before they are published.

## 4. Spelling

The pages will use the site's Devanagari, so nothing needs fixing for the first pages.
Some notes use a different spelling in their text, which matters when the full notes are published:
7, 18, 345, 442, 525, 676, 677, 740, 760, 843, 853 and 953.

- [ ] **740:** the note has कुमारी सेवक'आलय, while the site has सेवकालय without कुमारी. Confirm which is intended.
- [ ] **760:** the note has परमेश्वरी, while the site has परमेशानी. Confirm which is intended.

## 5. English inside the Hindi notes

About a third of the lines carry an English translation in brackets, mostly in headings, such as "दार्शनिक गहराई (Philosophical Depth)".
The pages can hide these without changing the text.

- [ ] Decide before the full notes are published. The first pages use only the one-line meanings, which have no English.
