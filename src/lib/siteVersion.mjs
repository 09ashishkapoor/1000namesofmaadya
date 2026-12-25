import { readFileSync } from "node:fs";
import { join } from "node:path";

const { version, buildDate } = JSON.parse(
	readFileSync(join(process.cwd(), "public", "version.json"), "utf8"),
);

/** The version in public/version.json, bumped on every commit. */
export const siteVersion = version || "1.0";

// Browsers keep these files for an hour, so a new version needs a new URL.
export const assetVersion = encodeURIComponent(siteVersion);
export const assetUrl = (path) => `${path}?v=${assetVersion}`;

// The date the edition was built, not the day a page was compiled: the footer
// should not claim every page changed on every deploy.
export const lastUpdatedDisplay = new Intl.DateTimeFormat("en-US", {
	year: "numeric",
	month: "long",
	day: "numeric",
	timeZone: "UTC",
}).format(new Date(`${buildDate || "2026-01-01"}T00:00:00Z`));
