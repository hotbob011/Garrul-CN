import type {
	AdminComment,
	AdminCommentDetail,
	AuditRowWithAdmin,
	ModeratorNoteWithAuthor,
	Report,
	SpamVerdictRow,
} from "../../db/queries";
import { identiconSvg } from "../../lib/identicon";
import { sanitizeForEmail as resanitizeBodyHtml } from "../../lib/markdown";
import { moderatorNotes } from "../components/moderator-notes";
import {
	commentIdLiteral,
	replyComposer,
} from "../components/reply-composer";
import { escapeHtml, formatTs, jsLiteral } from "../escape";
import { adminT, type AdminLocale, type AdminT } from "../i18n";
import { replyHint } from "./queue";

// Single-quoted JS literal for the raw, double-quoted Alpine attributes in
// this file. Keeps the English markup byte-identical to the hand-written
// `'...'` strings it replaces.
const jsq = (s: string): string =>
	`'${s
		.replace(/\\/g, "\\\\")
		.replace(/'/g, "\\'")
		.replace(/"/g, "\\u0022")
		.replace(/</g, "\\u003c")
		.replace(/>/g, "\\u003e")
		.replace(/&/g, "\\u0026")
		.replace(/\r/g, "\\r")
		.replace(/\n/g, "\\n")}'`;

const authorBlock = (c: AdminComment, isAdmin: boolean, t: AdminT): string => {
	const name = c.author_name ?? t("(deleted user)");
	const avatar = c.author_avatar_url
		? `<img class="author-avatar" src="${escapeHtml(c.author_avatar_url)}" alt="" width="40" height="40">`
		: `<span class="author-avatar" style="width:40px;height:40px">${identiconSvg(c.user_id, 40)}</span>`;
	const badges: string[] = [];
	if (c.author_is_admin) badges.push(`<span class="pill admin">${t("admin")}</span>`);
	if (c.author_is_banned) badges.push(`<span class="pill banned">${t("banned")}</span>`);
	const nameHtml = isAdmin
		? `<a href="/admin/users/${escapeHtml(c.user_id)}">${escapeHtml(name)}</a>`
		: escapeHtml(name);
	return `
<div class="author-cell" style="max-width:none">
  ${avatar}
  <span class="author-meta">
    <span class="author-name">${nameHtml} ${badges.join(" ")}</span>
    <span class="author-sub muted">${escapeHtml(c.author_provider ?? "anon")} · <code>${escapeHtml(c.user_id)}</code></span>
  </span>
</div>`;
};

const commentCard = (
	c: AdminComment,
	heading: string,
	imageOrigin: string | undefined,
	isAdmin: boolean,
	t: AdminT,
): string => `
<div class="comment-card">
  <div class="muted" style="font-size:0.75rem">${heading}</div>
  <div class="comment-card-head">
    ${authorBlock(c, isAdmin, t)}
    <span class="pill ${c.status}">${c.status}</span>
  </div>
  <div class="muted" style="font-size:0.75rem">
    ${formatTs(c.created_at)} · <code>${escapeHtml(c.post_slug)}</code>
    · <a href="/admin/comments/${escapeHtml(c.id)}">${escapeHtml(c.id)}</a>
  </div>
  <div class="md">${resanitizeBodyHtml(c.body_html, imageOrigin)}</div>
</div>`;

const verdictPill = (v: SpamVerdictRow): string => {
	const klass =
		v.verdict === "spam"
			? "spam"
			: v.verdict === "ham"
				? "approved"
				: "pending";
	const score = v.score != null ? ` ${v.score.toFixed(2)}` : "";
	return `<span class="pill ${klass}">${escapeHtml(v.source)}: ${escapeHtml(v.verdict)}${score}</span>`;
};

const verdictsSection = (verdicts: SpamVerdictRow[], t: AdminT): string => {
	if (verdicts.length === 0) return "";
	const rows = verdicts
		.map(
			(v) => `
<tr>
  <td>${verdictPill(v)}</td>
  <td class="muted">${formatTs(v.created_at)}</td>
  <td class="row-body"><code style="font-size:0.7rem">${escapeHtml(v.raw ?? "")}</code></td>
</tr>`,
		)
		.join("");
	return `
<div class="card">
  <h3>${t("Spam verdicts")}</h3>
  <table>
    <thead><tr><th>${t("Verdict")}</th><th>${t("When")}</th><th>${t("Raw")}</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
</div>`;
};

/**
 * Reader reports for the selected comment. Reasons are free-text from
 * (possibly anonymous) reporters, so they're escaped here. Reporter identity
 * (ip_hash / user_id) is intentionally NOT shown — operators act on the
 * content, not the reporter, and exposing the hash adds no moderation value.
 * "Dismiss reports" resolves every OPEN report on the comment in one click.
 */
const reportsSection = (commentId: string, reports: Report[], t: AdminT): string => {
	if (reports.length === 0) return "";
	const open = reports.filter((r) => r.status === "open");
	const rows = reports
		.map(
			(r) => `
<tr>
  <td><span class="pill ${r.status === "open" ? "pending" : "approved"}">${r.status}</span></td>
  <td class="muted">${formatTs(r.created_at)}</td>
  <td class="row-body">${r.reason ? escapeHtml(r.reason) : `<span class="muted">${t("(no reason given)")}</span>`}</td>
</tr>`,
		)
		.join("");
	const dismiss =
		open.length > 0
			? `
  <div class="actions" style="margin-top:0.5rem"
       x-data="{ busy: false,
         resolve() {
           this.busy = true;
           return fetch('/admin/api/comments/${escapeHtml(commentId)}/reports/resolve', {
             method: 'POST',
             headers: { 'content-type': 'application/json' },
             body: '{}',
           }).then(r => {
             if (!r.ok) throw new Error(${jsq(t("action failed: "))} + r.status);
             this.$dispatch('toast', { text: ${jsq(t("Reports dismissed"))} });
             setTimeout(() => location.reload(), 600);
           }).catch(e => {
             this.$dispatch('toast', { text: e.message, kind: 'bad' });
           }).finally(() => { this.busy = false; });
         }
       }">
    <button :disabled="busy" @click="resolve()">${t("Dismiss reports")}</button>
  </div>`
			: "";
	return `
<div class="card">
  <h3>${t("Reader reports ({open} open / {total} total)", { open: open.length, total: reports.length })}</h3>
  <table>
    <thead><tr><th>${t("Status")}</th><th>${t("When")}</th><th>${t("Reason")}</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  ${dismiss}
</div>`;
};

const auditSection = (rows: AuditRowWithAdmin[], title: string, t: AdminT): string => {
	if (rows.length === 0) return "";
	const trs = rows
		.map(
			(r) => `
<tr>
  <td>${formatTs(r.created_at)}</td>
  <td><span class="pill">${escapeHtml(r.action)}</span></td>
  <td>${escapeHtml(r.admin_name ?? r.admin_id)}</td>
  <td class="muted">${escapeHtml(r.reason ?? "")}</td>
</tr>`,
		)
		.join("");
	return `
<div class="card">
  <h3>${title}</h3>
  <table>
    <thead><tr><th>${t("When")}</th><th>${t("Action")}</th><th>${t("Admin")}</th><th>${t("Reason")}</th></tr></thead>
    <tbody>${trs}</tbody>
  </table>
</div>`;
};

/**
 * One-click "Ban author" — reuses POST /admin/api/users/:id { banned } with the
 * comment's author and records the originating comment in the audit meta.
 * Admin-only (the ban route is admin-gated). For anonymous (ghost) authors a
 * ban blocks the hashed IP, i.e. the whole network egress — behind CGNAT or a
 * shared IP that can catch bystanders, so the confirm copy spells that out.
 */
const banAuthorAction = (
	c: AdminComment,
	isAdmin: boolean,
	viewerId: string,
	t: AdminT,
): string => {
	if (!isAdmin || (viewerId !== "" && c.user_id === viewerId)) return "";
	if (c.author_is_banned) {
		return `<div class="muted" style="margin-top:0.5rem">${t("Author is already banned.")}</div>`;
	}
	const isAnon = (c.author_provider ?? "anon") === "anon";
	const warning = isAnon
		? t("Ban this anonymous author? This blocks their hashed IP (the whole network egress) — behind shared IPs/CGNAT it can also block bystanders. Continue?")
		: t("Ban this author? They will no longer be able to comment. Continue?");
	return `
<div class="actions" style="margin-top:0.5rem" x-data="{ busy: false,
  ban() {
    if (!confirm(${jsLiteral(warning)})) return;
    this.busy = true;
    return fetch('/admin/api/users/${escapeHtml(c.user_id)}', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ banned: true, from_comment: ${jsLiteral(c.id)} }),
    }).then(async r => {
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || (${jsq(t("ban failed: "))} + r.status));
      this.$dispatch('toast', { text: ${jsq(t("Author banned"))} });
      setTimeout(() => location.reload(), 600);
    }).catch(e => {
      this.$dispatch('toast', { text: e.message, kind: 'bad' });
    }).finally(() => { this.busy = false; });
  }
}">
  <button class="bad" :disabled="busy" @click="ban()">${t("Ban author")}</button>
</div>`;
};

const actionsFor = (c: AdminComment, t: AdminT): string => {
	const { status } = c;
	const parts: string[] = [];
	if (status !== "approved")
		parts.push(
			`<button :disabled="busy" @click="busy=true; act('approve').finally(()=>busy=false)">${status === "spam" || status === "deleted" ? t("Restore") : t("Approve")}</button>`,
		);
	if (status !== "spam" && status !== "deleted")
		parts.push(
			`<button :disabled="busy" class="bad" @click="busy=true; act('spam').finally(()=>busy=false)">${t("Spam")}</button>`,
		);
	// Cascade: this comment and every reply below it. The confirm names the
	// scope rather than a count — reply_count is direct children only.
	if (status !== "deleted" && (c.reply_count ?? 0) > 0)
		parts.push(
			`<button :disabled="busy" class="bad" @click="if (confirm(${jsq(t("Mark this comment and every reply below it as spam?"))})) { busy=true; act('spam_thread').finally(()=>busy=false) }">${t("Spam thread")}</button>`,
		);
	if (status !== "deleted")
		parts.push(
			`<button :disabled="busy" class="bad" @click="if (confirm(${jsq(t("Delete this comment?"))})) { busy=true; act('delete').finally(()=>busy=false) }">${t("Delete")}</button>`,
		);
	// Pin: approved top-level only. `pinned_at` is undefined on SELECTs that
	// don't fetch it; `!= null` treats that as unpinned.
	if (status === "approved" && c.parent_id === null) {
		const pinned = c.pinned_at != null;
		parts.push(
			`<button :disabled="busy" @click="busy=true; act('${pinned ? "unpin" : "pin"}').finally(()=>busy=false)">${pinned ? t("Unpin") : t("Pin")}</button>`,
		);
	}
	return parts.join("");
};

export const renderCommentDetail = (
	d: AdminCommentDetail,
	isAdmin = false,
	/** Signed-in moderator's display name, shown as the reply composer's identity. */
	modName = "",
	/** Internal notes on this comment, newest first. */
	notes: ModeratorNoteWithAuthor[] = [],
	/** Signed-in moderator's id — decides which notes offer a Delete. */
	viewerId = "",
	/** imageOriginFor(env): bucket images in bodies stay visible. */
	imageOrigin?: string,
	locale: AdminLocale = "en",
): string => {
	const t = adminT(locale);
	const { comment, parent, replies, ip_siblings, user_recent, verdicts, reports, audit } = d;
	const parentSection = parent
		? `<div class="card">${commentCard(parent, t("Parent"), imageOrigin, isAdmin, t)}</div>`
		: "";
	const repliesSection = replies.length
		? `<div class="card">
		     <h3>${t("Replies ({n})", { n: replies.length })}</h3>
		     ${replies.map((r) => commentCard(r, t("Reply"), imageOrigin, isAdmin, t)).join("")}
		   </div>`
		: "";
	const siblingsSection = ip_siblings.length
		? `<div class="card" x-data="{ open: false }">
		     <h3 style="cursor:pointer" @click="open = !open">
		       ${t("IP-hash siblings ({n})", { n: ip_siblings.length })}
		       <span class="muted" x-text="open ? '▼' : '▶'"></span>
		     </h3>
		     <div x-show="open" x-cloak>
		       ${ip_siblings.map((s) => commentCard(s, t("Same IP-hash"), imageOrigin, isAdmin, t)).join("")}
		     </div>
		   </div>`
		: "";
	const userRecentSection = user_recent.length
		? `<div class="card">
		     <h3>${t("Other comments by this author (latest 5)")}</h3>
		     ${user_recent.map((s) => commentCard(s, t("Recent"), imageOrigin, isAdmin, t)).join("")}
		   </div>`
		: "";
	// Same gate the queue uses: there is nothing to answer on a deleted or
	// spam comment. Unlike the queue's modal this composer is always mounted —
	// this page is where a considered reply gets written, with the thread, the
	// spam verdicts and any reader reports all on screen.
	const replySection =
		comment.status === "deleted" || comment.status === "spam"
			? ""
			: `<div class="card">
	     <h3>${t("Reply")}</h3>
	     ${replyComposer(
				{
					commentIdExpr: commentIdLiteral(comment.id),
					modName,
					// Title first, slug when the crawler never gave us one — the same
					// fallback the queue's modal uses, so `{post}` reads the same
					// whichever composer the moderator reached for. The title rides
					// along on the JOIN this page's query already makes for `host`.
					authorNameExpr: jsLiteral(comment.author_name ?? ""),
					postTitleExpr: jsLiteral(comment.post_title || comment.post_slug),
					onPosted: "setTimeout(() => location.reload(), 600);",
				},
				locale,
			)}
	   </div>`;

	return `
<a href="/admin/queue" class="muted">${t("← back to queue")}</a>
<div class="card" x-data="{
  busy: false,
  act(action) {
    this.busy = true;
    return fetch('/admin/api/comments/${escapeHtml(comment.id)}', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action }),
    }).then(r => {
      if (!r.ok) return r.json().catch(() => ({})).then(j => {
        throw new Error(j.error === 'too_many'
          ? ${jsq(t("Thread too large (over 100 comments). Use bulk spam."))}
          : (j.error || (${jsq(t("action failed: "))} + r.status)));
      });
      this.$dispatch('toast', { text: ({ approve: ${jsq(t("Approved"))}, spam: ${jsq(t("Marked as spam"))}, delete: ${jsq(t("Deleted"))}, pin: ${jsq(t("Pinned"))}, unpin: ${jsq(t("Unpinned"))}, spam_thread: ${jsq(t("Thread marked spam"))} }[action] || (action + 'd')) });
      setTimeout(() => location.reload(), 600);
    }).catch(e => {
      this.$dispatch('toast', { text: e.message, kind: 'bad' });
    }).finally(() => { this.busy = false; });
  }
}">
  <h2>${t("Comment")}${replyHint(comment, t)}</h2>
  ${commentCard(comment, t("Selected"), imageOrigin, isAdmin, t)}
  <div class="actions" style="margin-top:0.5rem">${actionsFor(comment, t)}</div>
  ${banAuthorAction(comment, isAdmin, viewerId, t)}
</div>

${moderatorNotes(
	{
		target_kind: "comment",
		target_id: comment.id,
		notes,
		viewerId,
		viewerIsAdmin: isAdmin,
	},
	locale,
)}

<div class="card">
  <h3>${t("Raw markdown")}</h3>
  <pre style="white-space:pre-wrap;font-size:0.85rem">${escapeHtml(comment.body_md)}</pre>
</div>

${replySection}
${reportsSection(comment.id, reports, t)}
${verdictsSection(verdicts, t)}
${parentSection}
${repliesSection}
${siblingsSection}
${userRecentSection}
${auditSection(audit, t("Audit history for this comment"), t)}
`;
};
