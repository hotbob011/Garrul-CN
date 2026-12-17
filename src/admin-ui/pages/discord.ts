import { escapeHtml, formatTs } from "../escape";
import { adminT, type AdminLocale, type AdminT } from "../i18n";

export type DiscordPageData = {
	/** DISCORD_BOT_TOKEN and DISCORD_PUBLIC_KEY are both set. */
	configured: boolean;
	botTokenSet: boolean;
	publicKeySet: boolean;
	clientIdSet: boolean;
	/** `${PUBLIC_BASE_URL}/discord/interactions`, or null when the base URL is unset. */
	endpointUrl: string | null;
	settings: { guildId: string; modRoleId: string; adminRoleId: string; digestChannelId: string };
	/** The viewing admin's existing link, if any. */
	link: { linked_at: number } | null;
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

const pill = (set: boolean, t: AdminT, missing = "spam"): string =>
	set
		? `<span class="pill approved">${t("set")}</span>`
		: `<span class="pill ${missing}">${t("missing")}</span>`;

const setupCard = (d: DiscordPageData, t: AdminT): string => `
<div class="card">
  <h3 style="margin-top:0">${t("Bot configuration")}</h3>
  <p class="muted">
    ${t("The Discord bot is configured via Worker environment bindings ({token} as a secret; {pubKey} and {clientId} in {vars}), not in this panel. Paste the endpoint URL below into the Discord developer portal as the {em}.", {
			token: "<code>DISCORD_BOT_TOKEN</code>",
			pubKey: "<code>DISCORD_PUBLIC_KEY</code>",
			clientId: "<code>DISCORD_CLIENT_ID</code>",
			vars: "<code>wrangler.toml [vars]</code>",
			em: `<em>${t("Interactions Endpoint URL")}</em>`,
		})}
  </p>
  <table>
    <tbody>
      <tr><td><code>DISCORD_BOT_TOKEN</code></td><td>${pill(d.botTokenSet, t)}</td>
          <td class="muted">${t("Worker secret ({cmd}).", { cmd: "<code>wrangler secret put</code>" })}</td></tr>
      <tr><td><code>DISCORD_PUBLIC_KEY</code></td><td>${pill(d.publicKeySet, t)}</td>
          <td class="muted">${t("Worker var ({vars}).", { vars: "<code>wrangler.toml [vars]</code>" })}</td></tr>
      <tr><td><code>DISCORD_CLIENT_ID</code></td><td>${pill(d.clientIdSet, t, "pending")}</td>
          <td class="muted">${t("Worker var ({vars}); application id needed to register commands.", { vars: "<code>wrangler.toml [vars]</code>" })}</td></tr>
    </tbody>
  </table>
  <p>${t("Interactions endpoint URL:")}
    ${
			d.endpointUrl
				? `<code style="user-select:all">${escapeHtml(d.endpointUrl)}</code>`
				: `<span style="color:var(--warn)">${t("Set {var} to see the endpoint URL.", { var: "<code>PUBLIC_BASE_URL</code>" })}</span>`
		}
  </p>
  ${
		d.configured
			? ""
			: `<p style="color:var(--warn)">${t("Set {token} via {cmd} and {pubKey} in {vars} to enable the bot.", { token: "<code>DISCORD_BOT_TOKEN</code>", cmd: "<code>wrangler secret put</code>", pubKey: "<code>DISCORD_PUBLIC_KEY</code>", vars: "<code>wrangler.toml [vars]</code>" })}</p>`
	}
</div>`;

const alpine = (js: string): string => escapeHtml(js);

const settingsCard = (d: DiscordPageData, t: AdminT): string => {
	const s = d.settings;
	const init = `{
  busy: false,
  f: ${JSON.stringify({
		guild_id: s.guildId,
		mod_role_id: s.modRoleId,
		admin_role_id: s.adminRoleId,
		digest_channel_id: s.digestChannelId,
	}).replace(/</g, "\\u003c")},
  async save() {
    if (this.busy) return;
    this.busy = true;
    try {
      const r = await fetch('/admin/api/discord/settings', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(this.f),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || (${jsq(t("failed: "))} + r.status));
      this.$dispatch('toast', { text: ${jsq(t("Discord settings saved"))} });
    } catch (e) {
      this.$dispatch('toast', { text: e.message, kind: 'bad' });
    } finally { this.busy = false; }
  },
  async register() {
    if (this.busy) return;
    this.busy = true;
    try {
      const r = await fetch('/admin/api/discord/commands', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: '{}',
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error ? (j.error + (j.status ? ' (' + j.status + ')' : '')) : (${jsq(t("failed: "))} + r.status));
      this.$dispatch('toast', { text: ${jsq(t("Slash commands registered"))} });
    } catch (e) {
      this.$dispatch('toast', { text: e.message, kind: 'bad' });
    } finally { this.busy = false; }
  }
}`;
	const field = (key: string, label: string, hint: string): string => `
    <p><label>${label}<br>
      <input type="text" x-model="f.${key}" inputmode="numeric" pattern="[0-9]*" placeholder="${t("snowflake id")}" style="min-width:20rem">
      <span class="muted">${hint}</span></label></p>`;
	return `
<div class="card" x-data="${alpine(init)}">
  <h3 style="margin-top:0">${t("Server settings")}</h3>
  <p class="muted">${t("Discord ids (enable Developer Mode, then right-click to copy an id). Leave a field empty to clear it.")}</p>
  <form @submit.prevent="save()">
    ${field("guild_id", t("Server (guild) id"), t("Required for commands and the digest."))}
    ${field("mod_role_id", t("Moderator role id"), t("Members with this role act as moderators."))}
    ${field("admin_role_id", t("Admin role id"), t("Members with this role act as admins."))}
    ${field("digest_channel_id", t("Digest channel id"), t("Daily digest goes here. Checked against Discord on save."))}
    <p><button type="submit" :disabled="busy">${t("Save settings")}</button></p>
  </form>
  <h3>${t("Slash commands")}</h3>
  <p class="muted">${t("Registers {cmds} in your server. Save the server id first.", { cmds: "<code>/queue</code>, <code>/stats</code>, <code>/comment</code>, <code>/user</code>, <code>/unban</code> and <code>/link</code>" })}</p>
  <p><button :disabled="busy" @click="register()">${t("Register commands")}</button></p>
</div>`;
};

const linkedCard = (d: DiscordPageData, t: AdminT): string => {
	const link = d.link as { linked_at: number };
	const init = `{
  busy: false,
  async unlink() {
    if (this.busy) return;
    if (!confirm(${jsq(t("Unlink this Discord account? You can no longer moderate from Discord."))})) return;
    this.busy = true;
    try {
      const r = await fetch('/admin/api/discord/link', {
        method: 'DELETE',
        headers: { 'content-type': 'application/json' },
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || (${jsq(t("failed: "))} + r.status));
      this.$dispatch('toast', { text: ${jsq(t("Discord account unlinked"))} });
      setTimeout(() => location.reload(), 300);
    } catch (e) {
      this.$dispatch('toast', { text: e.message, kind: 'bad' });
    } finally { this.busy = false; }
  }
}`;
	return `
<div class="card" x-data="${alpine(init)}">
  <h3 style="margin-top:0">${t("Your linked account")}</h3>
  <p class="muted">${t("Linked {time}. Buttons and slash commands run under your account, with your current role.", { time: formatTs(link.linked_at) })}</p>
  <p><button class="bad" :disabled="busy" @click="unlink()">${t("Unlink Discord")}</button></p>
</div>`;
};

const linkCard = (t: AdminT): string => {
	const init = `{
  busy: false,
  code: null,
  async generate() {
    if (this.busy) return;
    this.busy = true; this.code = null;
    try {
      const r = await fetch('/admin/api/discord/link', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: '{}',
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || (${jsq(t("failed: "))} + r.status));
      this.code = j.code;
    } catch (e) {
      this.$dispatch('toast', { text: e.message, kind: 'bad' });
    } finally { this.busy = false; }
  }
}`;
	return `
<div class="card" x-data="${alpine(init)}">
  <h3 style="margin-top:0">${t("Link your Discord account")}</h3>
  <p class="muted">${t("Generate a code, then run {cmd} in your server. The code expires in 10 minutes.", { cmd: "<code>/link code:&lt;code&gt;</code>" })}</p>
  <p><button :disabled="busy" @click="generate()">
    <span x-show="!busy">${t("Generate link code")}</span>
    <span x-show="busy">${t("Generating…")}</span>
  </button></p>
  <template x-if="code">
    <p>${t("Your one-time code:")} <code x-text="code" style="user-select:all;font-size:1.1rem"></code></p>
  </template>
</div>`;
};

export const renderDiscord = (
	d: DiscordPageData,
	locale: AdminLocale = "en",
): string => {
	const t = adminT(locale);
	return `
<p class="muted" style="margin-top:0">
  ${t("Connect Discord to moderate comments from your server. Alerts are posted by a {link} with the Discord bot adapter; this page sets up the server, links your account and registers slash commands.", { link: `<a href="/admin/webhooks">${t("webhook endpoint")}</a>` })}
</p>
${setupCard(d, t)}
${settingsCard(d, t)}
${d.link ? linkedCard(d, t) : linkCard(t)}`;
};
