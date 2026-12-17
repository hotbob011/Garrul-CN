import type { Subscription } from "../../db/queries";
import { renderHostFilter } from "../components/host-filter";
import { escapeHtml, formatTs, jsLiteral, jsqLiteral } from "../escape";
import { adminT, type AdminLocale, type AdminT } from "../i18n";

export type SubscriptionsFilters = {
	q: string;
	post_slug: string;
	confirmed: "" | "yes" | "no";
	unsubscribed: "" | "yes" | "no";
	host: string;
};

const queryString = (f: SubscriptionsFilters): string => {
	const params = new URLSearchParams();
	if (f.q) params.set("q", f.q);
	if (f.post_slug) params.set("post_slug", f.post_slug);
	if (f.confirmed) params.set("confirmed", f.confirmed);
	if (f.unsubscribed) params.set("unsubscribed", f.unsubscribed);
	if (f.host) params.set("host", f.host);
	const s = params.toString();
	return s ? `?${s}` : "";
};

const statusPill = (sub: Subscription, t: AdminT): string => {
	if (sub.unsubscribed_at != null)
		return `<span class="pill banned">${t("unsubscribed")}</span>`;
	if (sub.confirmed_at != null)
		return `<span class="pill approved">${t("confirmed")}</span>`;
	return `<span class="pill pending">${t.ctx("subscription", "pending")}</span>`;
};

const actionButtons = (sub: Subscription, t: AdminT): string => {
	const parts: string[] = [];
	if (sub.unsubscribed_at == null) {
		parts.push(
			`<button :disabled="busy" class="bad" @click="busy=true; act(${jsLiteral(sub.id)},'unsubscribe').finally(()=>busy=false)">${t("Unsubscribe")}</button>`,
		);
	}
	if (sub.confirmed_at == null && sub.unsubscribed_at == null) {
		parts.push(
			`<button :disabled="busy" @click="busy=true; act(${jsLiteral(sub.id)},'resend').finally(()=>busy=false)">${t("Resend confirm")}</button>`,
		);
	}
	return parts.join("");
};

export const renderSubscriptions = (
	rows: Subscription[],
	filters: SubscriptionsFilters,
	nextCursor: string | null,
	hosts: string[] = [],
	hasCursor = false,
	locale: AdminLocale = "en",
): string => {
	const t = adminT(locale);
	const selOpts = (
		name: "confirmed" | "unsubscribed",
		current: SubscriptionsFilters["confirmed"],
	): string => {
		const labels: Record<string, string> = {
			"": t("any"),
			yes: name === "confirmed" ? t("confirmed only") : t("unsubscribed only"),
			no: name === "confirmed" ? t("pending only") : t("active only"),
		};
		return ["", "yes", "no"]
			.map(
				(v) =>
					`<option value="${v}"${v === current ? " selected" : ""}>${escapeHtml(labels[v] ?? v)}</option>`,
			)
			.join("");
	};

	const trs = rows.length
		? rows
				.map(
					(s) => `
<tr x-data="{ busy: false }">
  <td>${statusPill(s, t)}</td>
  <td class="muted">${formatTs(s.created_at)}</td>
  <td><code>${escapeHtml(s.email)}</code></td>
  <td><code>${escapeHtml(s.post_slug)}</code></td>
  <td class="muted">${formatTs(s.last_notified_at)}</td>
  <td class="actions">${actionButtons(s, t)}</td>
</tr>`,
				)
				.join("")
		: `<tr><td colspan="6" class="muted">${t("No subscriptions match.")}</td></tr>`;

	const qs = queryString(filters);
	const firstLink = hasCursor ? `<a href="/admin/subscriptions${qs}">${t("← First")}</a> ` : "";
	const nextHref = nextCursor
		? `/admin/subscriptions${qs}${qs ? "&" : "?"}before=${encodeURIComponent(nextCursor)}`
		: null;
	const next = nextHref
		? `${firstLink}<a href="${nextHref}">${t("Next →")}</a>`
		: `${firstLink}<span class="muted">${t("end")}</span>`;

	return `
<form class="filter-bar queue-filter" method="get" action="/admin/subscriptions">
  <input type="text" name="q" placeholder="${t("email search")}" value="${escapeHtml(filters.q)}">
  <input type="text" name="post_slug" placeholder="${t("post slug")}" value="${escapeHtml(filters.post_slug)}">
  <select name="confirmed">${selOpts("confirmed", filters.confirmed)}</select>
  <select name="unsubscribed">${selOpts("unsubscribed", filters.unsubscribed)}</select>
  ${renderHostFilter({ hosts, selected: filters.host }, locale)}
  <button type="submit">${t("Filter")}</button>
  <a href="/admin/subscriptions" class="muted">${t("clear")}</a>
</form>

<div class="card" x-data="{
  act(id, action) {
    return fetch('/admin/api/subscriptions/' + id, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action }),
    }).then(async r => {
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || (${jsqLiteral(t("failed: "))} + r.status));
      this.$dispatch('toast', { text: action === 'unsubscribe' ? ${jsqLiteral(t("Unsubscribed"))} : ${jsqLiteral(t("Confirmation resent"))} });
      setTimeout(() => location.reload(), 500);
    }).catch(e => {
      this.$dispatch('toast', { text: e.message, kind: 'bad' });
    });
  }
}">
  <table>
    <thead><tr>
      <th>${t("Status")}</th><th>${t("Subscribed")}</th><th>${t("Email")}</th><th>${t("Post")}</th><th>${t("Last notified")}</th><th>${t("Actions")}</th>
    </tr></thead>
    <tbody>${trs}</tbody>
  </table>
  <div class="pager">${next}</div>
</div>`;
};
