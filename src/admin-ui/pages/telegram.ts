import { escapeHtml, formatTs, jsLiteralRaw } from "../escape";
import { adminT, type AdminLocale, type AdminT } from "../i18n";

export type TelegramPageData = {
	/** TELEGRAM_BOT_TOKEN is set — outbound + interactive both need it. */
	configured: boolean;
	/** TELEGRAM_WEBHOOK_SECRET is set — required for inbound (buttons/commands). */
	webhookSecretSet: boolean;
	/** Bot @username (no @), if TELEGRAM_BOT_USERNAME is set — enables a deep link. */
	botUsername: string | null;
	/** The viewing admin's existing link, if any. */
	link: { linked_at: number; digest: boolean } | null;
};

// Single-quoted JS string literal for inline Alpine expressions. English output
// is the same `'text'` the page used before localization.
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

const setupCard = (data: TelegramPageData, t: AdminT): string => {
	const tokenPill = data.configured
		? `<span class="pill approved">${t("set")}</span>`
		: `<span class="pill spam">${t("missing")}</span>`;
	const secretPill = data.webhookSecretSet
		? `<span class="pill approved">${t("set")}</span>`
		: `<span class="pill pending">${t("missing")}</span>`;
	return `
<div class="card">
  <h3 style="margin-top:0">${t("Bot configuration")}</h3>
  <p class="muted">
    ${t("The Telegram operator bot is configured with Worker secrets, not in this panel. See {docs} for BotFather setup and the {setWebhook} call.", { docs: "<code>docs/telegram.md</code>", setWebhook: "<code>setWebhook</code>" })}
  </p>
  <table>
    <tbody>
      <tr><td><code>TELEGRAM_BOT_TOKEN</code></td><td>${tokenPill}</td>
          <td class="muted">${t("Sends notifications + powers buttons and commands.")}</td></tr>
      <tr><td><code>TELEGRAM_WEBHOOK_SECRET</code></td><td>${secretPill}</td>
          <td class="muted">${t("Required for inbound buttons / slash commands.")}</td></tr>
    </tbody>
  </table>
  ${
		data.configured
			? ""
			: `<p style="color:var(--warn)">${t("Set {token} via {cmd} before linking — linking is useless until the bot can message you.", { token: "<code>TELEGRAM_BOT_TOKEN</code>", cmd: "<code>wrangler secret put</code>" })}</p>`
	}
</div>`;
};

const linkedCard = (data: TelegramPageData, t: AdminT): string => {
	// data.link is non-null in this branch.
	const link = data.link as { linked_at: number; digest: boolean };
	return `
<div class="card" x-data="${escapeHtml(`{
  busy: false,
  digest: ${link.digest ? "true" : "false"},
  async toggleDigest() {
    if (this.busy) return;
    this.busy = true;
    const next = !this.digest;
    try {
      const r = await fetch('/admin/api/telegram/digest', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ digest: next }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || (${jsq(t("failed: "))} + r.status));
      this.digest = next;
      this.$dispatch('toast', { text: next ? ${jsq(t("Daily digest on"))} : ${jsq(t("Daily digest off"))} });
    } catch (e) {
      this.$dispatch('toast', { text: e.message, kind: 'bad' });
    } finally { this.busy = false; }
  },
  async unlink() {
    if (this.busy) return;
    if (!confirm(${jsq(t("Unlink this Telegram account? You will stop receiving operator messages and can no longer moderate from Telegram."))})) return;
    this.busy = true;
    try {
      const r = await fetch('/admin/api/telegram/link', {
        method: 'DELETE',
        headers: { 'content-type': 'application/json' },
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || (${jsq(t("failed: "))} + r.status));
      this.$dispatch('toast', { text: ${jsq(t("Telegram account unlinked"))} });
      setTimeout(() => location.reload(), 300);
    } catch (e) {
      this.$dispatch('toast', { text: e.message, kind: 'bad' });
    } finally { this.busy = false; }
  }
}`)}">
  <h3 style="margin-top:0">${t("Your linked account")}</h3>
  <p class="muted">${t("Linked {time}. Notification buttons and slash commands run under your account, with your current role.", { time: formatTs(link.linked_at) })}</p>
  <p>
    <label style="display:inline-flex;gap:0.4rem;align-items:center">
      <input type="checkbox" :checked="digest" :disabled="busy" @change="toggleDigest()">
      ${t("Send me the daily operator digest")}
    </label>
  </p>
  <p><button class="bad" :disabled="busy" @click="unlink()">${t("Unlink Telegram")}</button></p>
</div>`;
};

const linkCard = (data: TelegramPageData, t: AdminT): string => {
	const deepLinkJs = data.botUsername
		? `${jsLiteralRaw(`https://t.me/${data.botUsername}?start=`)} + j.code`
		: "null";
	const startCode = "<code>/start &lt;code&gt;</code>";
	const instruction = data.botUsername
		? t("Tap the link below (or send {code} to the bot manually).", { code: startCode })
		: t("Send {code} to your bot in Telegram. The code expires in 10 minutes.", { code: startCode });
	return `
<div class="card" x-data="${escapeHtml(`{
  busy: false,
  code: null,
  deepLink: null,
  async generate() {
    if (this.busy) return;
    this.busy = true; this.code = null; this.deepLink = null;
    try {
      const r = await fetch('/admin/api/telegram/link', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: '{}',
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || (${jsq(t("failed: "))} + r.status));
      this.code = j.code;
      this.deepLink = ${deepLinkJs};
    } catch (e) {
      this.$dispatch('toast', { text: e.message, kind: 'bad' });
    } finally { this.busy = false; }
  }
}`)}">
  <h3 style="margin-top:0">${t("Link your Telegram account")}</h3>
  <p class="muted">${instruction}</p>
  <p><button :disabled="busy" @click="generate()">
    <span x-show="!busy">${t("Generate link code")}</span>
    <span x-show="busy">${t("Generating…")}</span>
  </button></p>
  <template x-if="code">
    <div>
      <p>${t("Your one-time code:")}
        <code x-text="code" style="user-select:all;font-size:1.1rem"></code>
      </p>
      <p x-show="deepLink">
        <a class="btn" :href="deepLink" target="_blank" rel="noopener">${t("Open in Telegram")}</a>
      </p>
    </div>
  </template>
</div>`;
};

export const renderTelegram = (
	data: TelegramPageData,
	locale: AdminLocale = "en",
): string => {
	const t = adminT(locale);
	const linkSection = data.link ? linkedCard(data, t) : linkCard(data, t);
	return `
<p class="muted" style="margin-top:0">
  ${t("Connect a Telegram account to receive operator notifications and moderate comments from your phone. Notifications are configured as a {link} with the Telegram adapter; this page links your personal account for interactive buttons, slash commands, and the optional daily digest.", { link: `<a href="/admin/webhooks">${t("webhook endpoint")}</a>` })}
</p>
${setupCard(data, t)}
${linkSection}`;
};
