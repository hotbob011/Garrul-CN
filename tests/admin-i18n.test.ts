/**
 * Admin UI locale layer (fork addition).
 *
 * The admin UI stays English by default — the rest of the suite asserts
 * English markup — so the properties worth pinning here are: `ADMIN_LOCALE`
 * only ever selects a supported locale, English output is unchanged, the
 * Chinese dictionary keeps placeholders intact, and every literal `t("…")`
 * call in the admin sources has a dictionary entry (catches a string that was
 * wrapped in `t()` but forgotten in the dictionary).
 */
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import {
	adminLocaleFor,
	adminLocaleOf,
	adminT,
	adminTFor,
} from "../src/admin-ui/i18n";
import { ZH_HANS } from "../src/admin-ui/zh-Hans";

const ROOT = join(__dirname, "..", "src");

const sourceFiles = (dir: string): string[] =>
	readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) return sourceFiles(path);
		return entry.isFile() && entry.name.endsWith(".ts") ? [path] : [];
	});

/** Files that hold dictionary data, not call sites. */
const isDictionaryFile = (path: string): boolean => {
	const rel = relative(ROOT, path).replaceAll("\\", "/");
	return (
		rel.startsWith("admin-ui/zh-hans/") ||
		rel === "admin-ui/zh-Hans.ts" ||
		rel === "admin-ui/i18n.ts"
	);
};

const ADMIN_SOURCES = [
	...sourceFiles(join(ROOT, "admin-ui")),
	...sourceFiles(join(ROOT, "routes", "admin")),
	join(ROOT, "routes", "admin-owner.ts"),
].filter((path) => !isDictionaryFile(path));

const unescape = (raw: string, quote: string): string =>
	raw
		.replace(new RegExp(`\\\\${quote}`, "g"), quote)
		.replace(/\\\\/g, "\\")
		.replace(/\\n/g, "\n")
		.replace(/\\t/g, "\t");

/**
 * Literal keys passed to `t("…")` / `t('…')`, `t.n(n, "one", "other")` and
 * `t.ctx("context", "…")` (stored as the context-qualified `context|source`).
 */
const literalKeys = (source: string): string[] => {
	const keys: string[] = [];
	const call = /\bt\(\s*(")((?:[^"\\]|\\.)*)"/g;
	for (const m of source.matchAll(call)) keys.push(unescape(m[2] ?? "", '"'));
	const single = /\bt\(\s*(')((?:[^'\\]|\\.)*)'/g;
	for (const m of source.matchAll(single)) keys.push(unescape(m[2] ?? "", "'"));
	const plural = /\bt\.n\(\s*[^,]+,\s*"(?:[^"\\]|\\.)*"\s*,\s*"((?:[^"\\]|\\.)*)"/g;
	for (const m of source.matchAll(plural)) keys.push(unescape(m[1] ?? "", '"'));
	const ctxDouble = /\bt\.ctx\(\s*"((?:[^"\\]|\\.)*)"\s*,\s*"((?:[^"\\]|\\.)*)"/g;
	for (const m of source.matchAll(ctxDouble))
		keys.push(`${unescape(m[1] ?? "", '"')}|${unescape(m[2] ?? "", '"')}`);
	const ctxSingle = /\bt\.ctx\(\s*'((?:[^'\\]|\\.)*)'\s*,\s*'((?:[^'\\]|\\.)*)'/g;
	for (const m of source.matchAll(ctxSingle))
		keys.push(`${unescape(m[1] ?? "", "'")}|${unescape(m[2] ?? "", "'")}`);
	return keys;
};

const placeholders = (s: string): string[] =>
	[...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1] ?? "").sort();

describe("adminLocaleOf", () => {
	it("defaults to English for missing or unrecognised values", () => {
		for (const raw of [undefined, null, "", "  ", "en", "en-US", "de", "fr", "xx", 42, {}]) {
			expect(adminLocaleOf(raw), String(raw)).toBe("en");
		}
	});

	it("maps Simplified Chinese tags to zh-Hans", () => {
		for (const raw of [
			"zh-Hans",
			"zh-hans",
			"zh",
			"zh-CN",
			"zh-cn",
			"zh_CN",
			"zh-SG",
			"zh-MY",
			"zh-Hans-CN",
			"ZH-HANS",
			"  zh-CN  ",
		]) {
			expect(adminLocaleOf(raw), String(raw)).toBe("zh-Hans");
		}
	});

	it("leaves Traditional Chinese on English (no zh-Hant admin table ships)", () => {
		for (const raw of ["zh-Hant", "zh-TW", "zh-HK", "zh-MO"]) {
			expect(adminLocaleOf(raw), raw).toBe("en");
		}
	});
});

describe("adminT", () => {
	it("returns the English source unchanged by default", () => {
		const t = adminT("en");
		expect(t("Dashboard")).toBe("Dashboard");
		expect(t("Review {n} pending comment(s)", { n: 3 })).toBe(
			"Review 3 pending comment(s)",
		);
	});

	it("pluralises English through t.n", () => {
		const t = adminT("en");
		expect(t.n(1, "{n} reply", "{n} replies")).toBe("1 reply");
		expect(t.n(2, "{n} reply", "{n} replies")).toBe("2 replies");
	});

	it("translates known keys and falls back to English per key", () => {
		const t = adminT("zh-Hans");
		expect(t("Dashboard")).toBe("仪表盘");
		expect(t("Settings")).toBe("设置");
		expect(t("Untranslated source sentence")).toBe("Untranslated source sentence");
	});

	it("interpolates placeholders in Chinese", () => {
		const t = adminT("zh-Hans");
		expect(t("Review {n} pending comment(s)", { n: 4 })).toContain("4");
	});

	it("uses the plural `other` key for Chinese in t.n", () => {
		const t = adminT("zh-Hans");
		expect(t.n(1, "…and {n} more domain", "…and {n} more domains")).toBe(
			"……另有 1 个域名",
		);
		expect(t.n(5, "…and {n} more domain", "…and {n} more domains")).toBe(
			"……另有 5 个域名",
		);
	});

	it("disambiguates a shared English source through t.ctx", () => {
		const en = adminT("en");
		expect(en.ctx("subscription", "pending")).toBe("pending");
		const zh = adminT("zh-Hans");
		expect(zh("pending")).toBe("待审核");
		expect(zh.ctx("subscription", "pending")).toBe("待确认");
		// Unknown context falls back to the plain key, then to English.
		expect(zh.ctx("nowhere", "pending")).toBe("待审核");
		expect(zh.ctx("nowhere", "Untranslated source sentence")).toBe(
			"Untranslated source sentence",
		);
	});

	it("resolves the translator from an env object", () => {
		expect(adminLocaleFor({ ADMIN_LOCALE: "zh-CN" })).toBe("zh-Hans");
		expect(adminLocaleFor({})).toBe("en");
		expect(adminTFor({ ADMIN_LOCALE: "zh-Hans" })("Dashboard")).toBe("仪表盘");
		expect(adminTFor(undefined)("Dashboard")).toBe("Dashboard");
	});
});

describe("zh-Hans admin dictionary", () => {
	it("has a non-empty translation for every key", () => {
		for (const [key, value] of Object.entries(ZH_HANS)) {
			expect(value.trim(), key).not.toBe("");
		}
	});

	it("keeps every placeholder from the English key", () => {
		for (const [key, value] of Object.entries(ZH_HANS)) {
			expect(placeholders(value), key).toEqual(placeholders(key));
		}
	});

	it("covers every literal t()/t.n() call in the admin sources", () => {
		const missing = new Set<string>();
		for (const path of ADMIN_SOURCES) {
			const source = readFileSync(path, "utf8");
			for (const key of literalKeys(source)) {
				if (!(key in ZH_HANS)) missing.add(`${relative(ROOT, path)}: ${key}`);
			}
		}
		expect([...missing]).toEqual([]);
	});
});
