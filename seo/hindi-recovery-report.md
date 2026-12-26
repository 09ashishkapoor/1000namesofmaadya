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
- The Hindi name was compared with the site's Devanagari for all 1,072 names. Only 740 differed widely, and it has since been corrected on the site.
- No note is cut off, and none has broken characters or markup. The shortest is about 2,000 characters and the typical one about 3,900.
- All the one-line meanings were read against the current English.
- Large parts of three notes (115, 611 and 1003) were read, plus the openings of eight more. They fit their names, except for 135 and 975 below.
- The name each note opens with was compared with its own name. Only 335 was about a different name.

The notes have not had a full proofreading. Most of them have not been read by a person since recovery.

`tests/hindi.test.js` keeps the count, order and completeness from slipping.

## 1. The one-line meanings follow the English

The owner decided on 2026-12-24 that the Hindi meanings follow the English meanings.
336 lines were changed, in two readings on 2026-12-24 and 2026-12-25: 2, 3, 7, 8, 10, 11, 14, 15, 21, 27, 29, 35, 36, 38, 39, 40, 42, 44, 51, 55, 58, 62, 64, 74, 77, 85, 90, 91, 93, 97, 98, 102, 110, 113, 114, 115, 132, 135, 136, 138, 141, 142, 143, 154, 157, 158, 160, 161, 162, 164, 168, 171, 172, 177, 185, 190, 191, 193, 200, 204, 205, 207, 208, 213, 215, 258, 263, 264, 266, 267, 274, 281, 285, 297, 299, 301, 309, 310, 311, 318, 325, 329, 331, 332, 335, 336, 337, 340, 342, 349, 350, 352, 356, 359, 363, 369, 377, 378, 381, 386, 388, 396, 401, 403, 407, 412, 413, 414, 416, 417, 422, 424, 427, 428, 446, 450, 451, 454, 455, 457, 466, 467, 479, 485, 487, 488, 489, 490, 492, 496, 497, 500, 504, 509, 528, 532, 551, 557, 560, 561, 564, 571, 584, 585, 590, 596, 600, 602, 605, 611, 612, 613, 620, 621, 622, 627, 629, 631, 632, 633, 634, 636, 642, 647, 649, 651, 652, 657, 659, 661, 664, 665, 667, 669, 670, 673, 677, 679, 685, 686, 691, 692, 693, 694, 696, 697, 698, 699, 707, 717, 719, 722, 729, 742, 744, 746, 747, 753, 754, 756, 757, 762, 765, 766, 767, 770, 771, 773, 774, 775, 776, 778, 785, 786, 791, 796, 804, 808, 809, 810, 811, 812, 815, 816, 817, 819, 822, 825, 826, 827, 830, 832, 833, 834, 841, 844, 847, 849, 850, 851, 858, 859, 864, 868, 870, 875, 876, 878, 879, 883, 884, 886, 887, 888, 889, 892, 898, 899, 900, 901, 902, 903, 904, 907, 908, 910, 911, 912, 917, 922, 924, 925, 926, 928, 930, 934, 935, 936, 937, 945, 952, 954, 955, 959, 960, 963, 966, 970, 971, 974, 975, 976, 977, 978, 979, 984, 988, 993, 995, 996, 997, 998, 999, 1000, 1001, 1002, 1003, 1004, 1005, 1006, 1007, 1008, 1009, 1010, 1011, 1012, 1013, 1014, 1022, 1023, 1027, 1028, 1029, 1030, 1031, 1032, 1034, 1035, 1040, 1041, 1051, 1061, 1063, 1067, 1070, 1072.

- Lines that said something different from the English were rewritten.
- The second reading removed what the English does not say, added what had been left out, and fixed the grammar.
- Repeated names used to share one Hindi line. Each now follows the English for its own position.
- शुक्र is the creative essence, written सृजन-तत्त्व, also where the English says "vital essence" or "seminal essence". It is the planet or Shukracharya only where the English says so: 985, 986, 987, 990, 991, 997, 1002 and 1003.
- Menstrual blood is रजस्राव throughout: 888, 892 and 907.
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
7, 18, 345, 442, 525, 676, 677, 740, 843, 853 and 953.

The owner settled two spellings on 2026-12-25, and the site now uses them:

- [x] **740** is कुमारी सेवकालय. The page moved from `/names/sevakalaya/` to `/names/kumari-sevakalaya/`, with a redirect.
- [x] **760** is परमेश्वरी. The English spelling and the page address stay Parameshani, because the English note explains that word.

## 5. English inside the Hindi notes

About a third of the lines carry an English translation in brackets, mostly in headings, such as "दार्शनिक गहराई (Philosophical Depth)".
The pages can hide these without changing the text.

- [ ] Decide before the full notes are published. The first pages use only the one-line meanings, which have no English.
