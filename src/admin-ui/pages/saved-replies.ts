/**
 * Saved Replies admin page — canned moderator responses.
 *
 * Two surfaces:
 *   - renderSavedRepliesList(replies, viewer)
 *     Tabular list of every reply visible to the viewer. Each row links
 *     to /admin/saved-replies/:id for edit; the new-reply button opens
 *     /admin/saved-replies/new.
 *   - renderSavedReplyForm(opts)
 *     The form is reused for both create and edit. The mode is implicit
 *     in `opts.existing`: when present, the form posts to PATCH; when
 *     absent, to POST.
 *
 * Mutate buttons only render when the viewer owns the reply — the API
 * enforces this server-side regardless, but hiding the buttons keeps
 * the UI honest.
 */
import type { SavedReply, User } from "../../db/queries";
import { escapeHtml, formatTs, jsLiteral, jsqLiteral } from "../escape";
import { replyVarsHint } from "../components/reply-vars";
import { adminT, type AdminLocale, type AdminT } from "../i18n";

const ownerCell = (
	reply: SavedReply,
	viewer: User,
	ownerName: string | null,
	t: AdminT,
): string => {
	if (reply.owner_id === viewer.id) return `<span class="muted">${t("you")}</span>`;
	return ownerName ? escapeHtml(ownerName) : `<span class="muted">${t("deleted user")}</span>`;
};

const scopePill = (scope: SavedReply["scope"], t: AdminT): string =>
	scope === "shared"
		? `<span class="pill approved">${t("shared")}</span>`
		: `<span class="pill" style="border-color:var(--accent);color:var(--accent)">${t("private")}</span>`;

const replyRow = (
	reply: SavedReply,
	viewer: User,
	ownerName: string | null,
	t: AdminT,
): string => {
	const canEdit =
		reply.owner_id === viewer.id ||
		(viewer.role === "admin" && reply.scope === "shared");
	return `
<tr>
  <td>
    <div><strong>${escapeHtml(reply.title)}</strong></div>
    <div class="muted" style="font-size:0.75rem">${t("updated {time}", { time: formatTs(reply.updated_at) })}</div>
  </td>
  <td>${scopePill(reply.scope, t)}</td>
  <td>${ownerCell(reply, viewer, ownerName, t)}</td>
  <td class="actions">
    ${canEdit ? `<a href="/admin/saved-replies/${escapeHtml(reply.id)}" class="btn">${t("Edit")}</a>` : `<span class="muted">${t("read-only")}</span>`}
  </td>
</tr>`;
};

export const renderSavedRepliesList = (
	replies: SavedReply[],
	viewer: User,
	ownersById: Map<string, string>,
	locale: AdminLocale = "en",
): string => {
	const t = adminT(locale);
	const rows = replies.length
		? replies
				.map((r) => replyRow(r, viewer, ownersById.get(r.owner_id) ?? null, t))
				.join("")
		: `<tr><td colspan="4" class="muted">${t("No saved replies yet.")}</td></tr>`;
	return `
<div class="card">
  <h3 style="margin-top:0">${t("Saved replies")}</h3>
  <p class="muted">${t(`Pre-written replies you (or your team) can drop into the moderation
    queue. Mark a reply as {shared} to make it visible to
    every mod and admin; {priv} replies are visible
    only to you. Markdown goes through the same sanitizer as comment
    bodies; raw HTML is stripped.`, {
		shared: `<strong>${t("shared")}</strong>`,
		priv: `<strong>${t("private")}</strong>`,
	})}</p>
  <p><a href="/admin/saved-replies/new" class="btn">${t("+ New saved reply")}</a></p>
  <table>
    <thead><tr>
      <th>${t("Title")}</th><th>${t("Scope")}</th><th>${t("Owner")}</th><th>${t("Actions")}</th>
    </tr></thead>
    <tbody>${rows}</tbody>
  </table>
</div>`;
};

export const renderSavedReplyForm = (
	opts: {
		existing: SavedReply | null;
		error: string | null;
		canChangeScope?: boolean;
	},
	locale: AdminLocale = "en",
): string => {
	const t = adminT(locale);
	const e = opts.existing;
	// Raw, not escapeHtml'd: its only use is inside a JS string literal in the
	// x-data below, where jsLiteral does the escaping. escapeHtml is the wrong
	// helper there — it turns `'` into `&#39;`, which the browser decodes back to
	// a quote that closes the literal.
	const action = e
		? `/admin/api/saved-replies/${e.id}`
		: `/admin/api/saved-replies`;
	const method = e ? "PATCH" : "POST";
	const heading = e ? t("Edit saved reply") : t("New saved reply");
	const errorBanner = opts.error
		? `<div class="card" style="border-left:3px solid var(--bad)"><strong>${t("Error:")}</strong> ${escapeHtml(opts.error)}</div>`
		: "";
	const title = e?.title ?? "";
	const body = e?.body_md ?? "";
	const scope = e?.scope ?? "private";
	const deleteButton = e
		? `
<button type="button" class="bad" :disabled="busy"
        @click="del(${jsLiteral(e.id)})">${t("Delete saved reply")}</button>`
		: "";
	return `
${errorBanner}
<div class="card" x-data="{
  busy: false,
  async submit(form) {
    this.busy = true;
    try {
      const body = {
        title: form.title.value,
        body_md: form.body_md.value,
        scope: form.scope.value,
      };
      const r = await fetch(${jsLiteral(action)}, {
        method: ${jsLiteral(method)},
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        throw new Error(j.error || (${jsqLiteral(t("Save failed: "))} + r.status));
      }
      this.$dispatch('toast', { text: ${jsqLiteral(t("Saved"))} });
      setTimeout(() => location.href = '/admin/saved-replies', 300);
    } catch (err) {
      this.$dispatch('toast', { text: err.message || ${jsqLiteral(t("Save failed"))}, kind: 'bad' });
      this.busy = false;
    }
  },
  async del(id) {
    if (!confirm(${jsqLiteral(t("Delete this saved reply?"))})) return;
    this.busy = true;
    try {
      const r = await fetch('/admin/api/saved-replies/' + id, {
        method: 'DELETE',
        headers: { 'content-type': 'application/json' },
      });
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        throw new Error(j.error || (${jsqLiteral(t("Delete failed: "))} + r.status));
      }
      this.$dispatch('toast', { text: ${jsqLiteral(t("Deleted"))} });
      setTimeout(() => location.href = '/admin/saved-replies', 300);
    } catch (err) {
      this.$dispatch('toast', { text: err.message || ${jsqLiteral(t("Delete failed"))}, kind: 'bad' });
      this.busy = false;
    }
  },
}">
  <h3 style="margin-top:0">${heading}</h3>
  <form @submit.prevent="submit($event.target)">
    <p>
      <label>${t("Title")}<br>
        <input type="text" name="title" required maxlength="120"
               value="${escapeHtml(title)}" style="width:100%;max-width:480px">
      </label>
    </p>
    <p>
      <label>${t("Body (markdown)")}<br>
        <textarea name="body_md" required rows="10"
                  maxlength="8000" style="width:100%;min-height:160px;font-family:ui-monospace,monospace">${escapeHtml(body)}</textarea>
      </label>
      <span class="muted" style="font-size:0.75rem">${escapeHtml(replyVarsHint(t))}</span>
    </p>
    <p>
      <label>${t("Scope")}<br>
        <select name="scope">
          ${opts.canChangeScope === false ? "" : `<option value="private"${scope === "private" ? " selected" : ""}>${t("Private — only you")}</option>\n          `}<option value="shared"${scope === "shared" ? " selected" : ""}>${t("Shared — all mods + admins")}</option>
        </select>
      </label>
    </p>
    <p>
      <button type="submit" :disabled="busy">${t("Save")}</button>
      ${deleteButton}
      <a href="/admin/saved-replies" class="btn">${t("Cancel")}</a>
    </p>
  </form>
</div>`;
};
