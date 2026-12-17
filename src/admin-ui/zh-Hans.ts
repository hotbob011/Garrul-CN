/**
 * Simplified Chinese strings for the admin UI (fork addition).
 *
 * Keys are the English source sentences exactly as written in the admin
 * templates (and the routes that hand messages to them). Values are the
 * Simplified Chinese translation. Placeholders such as `{n}`, `{name}` and
 * `{detail}` must be kept verbatim; tests check they match the key.
 *
 * A missing key falls back to English — partial translations are safe.
 *
 * Entries live in `zh-hans/` split by area so the files stay reviewable:
 *   core      — layout/navigation, dashboard, charts
 *   moderation — queue, comment detail, reply composer, moderator notes
 *   settings  — settings, users, subscriptions, audit, saved replies, controls
 *   ops       — operator tools, Telegram/Discord, webhooks, usage, route messages
 */
import { ZH_CORE } from "./zh-hans/core";
import { ZH_MODERATION } from "./zh-hans/moderation";
import { ZH_OPS } from "./zh-hans/ops";
import { ZH_SETTINGS } from "./zh-hans/settings";

export const ZH_HANS: Record<string, string> = {
	...ZH_CORE,
	...ZH_MODERATION,
	...ZH_SETTINGS,
	...ZH_OPS,
};
