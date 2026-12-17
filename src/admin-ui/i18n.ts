/**
 * Admin UI locale layer (fork addition).
 *
 * Upstream keeps the admin UI English-only by design; this fork adds a
 * Simplified Chinese UI on top of it. English stays the source text and the
 * default: every translated string is looked up by its English source sentence
 * in `zh-Hans.ts`, so an untranslated string falls back to English per key and
 * the test suite (which asserts English markup) is unaffected unless an
 * operator opts in.
 *
 * Opt in with the `ADMIN_LOCALE` env var, e.g. `ADMIN_LOCALE = "zh-Hans"` in
 * `wrangler.toml` `[vars]`. Any Simplified-Chinese tag (`zh`, `zh-CN`,
 * `zh-Hans`, `zh-SG`, `zh-MY`) selects `zh-Hans`; everything else stays
 * English. This is separate from `default_locale`, which is the reader-facing
 * widget / feed / email language.
 */
import { ZH_HANS } from "./zh-Hans";

export type AdminLocale = "en" | "zh-Hans";

export type AdminVars = Readonly<Record<string, string | number>>;

export type AdminT = {
	/** Translate an English source string, substituting `{name}` placeholders. */
	(source: string, vars?: AdminVars): string;
	/**
	 * Pick the singular/plural English source, then translate it. `{n}` is
	 * supplied automatically from `count`. Chinese has a single plural form, so
	 * the `other` string is the dictionary key in `zh-Hans.ts`.
	 */
	n(count: number, one: string, other: string, vars?: AdminVars): string;
	/**
	 * Translate a short English label whose wording is ambiguous on its own
	 * (e.g. "pending" as a comment status vs. a subscription status). Looks up
	 * the context-qualified key `"<context>|<source>"` first, then falls back to
	 * the plain `source` key and finally to the English source itself. The
	 * English output is always `source`.
	 */
	ctx(context: string, source: string, vars?: AdminVars): string;
};

const interpolate = (template: string, vars?: AdminVars): string => {
	if (!vars) return template;
	return template.replace(/\{(\w+)\}/g, (whole, name: string) =>
		name in vars ? String(vars[name]) : whole,
	);
};

// `zh`, `zh-Hans`, `zh-Hans-<subtag>…`, `zh-CN`, `zh-SG`, `zh-MY`. Traditional
// Chinese tags (`zh-Hant`, `zh-TW`, …) deliberately stay on English.
const SIMPLIFIED_TAG = /^zh(?:-hans(?:-[a-z0-9]+)*|-(?:cn|sg|my))?$/;

/** Normalise an `ADMIN_LOCALE` value to a supported admin locale. */
export const adminLocaleOf = (raw: unknown): AdminLocale => {
	if (typeof raw !== "string") return "en";
	const tag = raw.trim().toLowerCase().replace(/_/g, "-");
	if (!tag) return "en";
	return SIMPLIFIED_TAG.test(tag) ? "zh-Hans" : "en";
};

/** Build the translator for one admin locale. */
export const adminT = (locale: AdminLocale): AdminT => {
	const table = locale === "zh-Hans" ? ZH_HANS : null;
	const t = ((source: string, vars?: AdminVars): string =>
		interpolate(table?.[source] ?? source, vars)) as AdminT;
	t.n = (count: number, one: string, other: string, vars?: AdminVars): string => {
		if (table) return interpolate(table[other] ?? table[one] ?? other, { ...vars, n: count });
		return interpolate(count === 1 ? one : other, { ...vars, n: count });
	};
	t.ctx = (context: string, source: string, vars?: AdminVars): string =>
		interpolate(table?.[`${context}|${source}`] ?? table?.[source] ?? source, vars);
	return t;
};

/** English translator, for callers/tests that don't pass a locale. */
export const EN_ADMIN_T: AdminT = adminT("en");

/** Translator for a Worker env object (`ADMIN_LOCALE`). */
export const adminTFor = (
	env: { ADMIN_LOCALE?: unknown } | null | undefined,
): AdminT => adminT(adminLocaleOf(env?.ADMIN_LOCALE));

/** Locale for a Worker env object. */
export const adminLocaleFor = (
	env: { ADMIN_LOCALE?: unknown } | null | undefined,
): AdminLocale => adminLocaleOf(env?.ADMIN_LOCALE);
