import type { Bindings } from "../../index";
import type {
	AdminStats,
	CommentsByHostRow,
	SpamRate,
	TimelinePoint,
	TopCommenter,
	TopPost,
} from "../../db/queries";
import { spamSummary } from "../components/spam-summary";
import type {
	ResolvedFlags,
	ResolvedNumbers,
	ResolvedStrings,
	ResolvedTexts,
} from "../../lib/settings";
import { identiconSvg } from "../../lib/identicon";
import { publicBaseUrl } from "../../lib/public-base";
import { barChartSvg } from "../charts";
import { escapeHtml, jsLiteral, jsqLiteral } from "../escape";
import { adminT, type AdminLocale, type AdminT } from "../i18n";

export type DashboardData = {
	stats: AdminStats;
	timeline: TimelinePoint[];
	top_posts: TopPost[];
	top_commenters: TopCommenter[];
	oldest_pending: { id: string; created_at: number } | null;
	spam_rate: SpamRate;
	by_host: CommentsByHostRow[];
};

const relAge = (ts: number, now: number, t: AdminT): string => {
	const diff = Math.max(0, now - ts);
	const m = Math.floor(diff / 60_000);
	if (m < 1) return t("just now");
	if (m < 60) return t("{m}m", { m });
	const h = Math.floor(m / 60);
	if (h < 24) return t("{h}h", { h });
	const d = Math.floor(h / 24);
	const hRem = h % 24;
	return hRem ? t("{d}d {h}h", { d, h: hRem }) : t("{d}d", { d });
};

const topPostsList = (posts: TopPost[], t: AdminT): string => {
	if (posts.length === 0)
		return `<li class="muted">${t("No approved comments yet.")}</li>`;
	return posts
		.map((p) => {
			const label = p.title?.trim() || p.post_slug;
			const href = `/admin/queue?status=all&post_slug=${encodeURIComponent(p.post_slug)}`;
			return `<li><a href="${href}">${escapeHtml(label)}</a> <span class="muted">· ${p.count}</span></li>`;
		})
		.join("");
};

const topCommentersList = (
	commenters: TopCommenter[],
	isAdmin: boolean,
	t: AdminT,
): string => {
	if (commenters.length === 0)
		return `<li class="muted">${t("No approved comments yet.")}</li>`;
	return commenters
		.map((u) => {
			const avatar = u.avatar_url
				? `<img class="author-avatar" src="${escapeHtml(u.avatar_url)}" alt="" width="20" height="20">`
				: `<span class="author-avatar" style="width:20px;height:20px">${identiconSvg(u.user_id, 20)}</span>`;
			const inner = `${avatar}${escapeHtml(u.name)}`;
			const author = isAdmin
				? `<a href="/admin/users/${escapeHtml(u.user_id)}" style="display:inline-flex;gap:0.4rem;align-items:center">${inner}</a>`
				: `<span style="display:inline-flex;gap:0.4rem;align-items:center">${inner}</span>`;
			return `<li>${author} <span class="muted">· ${u.count}</span></li>`;
		})
		.join("");
};

const oldestPendingCell = (
	oldest: { id: string; created_at: number } | null,
	t: AdminT,
): string => {
	if (!oldest)
		return `<div class="muted">${t("No pending comments.")}</div>`;
	const age = relAge(oldest.created_at, Date.now(), t);
	return `<a href="/admin/comments/${escapeHtml(oldest.id)}">${t("{age} ago", { age })}</a>`;
};

const spamRatePct = (r: SpamRate): string => {
	if (r.total === 0) return "—";
	const pct = (r.spam / r.total) * 100;
	return `${pct.toFixed(1)}%`;
};

const HOSTS_VISIBLE = 10;

const byHostPanel = (rows: CommentsByHostRow[], t: AdminT): string => {
	if (rows.length === 0)
		return `<div class="card"><h3>${t("Comments by domain")}</h3><div class="muted">${t("No comments yet.")}</div></div>`;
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
  <td>${r.pending}</td>
  <td>${r.spam}</td>
  <td class="muted">${rate}%</td>
</tr>`;
		})
		.join("");
	const more = overflow > 0
		? `<div class="muted" style="font-size:0.85em;margin-top:0.4rem">${t.n(overflow, "…and {n} more domain", "…and {n} more domains")}</div>`
		: "";
	return `
<div class="card">
  <h3>${t("Comments by domain")}</h3>
  <table>
    <thead><tr>
      <th>${t("Host")}</th><th>${t("Total")}</th><th>${t("Pending")}</th><th>${t("Spam")}</th><th>${t("Spam %")}</th>
    </tr></thead>
    <tbody>${trs}</tbody>
  </table>
  ${more}
</div>`;
};

// Best-effort public origin for the embed snippet. PUBLIC_BASE_URL is the
// operator-configured canonical URL of this Worker; if it's unset (e.g. a
// fresh dev instance) we fall back to a clearly-placeholder host so the
// snippet still reads correctly and the operator knows what to replace.
const embedOrigin = (env: Bindings): string => {
	return publicBaseUrl(env) ?? "https://comments.example.com";
};

const embedCard = (env: Bindings, t: AdminT): string => {
	const origin = escapeHtml(embedOrigin(env));
	// The snippet is shown verbatim AND copied from $refs.embed.textContent,
	// so it must be valid host markup with entities the browser decodes back
	// to real characters on copy. data-slug is a placeholder the operator
	// swaps per page.
	const snippet = `&lt;div id="garrul" data-slug="YOUR_PAGE_SLUG" data-api="${origin}"&gt;&lt;/div&gt;
&lt;script src="${origin}/embed.js" defer&gt;&lt;/script&gt;`;
	const themeLink = `<a href="https://garrul.com/theme" target="_blank" rel="noopener">${t("theme builder")}</a>`;
	return `
<div class="card" x-data>
  <div class="card-head">
    <h3>${t("Embed on your site")}</h3>
    <button class="btn btn-secondary"
            @click="navigator.clipboard && navigator.clipboard.writeText($refs.embed.textContent).then(
              () => $dispatch('toast', { text: ${jsqLiteral(t("Embed code copied"))} }),
              () => $dispatch('toast', { text: ${jsqLiteral(t("Copy failed"))}, kind: 'bad' }))">${t("Copy")}</button>
  </div>
  <p class="muted">${t("Paste this where comments should appear. Set {code} to a stable per-page id.", { code: "<code>data-slug</code>" })}</p>
  <pre class="embed-snippet" x-ref="embed"><code>${snippet}</code></pre>
  <p class="muted">${t("Want a different look? The {link} previews presets and colors on the real widget and hands you the snippet to paste next to this one.", { link: themeLink })}</p>
</div>`;
};

export const renderDashboard = (
	data: DashboardData,
	env: Bindings,
	flags: ResolvedFlags,
	numbers: ResolvedNumbers,
	strings: ResolvedStrings,
	texts: ResolvedTexts,
	isAdmin = true,
	locale: AdminLocale = "en",
): string => {
	const t = adminT(locale);
	const { stats, timeline, top_posts, top_commenters, oldest_pending, spam_rate, by_host } = data;
	const settingsLink = `<a href="/admin/settings">${t("Settings")}</a>`;
	const settingsHint = isAdmin
		? ` ${t("See {link} to change.", { link: settingsLink })}`
		: "";
	return `
<div class="card">
  <h2>${t("Overview")}</h2>
  <div class="stat-grid">
    <div class="stat accent"><div class="v">${stats.total_comments}</div><div class="l">${t("total comments")}</div></div>
    <div class="stat${stats.pending_comments > 0 ? " warn" : ""}"><div class="v">${stats.pending_comments}</div><div class="l">${t("pending")}</div></div>
    <div class="stat${stats.spam_comments > 0 ? " bad" : ""}"><div class="v">${stats.spam_comments}</div><div class="l">${t("spam")}</div></div>
    <div class="stat"><div class="v">${stats.total_users}</div><div class="l">${t("users")}</div></div>
    <div class="stat${stats.banned_users > 0 ? " bad" : ""}"><div class="v">${stats.banned_users}</div><div class="l">${t("banned")}</div></div>
    <div class="stat">
      <div class="v" style="font-size:1.1rem">${oldestPendingCell(oldest_pending, t)}</div>
      <div class="l">${t("oldest pending")}</div>
    </div>
    <div class="stat">
      <div class="v">${spamRatePct(spam_rate)}</div>
      <div class="l">${t("spam rate (30d)")}</div>
    </div>
  </div>
  <p class="muted">${t("Anti-spam:")} ${spamSummary(env, flags, numbers, strings, texts, locale)}.${settingsHint}</p>
</div>

${embedCard(env, t)}

<div class="card">
  <h3>${t("Comments per day (last 30 days)")}</h3>
  <p class="muted" style="margin:-0.4rem 0 0.6rem;font-size:0.8rem">${t("Comments received each day. Hover a bar for the exact date and count.")}</p>
  ${barChartSvg(timeline, locale)}
</div>

<div class="dash-cols">
  <div class="card">
    <h3>${t("Top posts (30d)")}</h3>
    <ul class="dash-list">${topPostsList(top_posts, t)}</ul>
  </div>
  <div class="card">
    <h3>${t("Top commenters (30d)")}</h3>
    <ul class="dash-list">${topCommentersList(top_commenters, isAdmin, t)}</ul>
  </div>
</div>

${byHostPanel(by_host, t)}

<div class="card">
  <h3>${t("Quick actions")}</h3>
  <ul>
    <li><a href="/admin/queue?status=pending">${t("Review {n} pending comment(s)", { n: stats.pending_comments })}</a></li>
    <li><a href="/admin/queue?status=spam">${t("Inspect spam folder")}</a></li>
    ${isAdmin ? `<li><a href="/admin/audit">${t("Audit log")}</a></li>\n    <li><a href="/admin/users">${t("Manage users")}</a></li>` : ""}
  </ul>
</div>`;
};
