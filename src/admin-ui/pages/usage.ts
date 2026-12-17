/**
 * Cloudflare usage dashboard — renders today's Workers / D1 / KV / Workers AI usage
 * against the free-tier ceilings. Two render modes:
 *
 *   renderUsageSetup()    — token absent. Shows the wrangler secret put
 *                           commands and the required token scopes.
 *   renderUsageDashboard() — token present. Shows four usage panels,
 *                           each with its own success/error state.
 *
 * Chart strategy: each panel emits a tiny inline SVG bar with the
 * free-tier ceiling drawn as a vertical line. No JS chart library —
 * keeps the admin bundle thin and the page renderable without
 * client-side execution.
 */
import { escapeHtml } from "../escape";
import type { Panel, UsageSnapshot } from "../../lib/cf-usage";
import type { CommentsByHostRow } from "../../db/queries";
import { adminT, type AdminLocale, type AdminT } from "../i18n";

// Free-tier limits as of 2026-05. Update alongside Cloudflare's docs.
const LIMITS = {
	workers_requests_per_day: 100_000,
	d1_reads_per_day: 5_000_000,
	d1_writes_per_day: 100_000,
	d1_storage_bytes: 5 * 1024 * 1024 * 1024,
	kv_reads_per_day: 100_000,
	kv_writes_per_day: 1_000,
	ai_neurons_per_day: 10_000,
} as const;

const fmt = (n: number, locale: AdminLocale = "en"): string =>
	n.toLocaleString(locale === "zh-Hans" ? "zh-CN" : "en-US");

const pct = (used: number, ceiling: number): number =>
	ceiling === 0 ? 0 : Math.min(100, (used / ceiling) * 100);

const barColor = (p: number): string =>
	p >= 90 ? "var(--bad)" : p >= 75 ? "var(--warn)" : "var(--ok)";

// Single-bar SVG with the ceiling tick. Width is fluid via viewBox so
// it scales inside the card.
const usageBar = (
	used: number,
	ceiling: number,
	label: string,
	t: AdminT,
	locale: AdminLocale,
): string => {
	const p = pct(used, ceiling);
	const c = barColor(p);
	return `
<div class="usage-row">
  <div class="usage-label">
    <strong>${escapeHtml(label)}</strong>
    <span class="muted">${fmt(used, locale)} / ${fmt(ceiling, locale)}</span>
  </div>
  <svg viewBox="0 0 200 14" preserveAspectRatio="none"
       style="width:100%;height:14px;background:var(--surface-2);border-radius:3px"
       role="img" aria-label="${escapeHtml(`${label}: ${p.toFixed(1)}%`)}">
    <rect x="0" y="0" width="${p * 2}" height="14" fill="${c}"/>
  </svg>
  <div class="muted" style="font-size:0.75rem">${t("{pct}% of free-tier ceiling", { pct: p.toFixed(1) })}</div>
</div>`;
};

const panelError = (label: string, err: string, t: AdminT): string => `
<div class="card">
  <h3 style="margin-top:0">${escapeHtml(label)}</h3>
  <p class="muted">${t("Couldn't fetch this metric:")} <code>${escapeHtml(err)}</code></p>
</div>`;

const workersPanel = (
	w: Panel<{ today: number; last30d: number }>,
	t: AdminT,
	locale: AdminLocale,
): string => {
	if (!w.ok) return panelError(t("Workers"), w.error, t);
	return `
<div class="card">
  <h3 style="margin-top:0">${t("Workers requests")}</h3>
  ${usageBar(w.data.today, LIMITS.workers_requests_per_day, t("Today"), t, locale)}
  <p class="muted" style="margin-top:0.6rem">
    ${t("Last 30 days: {n} total requests.", { n: `<strong>${fmt(w.data.last30d, locale)}</strong>` })}
  </p>
</div>`;
};

const d1Panel = (
	d: Panel<{
		reads_today: number;
		writes_today: number;
		storage_bytes: number | null;
	}>,
	t: AdminT,
	locale: AdminLocale,
): string => {
	if (!d.ok) return panelError(t("D1"), d.error, t);
	return `
<div class="card">
  <h3 style="margin-top:0">${t("D1 database")}</h3>
  ${usageBar(d.data.reads_today, LIMITS.d1_reads_per_day, t("Row reads (today)"), t, locale)}
  ${usageBar(d.data.writes_today, LIMITS.d1_writes_per_day, t("Row writes (today)"), t, locale)}
  <p class="muted" style="font-size:0.8rem;margin-top:0.6rem">
    ${t("Storage size is not exposed via the analytics API — check the {link} for current consumption (free-tier ceiling: {gb} GB).", {
			link: `<a href="https://dash.cloudflare.com" target="_blank" rel="noopener">${t("Cloudflare dashboard")}</a>`,
			gb: fmt(LIMITS.d1_storage_bytes / 1024 / 1024 / 1024, locale),
		})}
  </p>
</div>`;
};

const kvPanel = (
	k: Panel<{
		reads_today: number;
		writes_today: number;
		storage_bytes: number | null;
	}>,
	t: AdminT,
	locale: AdminLocale,
): string => {
	if (!k.ok) return panelError(t("KV"), k.error, t);
	return `
<div class="card">
  <h3 style="margin-top:0">${t("KV namespaces")}</h3>
  ${usageBar(k.data.reads_today, LIMITS.kv_reads_per_day, t("Reads (today)"), t, locale)}
  ${usageBar(k.data.writes_today, LIMITS.kv_writes_per_day, t("Writes (today)"), t, locale)}
  <p class="muted" style="font-size:0.8rem;margin-top:0.6rem">
    ${t("Includes every KV namespace on the account. Garrul uses three: {namespaces}.", {
			namespaces: "<code>SESSIONS</code>, <code>OAUTH_STATE</code>, <code>TREE_CACHE</code>",
		})}
  </p>
</div>`;
};

const aiPanel = (
	a: Panel<{ neurons_today: number; inferences_today: number }>,
	t: AdminT,
	locale: AdminLocale,
): string => {
	if (!a.ok) return panelError(t("Workers AI"), a.error, t);
	const { neurons_today: neurons, inferences_today: calls } = a.data;
	const avg = calls > 0
		? t(
				calls === 1
					? "Average: {avg} neurons per call across {n} call today."
					: "Average: {avg} neurons per call across {n} calls today.",
				{ avg: `<strong>${(neurons / calls).toFixed(2)}</strong>`, n: fmt(calls, locale) },
			)
		: t("No Workers AI calls today.");
	return `
<div class="card">
  <h3 style="margin-top:0">${t("Workers AI")}</h3>
  ${usageBar(Math.round(neurons), LIMITS.ai_neurons_per_day, t("Neurons (today)"), t, locale)}
  <p class="muted" style="margin-top:0.6rem">${avg}</p>
  <p class="muted" style="font-size:0.8rem;margin-top:0.6rem">
    ${t("Includes every Worker on the account. Garrul calls Workers AI once per new comment when {provider} is {value}. Both Workers plans include 10,000 neurons a day (reset 00:00 UTC). On the Free plan, calls past that fail and comments are posted without an AI check.", {
			provider: "<code>SPAM_PROVIDER</code>",
			value: "<code>workers-ai</code>",
		})}
  </p>
</div>`;
};

const HOSTS_VISIBLE = 10;

const byHostPanel = (rows: CommentsByHostRow[], t: AdminT): string => {
	if (rows.length === 0) return "";
	const visible = rows.slice(0, HOSTS_VISIBLE);
	const overflow = rows.length - visible.length;
	const trs = visible
		.map((r) => {
			const rate = r.total > 0 ? ((r.spam / r.total) * 100).toFixed(1) : "0.0";
			const href = `/admin/queue?status=all&host=${encodeURIComponent(r.host)}`;
			return `
<tr>
  <td><a href="${href}"><code>${escapeHtml(r.host)}</code></a></td>
  <td>${r.total}</td>
  <td class="muted">${rate}%</td>
</tr>`;
		})
		.join("");
	const more = overflow > 0
		? `<div class="muted" style="font-size:0.85em;margin-top:0.4rem">${t.n(overflow, "…and {n} more domain", "…and {n} more domains")}</div>`
		: "";
	return `
<div class="card">
  <h3 style="margin-top:0">${t("Comments by domain")}</h3>
  <table>
    <thead><tr><th>${t("Host")}</th><th>${t("Total")}</th><th>${t("Spam %")}</th></tr></thead>
    <tbody>${trs}</tbody>
  </table>
  ${more}
</div>`;
};

export const renderUsageDashboard = (
	snapshot: UsageSnapshot,
	byHost: CommentsByHostRow[] = [],
	locale: AdminLocale = "en",
): string => {
	const t = adminT(locale);
	const asOf = new Date(snapshot.asOf).toISOString().replace("T", " ").slice(0, 16);
	// A snapshot cached before the AI panel shipped has no `ai` for up to 5 minutes.
	const ai = snapshot.ai ? aiPanel(snapshot.ai, t, locale) : "";
	return `
<div class="card">
  <div class="card-head">
    <h2 style="margin-top:0">${t("Cloudflare usage")}</h2>
    <a href="/admin/usage?refresh=1" class="btn">${t("Refresh")}</a>
  </div>
  <p class="muted">
    ${t("Live counters from Cloudflare's GraphQL Analytics API. Cached for 5 minutes (snapshot: {time}). Free-tier ceilings shown next to each bar; bars turn yellow at 75% and red at 90%.", { time: `<code>${escapeHtml(asOf)} UTC</code>` })}
  </p>
</div>
${workersPanel(snapshot.workers, t, locale)}
${d1Panel(snapshot.d1, t, locale)}
${kvPanel(snapshot.kv, t, locale)}
${ai}
${byHostPanel(byHost, t)}`;
};

export const renderUsageSetup = (
	byHost: CommentsByHostRow[] = [],
	locale: AdminLocale = "en",
): string => {
	const t = adminT(locale);
	return `
<div class="card">
  <h2 style="margin-top:0">${t("Cloudflare usage — not configured")}</h2>
  <p>
    ${t("This page surfaces today's Workers, D1, KV and Workers AI usage against the free-tier ceilings so you can see headroom before you hit a limit. It's fully optional — the rest of the admin works without it.")}
  </p>
  <h3>${t("Setup")}</h3>
  <ol>
    <li>
      ${t("Create a Cloudflare API token at {link} with the following least-privilege scopes:", {
				link: `<a href="https://dash.cloudflare.com/profile/api-tokens" target="_blank" rel="noopener">dash.cloudflare.com/profile/api-tokens</a>`,
			})}
      <ul>
        <li><code>Account · Account Analytics · Read</code></li>
        <li><code>Account · D1 · Read</code></li>
        <li><code>Account · Workers KV Storage · Read</code></li>
      </ul>
    </li>
    <li>
      ${t("Find your account ID in the right sidebar of any zone's overview page (or run {cmd}).", { cmd: "<code>wrangler whoami</code>" })}
    </li>
    <li>
      ${t("Set {token} as a Worker secret and {account} under {vars} in {toml}, then redeploy:", {
				token: "<code>CF_API_TOKEN</code>",
				account: "<code>CF_ACCOUNT_ID</code>",
				vars: "<code>[vars]</code>",
				toml: "<code>wrangler.toml</code>",
			})}
      <pre><code>wrangler secret put CF_API_TOKEN
# in wrangler.toml [vars]:
# CF_ACCOUNT_ID = "your-account-id"</code></pre>
    </li>
  </ol>
  <p class="muted">
    ${t("The token never leaves the Worker — there is no client-side JS that sees it, and it's not echoed in any UI. The Worker validates it on first load with a low-privilege {probe} probe.", { probe: "<code>/user/tokens/verify</code>" })}
  </p>
</div>
${byHostPanel(byHost, t)}`;
};

export const renderUsageTokenError = (
	error: string,
	byHost: CommentsByHostRow[] = [],
	locale: AdminLocale = "en",
): string => {
	const t = adminT(locale);
	return `
<div class="card">
  <h2 style="margin-top:0">${t("Cloudflare usage — token error")}</h2>
  <p>
    ${t("The {token} currently configured did not validate. Cloudflare's verify endpoint returned: {error}.", { token: "<code>CF_API_TOKEN</code>", error: `<code>${escapeHtml(error)}</code>` })}
  </p>
  <p>
    ${t("Common causes: the token was revoked or expired, or the stored value was truncated when it was set. Re-create the token with the three scopes listed in the setup guide and run {cmd} again.", { cmd: "<code>wrangler secret put CF_API_TOKEN</code>" })}
  </p>
  <p class="muted">
    ${t("Both account-owned ({cfat}-prefixed) and user-owned tokens are accepted — Garrul probes each verify endpoint. A dropped scope or a wrong {account} does {em} land here: those surface as a per-panel error on the dashboard instead.", {
			cfat: "<code>cfat</code>",
			account: "<code>CF_ACCOUNT_ID</code>",
			em: "<em>not</em>",
		})}
  </p>
</div>
${byHostPanel(byHost, t)}`;
};
