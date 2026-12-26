import { createHash } from "node:crypto";

/** The picture shown when a name page is shared. Raise `design` with the design. */
export const SHARE_IMAGE = { width: 1000, height: 525, design: 1 };

/** Changes when a name's picture has to be drawn again. */
export const shareImageKey = ({ devanagari, iast }) =>
	createHash("sha256")
		.update([SHARE_IMAGE.design, devanagari, iast].join("|"))
		.digest("hex")
		.slice(0, 10);
