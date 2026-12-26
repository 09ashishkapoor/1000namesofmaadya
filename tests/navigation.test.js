const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

function read(file) {
	return fs.readFileSync(path.join(__dirname, "..", file), "utf8");
}

/* ---------- the running head markup ---------- */

function testRunningHeadCarriesBrandNavAndControl() {
	const head = read("src/components/RunningHead.astro");
	assert.ok(head.includes('class="brand"'), "the running head carries the brand");
	assert.ok(head.includes('href="/"'), "the brand links home");
	assert.ok(head.includes('lang="sa"'), "the brand sets the Devanagari title");
	assert.ok(head.includes('nav aria-label="Site"'), "the site nav is labelled");
	["/names/", "/chant/", "/108-names-of-kali/", "/1008-names-of-kali/", "/kali-sahasranama-pdf/", "/kali-sahasranama-lyrics/", "/kali-sahasranama-benefits/", "/about/"].forEach(
		(href) => assert.ok(head.includes(`href: '${href}'`), `the running head keeps the ${href} link`),
	);
	const tools = read("src/components/ReadingTools.astro");
	assert.ok(head.includes("<ReadingTools />"), "the running head carries the reading controls");
	assert.ok(tools.includes("data-text-size"), "the reading controls include the text size");
	assert.ok(tools.includes("data-theme-toggle"), "the reading controls include night reading");
	assert.ok(tools.includes('aria-pressed="false"'), "the control starts unpressed");
	assert.ok(tools.includes('aria-label="Switch to night reading"'), "the control starts with the day label");
}

/* ---------- the shared control ---------- */

function loadTheme({ stored = null, systemDark = false } = {}) {
	const root = {
		attributes: {},
		getAttribute(name) {
			return this.attributes[name];
		},
		setAttribute(name, value) {
			this.attributes[name] = value;
		},
		removeAttribute(name) {
			delete this.attributes[name];
		},
	};

	const button = {
		attributes: {},
		label: null,
		children: { ".lbl": { textContent: "" } },
		setAttribute(name, value) {
			this.attributes[name] = value;
		},
		querySelector(selector) {
			return this.children[selector] || null;
		},
	};

	const sizeButton = {
		attributes: {},
		setAttribute(name, value) {
			this.attributes[name] = value;
		},
	};

	const listeners = {};
	const changeListeners = [];
	const store = new Map();
	if (stored !== null) store.set("pothi-theme", stored);

	const mediaQuery = {
		matches: systemDark,
		addEventListener(event, handler) {
			if (event === "change") changeListeners.push(handler);
		},
	};

	const context = {
		document: {
			documentElement: root,
			addEventListener(event, handler) {
				listeners[event] = handler;
			},
			dispatchEvent() {},
			querySelectorAll(selector) {
				return selector === "[data-text-size]" ? [sizeButton] : [button];
			},
			querySelector() {
				return null;
			},
		},
		window: {
			matchMedia() {
				return mediaQuery;
			},
		},
		localStorage: {
			getItem(key) {
				return store.has(key) ? store.get(key) : null;
			},
			setItem(key, value) {
				store.set(key, value);
			},
		},
		CustomEvent: class {},
		console: { log() {}, warn() {} },
	};
	context.global = context;
	context.globalThis = context;

	vm.runInNewContext(read("public/pothi-theme.js"), context, { filename: "pothi-theme.js" });

	function press(control, node) {
		listeners.click({
			target: {
				closest(selector) {
					return selector === control ? node : null;
				},
			},
		});
	}
	const click = () => press("[data-theme-toggle]", button);
	const clickSize = () => press("[data-text-size]", sizeButton);

	return { sizeButton, clickSize, root, button, store, changeListeners, mediaQuery, click };
}

function testControlStartsFromTheDayLabel() {
	const { button } = loadTheme();
	assert.strictEqual(button.attributes["aria-pressed"], "false");
	assert.strictEqual(button.attributes["aria-label"], "Switch to night reading");
	assert.strictEqual(button.children[".lbl"].textContent, "Night");
}

function testTextSizeStepsRoundAndPersists() {
	const theme = loadTheme();
	const steps = [];
	for (let i = 0; i < 3; i += 1) {
		theme.clickSize();
		steps.push([theme.root.attributes["data-text"], theme.store.get("pothi-text")]);
	}
	assert.deepStrictEqual(steps, [["large", "large"], ["larger", "larger"], [undefined, "standard"]]);
	assert.strictEqual(theme.sizeButton.attributes["aria-label"], "Text size: standard. Make larger");
	assert.strictEqual(theme.root.attributes["data-theme"], undefined, "text size leaves night reading alone");
}

function testControlTogglesAndPersists() {
	const theme = loadTheme();
	theme.click();
	assert.strictEqual(theme.root.attributes["data-theme"], "night", "a click switches to night");
	assert.strictEqual(theme.store.get("pothi-theme"), "night", "the choice is remembered");
	assert.strictEqual(theme.button.attributes["aria-pressed"], "true");
	assert.strictEqual(theme.button.attributes["aria-label"], "Switch to day reading");
	assert.strictEqual(theme.button.children[".lbl"].textContent, "Day");

	theme.click();
	assert.strictEqual(theme.root.attributes["data-theme"], undefined, "a second click returns to day");
	assert.strictEqual(theme.store.get("pothi-theme"), "day");
}

function testControlFollowsTheSystemUntilAnExplicitChoice() {
	const theme = loadTheme({ systemDark: false });
	assert.strictEqual(theme.changeListeners.length, 1, "the control listens for system changes");
	theme.mediaQuery.matches = true;
	theme.changeListeners[0]({ matches: true });
	assert.strictEqual(theme.root.attributes["data-theme"], "night", "an unset preference follows the system");
	assert.strictEqual(theme.store.get("pothi-theme"), undefined, "following the system does not write a preference");

	const chosen = loadTheme({ stored: "day", systemDark: true });
	chosen.changeListeners[0]({ matches: true });
	assert.strictEqual(chosen.root.attributes["data-theme"], undefined, "an explicit choice wins over the system");
}

/* ---------- the pre-paint script ---------- */

function testPrePaintScriptRunsBeforeBody() {
	["src/layouts/ReferenceLayout.astro", "src/pages/index.astro"].forEach((file) => {
		const source = read(file);
		const headEnd = source.indexOf("</head>");
		const script = source.indexOf("<PrePaint />");
		const body = source.indexOf("<body>");
		assert.ok(script !== -1, `${file} applies the stored theme inline`);
		assert.ok(script < headEnd, `${file} applies the stored theme inside <head>`);
		assert.ok(script < body, `${file} applies the stored theme before the body paints`);
	});
}

testRunningHeadCarriesBrandNavAndControl();
testControlStartsFromTheDayLabel();
testControlTogglesAndPersists();
testTextSizeStepsRoundAndPersists();
testControlFollowsTheSystemUntilAnExplicitChoice();
testPrePaintScriptRunsBeforeBody();

console.log("navigation.js regression tests passed");
