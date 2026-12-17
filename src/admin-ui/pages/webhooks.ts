import type { WebhookDeliveryWithEndpoint, WebhookEndpoint } from "../../db/queries";
import { escapeHtml, formatTs, jsLiteral, jsLiteralRaw } from "../escape";
import { adminT, type AdminLocale, type AdminT } from "../i18n";

const ALL_EVENTS = [
	"comment.posted",
	"comment.edited",
	"comment.deleted",
	"comment.approved",
	"comment.spam",
	"comment.reported",
] as const;

const adapterLabel = (value: string, t: AdminT): string => {
	switch (value) {
		case "generic":
			return t("Generic JSON (v1 contract)");
		case "slack":
			return t("Slack incoming webhook");
		case "discord":
			return t("Discord webhook");
		case "telegram":
			return t("Telegram bot (chat id in URL field)");
		case "discord_bot":
			return t("Discord bot (channel ID in URL field)");
		default:
			return value;
	}
};

const ADAPTER_VALUES = ["generic", "slack", "discord", "telegram", "discord_bot"] as const;

// Single-quoted JS string literal for inline Alpine expressions; English output
// keeps the original `'text'` quoting.
const jsq = (s: string): string =>
	`'${s
		.replace(/\\/g, "\\\\")
		.replace(/'/g, "\\'")
		.replace(/&/g, "&amp;")
		.replace(/"/g, "&quot;")
		.replace(/</g, "\\u003c")
		.replace(/>/g, "\\u003e")
		.replace(/\u2028/g, "\\u2028")
		.replace(/\u2029/g, "\\u2029")
		.replace(/\n/g, "\\n")}'`;

const endpointRow = (e: WebhookEndpoint, t: AdminT): string => {
	const eventsLabel = e.events == null ? t("all events") : e.events.join(", ");
	const signedPill = e.secret
		? `<span class="pill approved">${t("signed")}</span>`
		: `<span class="pill pending">${t("unsigned")}</span>`;
	const statusPill = e.enabled
		? `<span class="pill approved">${t("enabled")}</span>`
		: `<span class="pill spam">${t("disabled")}</span>`;
	const autoDisableNote = e.disabled_at
		? `<div class="muted" style="font-size:0.75rem">${t("auto-paused {time} after {n} fails", { time: formatTs(e.disabled_at), n: e.fail_count })}</div>`
		: "";
	return `
<tr x-data="{ busy: false, enabled: ${e.enabled} }">
  <td>
    <div><code>${escapeHtml(e.url)}</code></div>
    <div class="muted" style="font-size:0.75rem">${escapeHtml(eventsLabel)} · ${escapeHtml(adapterLabel(e.adapter, t))}</div>
    ${autoDisableNote}
  </td>
  <td>${signedPill}</td>
  <td><template x-if="enabled">${statusPill}</template>
      <template x-if="!enabled"><span class="pill spam">${t("disabled")}</span></template></td>
  <td class="muted">${formatTs(e.created_at)}</td>
  <td class="actions">
    <a href="/admin/webhooks/${escapeHtml(e.id)}" class="btn">${t("Edit")}</a>
    <button type="button" :disabled="busy" class="btn" @click="busy=true; sendTest(${jsLiteral(e.id)}).finally(()=>busy=false)">${t("Send test")}</button>
    <button :disabled="busy" class="bad" @click="busy=true; del(${jsLiteral(e.id)}).finally(()=>busy=false)">${t("Delete")}</button>
  </td>
</tr>`;
};

const eventChecklist = (selected: ReadonlySet<string>): string =>
	ALL_EVENTS.map(
		(ev) => `
<label style="display:inline-flex;gap:0.3rem;align-items:center;margin-right:0.8rem">
  <input type="checkbox" name="event_${ev}" ${selected.has(ev) ? "checked" : ""}> ${escapeHtml(ev)}
</label>`,
	).join("");

const adapterSelect = (selected: string, t: AdminT): string =>
	ADAPTER_VALUES.map(
		(a) =>
			`<option value="${escapeHtml(a)}"${a === selected ? " selected" : ""}>${escapeHtml(adapterLabel(a, t))}</option>`,
	).join("");

const deliveryStatusPill = (
	status: WebhookDeliveryWithEndpoint["status"],
	t: AdminT,
): string => {
	if (status === "delivered") return `<span class="pill approved">${t("delivered")}</span>`;
	if (status === "giveup") return `<span class="pill spam">${t("giveup")}</span>`;
	return `<span class="pill pending">${t.ctx("webhook", "pending")}</span>`;
};

const deliveryRow = (d: WebhookDeliveryWithEndpoint, t: AdminT): string => `
<tr>
  <td class="muted">${formatTs(d.delivered_at ?? d.created_at)}</td>
  <td>
    <div><code>${escapeHtml(d.endpoint_url)}</code></div>
    <div class="muted" style="font-size:0.75rem">${escapeHtml(d.endpoint_adapter)}</div>
  </td>
  <td><code>${escapeHtml(d.event)}</code></td>
  <td>${deliveryStatusPill(d.status, t)}</td>
  <td>${d.attempts}</td>
  <td class="muted">${d.last_error ? `<code>${escapeHtml(d.last_error)}</code>` : "—"}</td>
</tr>`;

export const renderWebhooksList = (
	endpoints: WebhookEndpoint[],
	envShim: { active: boolean; url: string },
	deliveries: WebhookDeliveryWithEndpoint[] = [],
	locale: AdminLocale = "en",
): string => {
	const t = adminT(locale);
	const rows = endpoints.length
		? endpoints.map((e) => endpointRow(e, t)).join("")
		: `<tr><td colspan="5" class="muted">${t("No webhook endpoints configured yet.")}</td></tr>`;
	const deliveryRows = deliveries.length
		? deliveries.map((d) => deliveryRow(d, t)).join("")
		: `<tr><td colspan="6" class="muted">${t("No queued or recent delivery attempts recorded.")}</td></tr>`;
	const envBanner = envShim.active
		? `
<div class="card" style="border-left:3px solid var(--warn)">
  <p>
    <strong>${t("Legacy {code} in use", { code: "<code>WEBHOOK_URL</code>" })}</strong> —
    <code>${escapeHtml(envShim.url)}</code> ${t("is being delivered to as an unsigned, retry-less endpoint. Add a real endpoint below (with an HMAC secret) and remove the env var to gain signing + automatic retries.")}
  </p>
</div>`
		: "";
	return `
<div x-data="{
  fmt(s, v) { return s.replace('{status}', v); },
  sendTest(id) {
    return fetch('/admin/api/webhooks/' + id + '/test', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{}',
    }).then(async r => {
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || (${jsq(t("test failed: "))} + r.status));
      if (j.ok) {
        this.$dispatch('toast', { text: this.fmt(${jsq(t("Test delivered (HTTP {status})"))}, j.status) });
      } else {
        const detail = j.error || (j.status ? this.fmt(${jsq(t("HTTP {status}"))}, j.status) : ${jsq(t("delivery failed"))});
        this.$dispatch('toast', { text: ${jsq(t("Test failed: "))} + detail, kind: 'bad' });
      }
    }).catch(e => { this.$dispatch('toast', { text: e.message || ${jsq(t("Test failed"))}, kind: 'bad' }); });
  },
  del(id) {
    if (!confirm(${jsq(t("Delete this webhook endpoint? Pending retries will be cancelled."))})) return Promise.resolve();
    return fetch('/admin/api/webhooks/' + id, { method: 'DELETE', headers: { 'content-type': 'application/json' } })
      .then(async r => {
        if (!r.ok) {
          const j = await r.json().catch(() => ({}));
          throw new Error(j.error || (${jsq(t("delete failed: "))} + r.status));
        }
        this.$dispatch('toast', { text: ${jsq(t("Endpoint deleted"))} });
        setTimeout(() => location.reload(), 300);
      })
      .catch(e => { this.$dispatch('toast', { text: e.message, kind: 'bad' }); });
  }
}">
${envBanner}
<div class="card">
  <h3 style="margin-top:0">${t("Webhook endpoints")}</h3>
  <p class="muted">
    ${t("Each enabled endpoint receives a POST per matching event. Endpoints with an HMAC secret get an {header} header; receivers should reject unsigned deliveries in production. Failed deliveries are retried with exponential backoff for ~9 hours before the row is given up; an endpoint that gives up 10 deliveries in a row is auto-paused.", { header: "<code>X-Garrul-Signature</code>" })}
  </p>
  <p><a href="/admin/webhooks/new" class="btn">+ ${t("Add endpoint")}</a></p>
  <table>
    <thead><tr><th>${t("URL")}</th><th>${t("Signed")}</th><th>${t("Status")}</th><th>${t("Created")}</th><th>${t("Actions")}</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
</div>
<div class="card">
  <h3 style="margin-top:0">${t("Recent deliveries")}</h3>
  <p class="muted">
    ${t("Retry queue entries and completed/given-up attempts across configured endpoints (latest 50).")}
  </p>
  <table>
    <thead><tr><th>${t("When")}</th><th>${t("Endpoint")}</th><th>${t("Event")}</th><th>${t("Status")}</th><th>${t("Attempts")}</th><th>${t("Last error")}</th></tr></thead>
    <tbody>${deliveryRows}</tbody>
  </table>
</div>
</div>`;
};

export type WebhookFormData = {
	endpoint: WebhookEndpoint | null; // null = new
	error: string | null;
};

export const renderWebhookForm = (
	data: WebhookFormData,
	locale: AdminLocale = "en",
): string => {
	const t = adminT(locale);
	const e = data.endpoint;
	const isNew = e == null;
	const selectedEvents = new Set<string>(e?.events ?? ALL_EVENTS);
	const url = e?.url ?? "";
	// The stored secret is deliberately never rendered back. It is an HMAC key:
	// once set, the admin UI has no reason to read it, and a prefilled input put
	// it in the page source, the browser's form-restore state, and (before the
	// no-store header on /admin/*) the disk cache. Rotate or remove instead.
	const hasSecret = e?.secret != null && e.secret !== "";
	const adapter = e?.adapter ?? "generic";
	const enabled = e?.enabled ?? true;
	const heading = isNew ? t("Add webhook endpoint") : t("Edit webhook endpoint");
	// Raw id: this only ever lands in a JS string literal inside the x-data
	// blob below, where jsLiteralRaw escapes it and the surrounding escapeHtml
	// handles the attribute. escapeHtml here as well would double-encode.
	const action = isNew
		? "/admin/api/webhooks"
		: `/admin/api/webhooks/${e.id}`;
	const errorBlock = data.error
		? `<p style="color:var(--bad)">${escapeHtml(data.error)}</p>`
		: "";
	const submitLabel = isNew ? t("Create endpoint") : t("Save changes");
	return `
<a href="/admin/webhooks" class="muted">← ${t("back to webhooks")}</a>
<div class="card" x-data="${escapeHtml(`{
  busy: false,
  rotate: false,
  error: ${data.error == null ? "null" : jsLiteralRaw(data.error)},
  async submit(e) {
    e.preventDefault();
    if (this.busy) return;
    this.busy = true; this.error = null;
    const form = new FormData(e.target);
    const events = ${JSON.stringify(ALL_EVENTS)}.filter(ev => form.get('event_' + ev));
    const body = {
      url: form.get('url'),
      events: events.length === ${ALL_EVENTS.length} ? null : events,
      adapter: form.get('adapter'),
      enabled: form.get('enabled') === 'on',
    };
    // Three states, and 'omitted' is the default: the form can't show the
    // stored secret, so sending null on a blank field would unsign the
    // endpoint every time an admin edited its URL.
    const typed = form.get('secret');
    if (form.get('clear_secret')) body.secret = null;
    else if (typed) body.secret = typed;
    try {
      const r = await fetch(${jsLiteralRaw(action)}, {
        method: ${jsLiteralRaw(isNew ? "POST" : "PATCH")},
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || (${jsq(t("save failed: "))} + r.status));
      this.$dispatch('toast', { text: ${jsq(t("Endpoint saved"))} });
      setTimeout(() => location.href = '/admin/webhooks', 300);
    } catch (err) {
      this.error = err.message;
    } finally {
      this.busy = false;
    }
  }
}`)}">
  <h3 style="margin-top:0">${heading}</h3>
  ${errorBlock}
  <p x-show="error" style="color:var(--bad)" x-text="error"></p>
  <form @submit="submit">
    <p>
      <label>${t("URL")}<br>
        <input type="text" name="url" required value="${escapeHtml(url)}"
          placeholder="https://example.com/webhooks/garrul"
          style="width:100%;max-width:560px">
      </label>
      <span class="muted" style="display:block;font-size:0.8rem">
        ${t("For the {telegram} adapter, put the destination {chatId} here (e.g. {example1} or {example2}) — not a URL. The bot token comes from the {token} secret. For the {discordBot} adapter, put the {channelId} here; the bot posts alerts with moderation buttons.", {
					telegram: `<strong>${t("Telegram")}</strong>`,
					chatId: `<code>${t("chat id")}</code>`,
					example1: "<code>-1001234567890</code>",
					example2: "<code>@yourchannel</code>",
					token: "<code>TELEGRAM_BOT_TOKEN</code>",
					discordBot: `<strong>${t("Discord bot")}</strong>`,
					channelId: `<code>${t("Channel ID")}</code>`,
				})}
      </span>
    </p>
    ${
			hasSecret
				? `<div style="margin:1rem 0">
      ${t("HMAC secret:")} <span class="pill approved">${t("set")}</span>
      <button type="button" class="btn" @click="rotate = !rotate"
        x-text="rotate ? ${jsq(t("cancel rotation"))} : ${jsq(t("rotate…"))}"></button>
      <label style="margin-left:0.75rem;font-weight:normal">
        <input type="checkbox" name="clear_secret"> ${t("remove signing")}
      </label>
      <div x-show="rotate" x-cloak style="margin-top:0.4rem">
        <input type="password" name="secret" autocomplete="new-password"
          placeholder="${escapeHtml(t("new secret, 16–256 characters"))}"
          style="width:100%;max-width:560px">
      </div>
      <span class="muted" style="display:block;font-size:0.8rem">
        ${t("The stored secret is write-only — it is never rendered back to the browser. Leave this alone to keep it. Rotating invalidates the old signature immediately, so coordinate with the receiver before changing it on a live endpoint.")}
      </span>
    </div>`
				: `<p>
      <label>${t("HMAC secret (recommended)")}<br>
        <input type="password" name="secret" autocomplete="new-password"
          placeholder="whsec_… (16–256 ${escapeHtml(t("characters"))})"
          style="width:100%;max-width:560px">
      </label>
      <span class="muted" style="display:block;font-size:0.8rem">
        ${t("Leave blank to send unsigned. Once saved the secret is write-only: the form will offer to rotate or remove it, but never show it again — keep your own copy for the receiving end.")}
      </span>
    </p>`
		}
    <p>
      <label>${t("Adapter")}<br>
        <select name="adapter">${adapterSelect(adapter, t)}</select>
      </label>
    </p>
    <p>
      ${t("Events:")}<br>
      ${eventChecklist(selectedEvents)}
      <span class="muted" style="display:block;font-size:0.8rem">
        ${t("All boxes checked = no filter (every event matches).")}
      </span>
    </p>
    <p>
      <label>
        <input type="checkbox" name="enabled" ${enabled ? "checked" : ""}>
        ${t("Enabled")}
      </label>
    </p>
    <button :disabled="busy" type="submit">
      <span x-show="!busy">${submitLabel}</span>
      <span x-show="busy">${t("Saving…")}</span>
    </button>
  </form>
</div>`;
};
