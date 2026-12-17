import { AUDIT_TARGET_KINDS, type AuditRowWithAdmin, type AdminAction } from "../../db/queries";
import { renderHostFilter } from "../components/host-filter";
import { escapeHtml, formatTs } from "../escape";
import { adminT, type AdminLocale, type AdminT } from "../i18n";

export type AuditFilters = {
	admin_id: string;
	action: string;
	target_kind: string;
	target_id: string;
	from: string;
	to: string;
	host: string;
};

const queryString = (f: AuditFilters): string => {
	const params = new URLSearchParams();
	if (f.admin_id) params.set("admin_id", f.admin_id);
	if (f.action) params.set("action", f.action);
	if (f.target_kind) params.set("target_kind", f.target_kind);
	if (f.target_id) params.set("target_id", f.target_id);
	if (f.from) params.set("from", f.from);
	if (f.to) params.set("to", f.to);
	if (f.host) params.set("host", f.host);
	const s = params.toString();
	return s ? `?${s}` : "";
};

const targetLink = (kind: string, id: string | null, t: AdminT): string => {
	if (!id) return "—";
	if (kind === "comment")
		return `<a href="/admin/comments/${escapeHtml(id)}">${t("comment")} <code>${escapeHtml(id.slice(0, 8))}</code></a>`;
	if (kind === "user")
		return `<a href="/admin/users/${escapeHtml(id)}">${t("user")} <code>${escapeHtml(id.slice(0, 8))}</code></a>`;
	return `<code>${escapeHtml(kind)}:${escapeHtml(id.slice(0, 8))}</code>`;
};

export const renderAudit = (
	rows: AuditRowWithAdmin[],
	filters: AuditFilters,
	nextCursor: string | null,
	actions: ReadonlyArray<AdminAction>,
	hosts: string[] = [],
	hasCursor = false,
	locale: AdminLocale = "en",
): string => {
	const t = adminT(locale);
	const actionOptions = ["", ...actions]
		.map(
			(a) =>
				`<option value="${escapeHtml(a)}"${a === filters.action ? " selected" : ""}>${a || t("any action")}</option>`,
		)
		.join("");
	const kindOptions = ["", ...AUDIT_TARGET_KINDS]
		.map(
			(k) =>
				`<option value="${escapeHtml(k)}"${k === filters.target_kind ? " selected" : ""}>${k || t("any kind")}</option>`,
		)
		.join("");

	const trs = rows.length
		? rows
				.map(
					(r) => {
						const meta = r.meta ? escapeHtml(r.meta) : "";
						return `
<tr>
  <td class="muted">${formatTs(r.created_at)}</td>
  <td><span class="pill">${escapeHtml(r.action)}</span></td>
  <td>${escapeHtml(r.admin_name ?? r.admin_id)}</td>
  <td>${escapeHtml(r.target_kind)}</td>
  <td>${targetLink(r.target_kind, r.target_id, t)}</td>
  <td class="muted">${escapeHtml(r.reason ?? "")}</td>
  <td class="muted" style="font-size:0.75rem">${meta}</td>
</tr>`;
					},
				)
				.join("")
		: `<tr><td colspan="7" class="muted">${t("No audit rows.")}</td></tr>`;

	const qs = queryString(filters);
	const firstLink = hasCursor ? `<a href="/admin/audit${qs}">${t("← First")}</a> ` : "";
	const nextHref = nextCursor
		? `/admin/audit${qs}${qs ? "&" : "?"}before=${encodeURIComponent(nextCursor)}`
		: null;
	const next = nextHref
		? `${firstLink}<a href="${nextHref}">${t("Next →")}</a>`
		: `${firstLink}<span class="muted">${t("end")}</span>`;

	const hostHelper = filters.host
		? `<span class="muted" style="font-size:0.85em">${t("narrows to comment actions on this domain")}</span>`
		: "";

	return `
<form class="filter-bar queue-filter" method="get" action="/admin/audit">
  <input type="text" name="admin_id" placeholder="${t("admin id")}" value="${escapeHtml(filters.admin_id)}">
  <select name="action">${actionOptions}</select>
  <select name="target_kind">${kindOptions}</select>
  <input type="text" name="target_id" placeholder="${t("target id")}" value="${escapeHtml(filters.target_id)}">
  ${renderHostFilter({ hosts, selected: filters.host }, locale)}
  ${hostHelper}
  <input type="date" name="from" value="${escapeHtml(filters.from)}" title="${t("from (UTC)")}">
  <input type="date" name="to" value="${escapeHtml(filters.to)}" title="${t("to (UTC, inclusive)")}">
  <button type="submit">${t("Filter")}</button>
  <a href="/admin/audit" class="muted">${t("clear")}</a>
</form>

<div class="card">
  <table>
    <thead><tr>
      <th>${t("When")}</th><th>${t("Action")}</th><th>${t("Admin")}</th><th>${t("Kind")}</th><th>${t("Target")}</th><th>${t("Reason")}</th><th>${t("Meta")}</th>
    </tr></thead>
    <tbody>${trs}</tbody>
  </table>
  <div class="pager">${next}</div>
</div>`;
};
