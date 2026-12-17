import type { Bindings } from "../../index";
import type {
	ResolvedFlags,
	ResolvedNumbers,
	ResolvedStrings,
	ResolvedTexts,
} from "../../lib/settings";
import { escapeHtml } from "../escape";
import { adminT, type AdminLocale } from "../i18n";

export const spamSummary = (
	env: Bindings,
	flags: ResolvedFlags,
	numbers: ResolvedNumbers,
	strings: ResolvedStrings,
	texts: ResolvedTexts,
	locale: AdminLocale = "en",
): string => {
	const t = adminT(locale);
	// Match the same gating evaluateSpam uses at runtime, otherwise the
	// dashboard would claim a layer is active when it isn't (honeypot timing
	// without SPAM_FORM_TS_SECRET, or a disabled link threshold).
	//
	// The three heuristic dials come from the resolved settings, not raw env, so
	// this line reflects an admin's Settings-page override rather than the
	// deploy-time value it replaced. The provider and its credentials stay env;
	// the spam_provider_enabled setting can only pause it.
	// A decisions provider with no key skips every check, so say so here.
	const decisionsKey = env.SPAM_DECISIONS_API_KEY ? "" : `, ${t("no key")}`;
	const provider = !env.SPAM_PROVIDER
		? t("off")
		: !flags.spam_provider_enabled
			? t("{provider}, paused", { provider: env.SPAM_PROVIDER })
			: env.SPAM_PROVIDER === "workers-ai"
				? `workers-ai(${strings.spam_ai_model}, ≥${numbers.spam_ai_threshold}%)`
				: env.SPAM_PROVIDER === "decisions"
					? `decisions(${texts.spam_decisions_model || t("no model")}, ≥${numbers.spam_ai_threshold}%${decisionsKey})`
					: env.SPAM_PROVIDER;
	const heuristics: string[] = [];
	const minMs = numbers.spam_honeypot_min_ms;
	if (minMs > 0 && env.SPAM_FORM_TS_SECRET) {
		heuristics.push(`honeypot-timing(${minMs}ms)`);
	}
	const linkThreshold = numbers.spam_link_threshold;
	if (linkThreshold >= 0) {
		heuristics.push(`link-threshold(>${linkThreshold})`);
	}
	if (flags.spam_first_comment_moderate) {
		heuristics.push("first-comment-moderation");
	}
	const heuristicsLabel =
		heuristics.length > 0 ? heuristics.join(", ") : t("none");
	return `${t("provider=")}<code>${escapeHtml(provider)}</code> · ${t("heuristics=")}<code>${escapeHtml(heuristicsLabel)}</code>`;
};
