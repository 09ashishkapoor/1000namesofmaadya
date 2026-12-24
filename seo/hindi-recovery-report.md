# Hindi text recovery report

**Date:** 2026-12-24 · **Plan:** [`hindi-plan.md`](hindi-plan.md) · **Issue:** [#6](https://github.com/09ashishkapoor/1000namesofmaadya/issues/6)

## Result

| | Count |
|---|---|
| Names | 1,072 |
| One-line meanings recovered | 1,070 |
| Full notes recovered | 1,070 |
| Meanings to write | 2 (names 975 and 998) |
| Notes to write | 2 (names 135 and 975) |

The text is in `src/data/hindi/`, one file per 100 names.
Each entry has the name's number, its one-line `meaning` and its full `note`.
The Devanagari spelling is not repeated there: it comes from `src/data/name-mapping.json`, as it does for the English pages.
Nothing is published yet, because no page reads these files.

## Where it came from

The source is `public/data_chunk_1.json` to `data_chunk_6.json` at `98a786d^`, the last version of the site with both languages.
It was already keyed by name number, so the 22,000-line text file named in the plan did not need parsing.
An older copy at `7eb337d^` is the same except for names 629, 633 and 634, which were corrected later.
The words are unchanged. Only spaces at line ends were removed.

## What was checked

- Every number from 1 to 1072 appears once.
- The Hindi name was compared with the site's Devanagari for all 1,072 names. Only 740 differs widely, and its text is about the right name.
- No note is cut off, and none has broken characters or markup. The shortest is about 2,000 characters and the typical one about 3,900.
- 60 random one-line meanings were read against the current English. Two did not match, and both are listed below.
- Large parts of three notes (115, 611 and 1003) were read, plus the openings of eight more. They fit their names, except for 135 and 975 below.

This is not a full proofreading. Most of the 1,072 notes have not been read by a person since recovery.

`tests/hindi.test.js` keeps the count, order and completeness from slipping.

## 1. Missing text

These are left empty so that they cannot be published by mistake.
The suggestions are drafts based on the current English, for the owner to approve or rewrite.

- [ ] **998 महा-शुक्र, meaning.** The old text was a failure message: "अर्थ प्राप्त करने में असमर्थ।"
  Suggested: महान सार, परम प्राणशक्ति और सृजन का मूल तत्त्व।
- [ ] **975 मोक्ष, meaning.** The old text belonged to the next name, 976 मोक्षार्थ-प्रकाशिनी.
  Suggested: मोक्ष और आध्यात्मिक मुक्ति प्रदान करने वाली देवी।
- [ ] **975 मोक्ष, note.** Same cause. It needs its own note.
- [ ] **135 श्यामला, note.** The old text was the note for the next name, 136 श्यामा.
  Its meaning is right for 135, but 136 has the same line, so 136 may need its own.

## 2. Meanings that say something different from the English

The Hindi is kept as it was. Tick a line once it is corrected, or once you decide it is right.

- [ ] **611 देव्युदरा.** The Hindi says she lives in the belly of the universe. The English, and the Hindi note, say the universe is within her.
  Suggested: वह देवी जिनके उदर में संपूर्ण ब्रह्मांड समाया है।
- [ ] **868 लिंग प्रिया.** The Hindi says she is Shiva's beloved. The English says the Linga is dear to her.
  Suggested: वह देवी जिन्हें शिव के सृजन-तत्त्व का प्रतीक लिंग प्रिय है।
- [ ] **903 स्वयंभू कुसुम प्रिया.** The Hindi says she is dear to the creative energy. The English says she loves the self-born flower.
  Suggested: वह देवी जिन्हें आदिम सृजन-शक्ति का स्वयंभू पुष्प प्रिय है।
- [ ] **904.** The Hindi reads "self-born" as Brahma and his creation. The English reads it as the self-born flower.
- [ ] **936.** The Hindi says she worships the self-born support. The English says she supports those who worship.
  Suggested: स्वयंभू देवी, जो स्तुति और उपासना करने वालों का आधार हैं।
- [ ] **1028 रक्त कंदरा वंदिता.** The Hindi says she is worshipped by one who lives in the cave of blood. The English says she is adored from the cave.
- [ ] **1040.** The Hindi says all beings are worshipped through her. The English says she is everything to those who offer her their life-force.
  Suggested: वह देवी जो उन उपासकों का सर्वस्व हैं, जो उन्हें अपने प्राण तक अर्पित कर देते हैं।

## 3. One decision: what Shukra means in names 979 to 1012

The current English mostly reads शुक्र as the vital creative essence.
The Hindi often reads it as the planet Venus, in the meaning and in the note.

- **Clear conflict:** 995, 1001, 1003, 1004, 1005, 1006, 1008, 1009, 1011. Name 997 is close to one.
- **Both languages mention Venus or Shukracharya:** 985, 986, 987, 990, 991, 1002.

- [ ] Decide which reading the Hindi should follow. If it is the English one, the ten names in the first line need new meanings and notes.

Some of the Venus notes also promise relief from planetary troubles. Compare them with the site's rule that claims stay devotional.

## 4. Repeated names share one text

32 names appear more than once in the Sahasranama, and every repeat has the same Hindi meaning and note.
The English gives each position its own.
This is fine for the first pages. It matters most for **डाकिनी** (187, 263 and 817), where the English meanings really differ.

- [ ] Decide whether 263 and 817 need their own Hindi text.

## 5. Spelling

The pages will use the site's Devanagari, so nothing needs fixing for the first pages.
Some notes use a different spelling in their text, which matters when the full notes are published:
7, 18, 345, 442, 525, 676, 677, 740, 760, 843, 853 and 953.

- [ ] **740:** the Hindi has कुमारी सेवक'आलय, while the site has सेवकालय without कुमारी. Confirm which is intended.
- [ ] **760:** the Hindi has परमेश्वरी, while the site has परमेशानी. Confirm which is intended.

## 6. English inside the Hindi notes

About a third of the lines carry an English translation in brackets, mostly in headings, such as "दार्शनिक गहराई (Philosophical Depth)".
The pages can hide these without changing the text.

- [ ] Decide before the full notes are published. The first pages use only the one-line meanings, which have no English.
