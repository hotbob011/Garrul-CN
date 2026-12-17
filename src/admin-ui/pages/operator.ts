import type { RerenderStats } from "../../db/rerender";
import type { RetentionStats } from "../../db/ip-retention";
import { MIN_RETENTION_DAYS } from "../../db/ip-retention";
import type { AuditRetentionStats } from "../../db/audit-retention";
import { MIN_AUDIT_RETENTION_DAYS } from "../../db/audit-retention";
import { MAX_IMPORT_BYTES } from "../../lib/import/core";
import { adminT, type AdminLocale, type AdminT } from "../i18n";

export type OperatorData = {
	rerender: RerenderStats;
	retention: RetentionStats;
	audit_retention: AuditRetentionStats;
	seed_demo_allowed: boolean;
};

// Human-readable form of the shared import cap for the UI hint + client
// error message. Whole MB by construction (MAX_IMPORT_BYTES is N * 1024²).
const MAX_IMPORT_MB = Math.floor(MAX_IMPORT_BYTES / (1024 * 1024));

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

// Always-shown tail of the retention card. The ghost count is the honest part:
// retention covers two of the three places an ip_hash lands, and an operator
// reading "IP retention: 90 days" would otherwise reasonably assume an export
// carries no hashes older than that. It does — for anonymous identities, which
// are never expired on a timer because that column *is* the identity.
const ghostNote = (ghosts: number, t: AdminT): string => `
  <p class="muted">${t("Anonymous ghost identities: {n}.", { n: `<strong>${ghosts}</strong>` })}
    ${t("These are {never} swept — for a signed-out visitor the hashed IP {is} the account (it's how a returning visitor finds their own comments, and how a ghost ban keeps applying), so expiring it would delete accounts rather than hashes. Clear them per-person from a user's page (\"Erase personal data\"), or all at once with the purge runbook in {doc} §11 if the hashing secret ever leaks.", {
			never: "<em>never</em>",
			is: "<em>is</em>",
			doc: "<code>AGENTS-OPERATE.md</code>",
		})}</p>`;

const retentionCard = (r: RetentionStats, t: AdminT): string => {
	if (!r.enabled) {
		const reason =
			r.retention_days === 0
				? t("Off. Stored hashes are kept for the life of the row.")
				: t("Set to {days} day(s), which is below the {min}-day floor — the sweep refuses to run rather than purge nearly everything on a typo. Raise it to {min} or more, or set it to 0 to turn retention off deliberately.", {
						days: `<code>${r.retention_days}</code>`,
						min: MIN_RETENTION_DAYS,
					});
		return `
<div class="card">
  <h3>${t("IP-hash retention")}</h3>
  <p class="muted">${reason}
    ${t("Change it on {settings} (or via {var}).", {
			settings: `<a href="/admin/settings">${t("Settings")}</a>`,
			var: "<code>IP_HASH_RETENTION_DAYS</code>",
		})}</p>
  <p class="muted">${t("Comments currently holding a hashed IP: {n}.", { n: `<strong>${r.comments_total}</strong>` })}</p>
  ${ghostNote(r.ghosts_total, t)}
</div>`;
	}

	const pending = r.comments_pending + r.reports_pending;
	return `
<div class="card" x-data="{
  busy: false,
  comments: 0,
  reports: 0,
  done: false,
  error: null,
  step(first) {
    if (this.busy) return;
    if (first &amp;&amp; !confirm(${jsq(t("Clear stored IP hashes older than {days} days? This cannot be undone.", { days: r.retention_days }))})) return;
    this.busy = true; this.error = null;
    return fetch('/admin/api/ops/ip-retention', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{}',
    }).then(async r => {
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || ${jsq(t("failed"))});
      this.comments += j.comments;
      this.reports += j.reports;
      this.busy = false;
      if (j.more) return this.step(false);
      this.done = true;
    }).catch(e => { this.error = e.message; this.busy = false; });
  }
}">
  <h3>${t("IP-hash retention")}</h3>
  <p class="muted">${t("Window: {days} days. The cron sweeps automatically; this button just drains the backlog now instead of over the next few ticks. {irreversible} — nothing reconstructs a cleared hash.", {
		days: `<strong>${r.retention_days}</strong>`,
		irreversible: `<strong>${t("Irreversible")}</strong>`,
	})}</p>
  <p class="muted">${t("Past the window right now — comments: {comments} · reports: {reports}.", {
		comments: `<strong>${r.comments_pending}</strong>`,
		reports: `<strong>${r.reports_pending}</strong>`,
	})}</p>
  ${
		pending > 0
			? `<button :disabled="busy" @click="step(true)">
    <span x-show="!busy &amp;&amp; !done">${t("Sweep now")}</span>
    <span x-show="busy">${t("Sweeping…")}</span>
    <span x-show="!busy &amp;&amp; done">${t("Done")}</span>
  </button>
  <div class="muted" style="margin-top:0.5rem" x-show="comments || reports">
    ${t("Cleared {comments} comment(s) · {reports} report(s)", {
				comments: '<span x-text="comments"></span>',
				reports: '<span x-text="reports"></span>',
			})}
  </div>
  <p style="color:var(--bad)" x-show="error" x-text="error"></p>`
			: `<p class="muted">${t("Nothing to do — the cron has already swept everything past the window.")}</p>`
	}
  ${ghostNote(r.ghosts_total, t)}
</div>`;
};

const auditRetentionCard = (r: AuditRetentionStats, t: AdminT): string => {
	// The oldest surviving row is the number that makes the setting concrete: an
	// operator deciding on a window wants to know they're sitting on four years
	// of history, not just that the table has 12,000 rows in it.
	const oldest =
		r.oldest === null
			? `<p class="muted">${t("The audit log is empty.")}</p>`
			: `<p class="muted">${t("Rows: {n}, oldest dated {date}.", {
					n: `<strong>${r.total}</strong>`,
					date: `<strong>${new Date(r.oldest).toISOString().slice(0, 10)}</strong>`,
				})}</p>`;

	if (!r.enabled) {
		const reason =
			r.retention_days === 0
				? t("Off. Moderation history is kept indefinitely.")
				: t("Set to {days} day(s), which is below the {min}-day floor — the sweep refuses to run rather than shred months of moderation history on a typo. Raise it to {min} or more, or set it to 0 to keep everything deliberately.", {
						days: `<code>${r.retention_days}</code>`,
						min: MIN_AUDIT_RETENTION_DAYS,
					});
		return `
<div class="card">
  <h3>${t("Audit-log retention")}</h3>
  <p class="muted">${reason}
    ${t("Change it on {settings} (or via {var}).", {
			settings: `<a href="/admin/settings">${t("Settings")}</a>`,
			var: "<code>AUDIT_LOG_RETENTION_DAYS</code>",
		})}</p>
  ${oldest}
</div>`;
	}

	return `
<div class="card" x-data="{
  busy: false,
  deleted: 0,
  done: false,
  error: null,
  step(first) {
    if (this.busy) return;
    if (first &amp;&amp; !confirm(${jsq(t("Delete audit-log rows older than {days} days? This cannot be undone.", { days: r.retention_days }))})) return;
    this.busy = true; this.error = null;
    return fetch('/admin/api/ops/audit-retention', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{}',
    }).then(async r => {
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || ${jsq(t("failed"))});
      this.deleted += j.deleted;
      this.busy = false;
      if (j.more) return this.step(false);
      this.done = true;
    }).catch(e => { this.error = e.message; this.busy = false; });
  }
}">
  <h3>${t("Audit-log retention")}</h3>
  <p class="muted">${t("Window: {days} days. The cron prunes automatically; this button just drains the backlog now instead of over the next few ticks. {irreversible} — a pruned row is gone, and with it the record of why an action was taken.", {
		days: `<strong>${r.retention_days}</strong>`,
		irreversible: `<strong>${t("Irreversible")}</strong>`,
	})}</p>
  ${oldest}
  <p class="muted">${t("Past the window right now: {n}.", { n: `<strong>${r.pending}</strong>` })}</p>
  ${
		r.pending > 0
			? `<button :disabled="busy" @click="step(true)">
    <span x-show="!busy &amp;&amp; !done">${t("Prune now")}</span>
    <span x-show="busy">${t("Pruning…")}</span>
    <span x-show="!busy &amp;&amp; done">${t("Done")}</span>
  </button>
  <div class="muted" style="margin-top:0.5rem" x-show="deleted">
    ${t("Deleted {n} row(s)", { n: '<span x-text="deleted"></span>' })}
  </div>
  <p style="color:var(--bad)" x-show="error" x-text="error"></p>`
			: `<p class="muted">${t("Nothing to do — the cron has already pruned everything past the window.")}</p>`
	}
</div>`;
};

// Plain links, not fetch: the browser saves the stream straight to disk, the
// payload never sits in a JS variable, and a same-origin <a> is exactly what
// the route's Sec-Fetch-Site gate expects.
const exportCard = (t: AdminT): string => `
<div class="card">
  <h3>${t("Export site data")}</h3>
  <p class="muted">${t("Every post, comment (all statuses), user, vote, reaction, page vote/reaction and confirmed subscription. JSON is the full backup; CSV is the comments alone, for a spreadsheet — cells that a spreadsheet would run as a formula get a leading {quote}. Hashed IPs, user agents and subscription tokens are never included; user emails are.", { quote: "<code>'</code>" })}</p>
  <p class="muted">${t("One export reads every row, which counts against the D1 free-tier daily read quota. Each download is recorded in the audit log. A site past roughly 20,000 rows is refused — one Worker request can't page that far — so use {cmd} instead.", { cmd: "<code>npm run db:export</code>" })}</p>
  <p><a href="/admin/api/export?format=json">${t("Download JSON")}</a> ·
    <a href="/admin/api/export?format=csv">${t("Download CSV")}</a></p>
</div>`;

export const renderOperator = (
	data: OperatorData,
	locale: AdminLocale = "en",
): string => {
	const t = adminT(locale);
	const { rerender, retention, audit_retention, seed_demo_allowed } = data;
	const seedCard = seed_demo_allowed
		? `
<div class="card" x-data="{
  busy: false,
  result: null,
  error: null,
  say(m, c, u) { return m.replace('{comments}', c).replace('{users}', u); },
  run() {
    this.busy = true; this.error = null; this.result = null;
    return fetch('/admin/api/ops/seed-demo', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{}',
    }).then(async r => {
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || ${jsq(t("failed"))});
      this.result = j;
    }).catch(e => { this.error = e.message; })
      .finally(() => { this.busy = false; });
  }
}">
  <h3>${t("Seed demo post")}</h3>
  <p class="muted">${t("Inserts the {welcome} post + a small comment thread. Skipped when the welcome post already has comments.", { welcome: "<code>welcome</code>" })}</p>
  <button :disabled="busy" @click="run()">
    <span x-show="!busy">${t("Seed demo")}</span>
    <span x-show="busy">${t("Seeding…")}</span>
  </button>
  <p class="muted" x-show="result"
     x-text="result &amp;&amp; (result.skipped
       ? ${jsq(t("Already seeded — nothing changed."))}
       : say(${jsq(t("Inserted {comments} comments, {users} users."))}, result.comments_inserted, result.users_inserted))"></p>
  <p style="color:var(--bad)" x-show="error" x-text="error"></p>
</div>`
		: `
<div class="card">
  <h3>${t("Seed demo post")}</h3>
  <p class="muted">${t("Disabled in production. Set {var} on this instance to enable.", { var: "<code>ENV=dev</code>" })}</p>
</div>`;

	return `
<div class="card" x-data="{
  busy: false,
  processed: 0,
  remaining: ${rerender.stale},
  cursor: null,
  error: null,
  step() {
    if (this.busy) return;
    this.busy = true; this.error = null;
    const body = this.cursor
      ? JSON.stringify({ cursor: this.cursor, batch: 50 })
      : JSON.stringify({ batch: 50 });
    return fetch('/admin/api/ops/rerender', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body,
    }).then(async r => {
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || ${jsq(t("failed"))});
      this.processed += j.processed;
      this.remaining = Math.max(0, this.remaining - j.processed);
      this.cursor = j.next_cursor;
      this.busy = false;
      if (j.next_cursor) {
        return this.step();
      }
    }).catch(e => { this.error = e.message; this.busy = false; });
  }
}">
  <h3>${t("Rerender comments")}</h3>
  <p class="muted">${t("Current renderer version: {version}. Up to date: {up} · Stale: {stale}{oldest}.", {
		version: `<code>${rerender.current_version}</code>`,
		up: `<strong>${rerender.up_to_date}</strong>`,
		stale: `<strong>${rerender.stale}</strong>`,
		oldest:
			rerender.oldest_version != null
				? ` ${t("· oldest stale at v{v}", { v: rerender.oldest_version })}`
				: "",
	})}</p>
  ${
		rerender.stale > 0
			? `<button :disabled="busy" @click="step()">
    <span x-show="!busy &amp;&amp; remaining > 0">${t("Run rerender")}</span>
    <span x-show="busy">${t("Working…")}</span>
    <span x-show="!busy &amp;&amp; remaining === 0">${t("Done")}</span>
  </button>
  <div class="muted" style="margin-top:0.5rem">
    ${t("Processed {processed} · remaining {remaining}", {
				processed: '<span x-text="processed"></span>',
				remaining: '<span x-text="remaining"></span>',
			})}
  </div>
  <p style="color:var(--bad)" x-show="error" x-text="error"></p>`
			: `<p class="muted">${t("Nothing to do — all comments are at the current version.")}</p>`
	}
</div>

${retentionCard(retention, t)}
${auditRetentionCard(audit_retention, t)}
${exportCard(t)}

${seedCard}

<div class="card" x-data="{
  busy: false,
  result: null,
  error: null,
  selectedFile: null,
  selectedFileName: '',
  source: 'disqus',
  dryRun: true,
  includeDeleted: false,
  includeSpam: false,
  domain: '',
  site: '',
  // One card, every source. The endpoints stay separate on the server —
  // their format sniffs and error codes differ — but from here the only
  // things that vary are the URL, the content type, the file filter and
  // the CLI line, so a copy of this component per source would be a copy
  // of the size cap and the dry-run wiring per source too.
  //
  // A table rather than a chain of ternaries: with two sources a ternary
  // reads fine, with three it is four of them that each have to be edited
  // in lockstep to add a fourth.
  sources: {
    disqus: {
      contentType: 'application/xml',
      accept: '.xml,.gz,application/xml,text/xml,application/gzip',
      cli: 'npm run import-disqus -- ./export.xml --dry-run',
      domainFlag: false,
      siteFlag: false,
    },
    remark42: {
      contentType: 'application/x-ndjson',
      accept: '.json,.jsonl,.gz,application/json,application/gzip',
      cli: 'npm run import-remark42 -- ./userbackup.gz --dry-run',
      domainFlag: false,
      siteFlag: false,
    },
    comentario: {
      contentType: 'application/json',
      accept: '.json,.gz,application/json,application/gzip',
      cli: 'npm run import-comentario -- ./export.json --dry-run',
      domainFlag: true,
      siteFlag: false,
    },
    isso: {
      contentType: 'application/json',
      accept: '.json,.gz,application/json,application/gzip',
      cli: 'npm run import-isso -- ./isso-dump.json --dry-run',
      domainFlag: false,
      siteFlag: true,
    },
    cusdis: {
      contentType: 'application/json',
      accept: '.json,.gz,application/json,application/gzip',
      cli: 'npm run import-cusdis -- ./cusdis-dump.json --dry-run',
      domainFlag: true,
      siteFlag: true,
    },
  },
  get spec() { return this.sources[this.source] },
  get endpoint() { return '/admin/api/ops/import-' + this.source },
  get contentType() { return this.spec.contentType },
  get accept() { return this.spec.accept },
  async run(file) {
    if (!file) return;
    if (file.size > ${MAX_IMPORT_BYTES}) {
      this.error = ${jsq(t("file too large (max {mb} MB)", { mb: MAX_IMPORT_MB }))};
      return;
    }
    this.busy = true; this.error = null; this.result = null;
    try {
      // arrayBuffer, not text(): a gzipped export is not valid UTF-8, and
      // .text() would replace every byte it can't decode before the server
      // ever saw it. The Worker sniffs the gzip magic off the raw bytes.
      const body = await file.arrayBuffer();
      const r = await fetch(this.endpoint, {
        method: 'POST',
        headers: {
          'content-type': this.contentType,
          'x-dry-run': this.dryRun ? '1' : '0',
          'x-include-deleted': this.includeDeleted ? '1' : '0',
          'x-include-spam': this.includeSpam ? '1' : '0',
          // Only the multi-site sources read it (Comentario's domain,
          // Cusdis' project id), and only a non-empty value means anything
          // — sending it blank would still be an empty header.
          ...(this.spec.domainFlag &amp;&amp; this.domain.trim()
            ? { 'x-import-domain': this.domain.trim() }
            : {}),
          // Only the sources that store a path rather than a URL read it
          // (isso always, Cusdis when a page has no url of its own).
          ...(this.spec.siteFlag &amp;&amp; this.site.trim()
            ? { 'x-import-site': this.site.trim() }
            : {}),
        },
        body,
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || ${jsq(t("import failed"))});
      this.result = j;
    } catch (e) {
      this.error = e.message || ${jsq(t("import failed"))};
    } finally {
      this.busy = false;
    }
  }
}">
  <h3>${t("Import comments")}</h3>
  <p>
    <label style="display:inline-flex;gap:0.3rem;align-items:center">
      ${t("Source")}
      <select x-model="source" :disabled="busy">
        <option value="disqus">Disqus</option>
        <option value="remark42">Remark42</option>
        <option value="comentario">Comentario / Commento</option>
        <option value="isso">isso</option>
        <option value="cusdis">Cusdis</option>
      </select>
    </label>
  </p>
  <p class="muted" x-show="source === 'disqus'">${t("Uploads a Disqus comment-export XML file — gzipped ({gz}) or not — and ingests it into D1. Idempotent: re-running the same file is a no-op (deduplicated by Disqus comment ID). Imported HTML is stripped and re-rendered through the standard markdown allowlist.", { gz: "<code>.xml.gz</code>" })}</p>
  <p class="muted" x-show="source === 'remark42'">${t("Uploads a Remark42 backup — the {gz} that {backup} writes nightly, or the plain JSONL the export API streams. Idempotent, deduplicated by Remark42 comment ID. Bodies come from the markdown the author typed where Remark42 kept it, and from its rendered HTML where it did not. Pages are reconstructed from comment URLs, because a Remark42 export carries no page records.", {
		gz: "<code>.gz</code>",
		backup: "<code>backup</code>",
	})}</p>
  <p class="muted" x-show="source === 'comentario'">${t("Uploads a Comentario export — the single JSON document its admin UI writes, gzipped or not — or a legacy Commento one. The document's own {version} field picks the reader, so both go here. Idempotent, deduplicated by the source's comment ID. Comentario stores markdown, so bodies come across as the author typed them. What is marked spam is a comment a human moderator rejected; neither product has a spam classifier.", { version: "<code>version</code>" })}</p>
  <p class="muted" x-show="source === 'isso'">${t("isso ships no export at all — {db} is its data store, read directly by the isso server itself. Run {dump} against that file on the machine that has it, then upload the JSON it writes here. Idempotent, deduplicated by isso's own comment id. isso stores markdown, so bodies pass through unchanged. Pending comments land in the moderation queue. Tick \"include deleted\" to keep isso's tombstones — it only retains one while it still has replies, so dropping it leaves those replies with no parent.", {
		db: "<code>comments.db</code>",
		dump: "<code>npm run dump-isso</code>",
	})}</p>
  <p class="muted" x-show="source === 'cusdis'">${t("Cusdis is deprecated upstream and ships no export — {db} is its data store. Run {dump} against that file on the machine that has it, then upload the JSON it writes here. Idempotent, deduplicated by Cusdis' own comment id. Cusdis stores markdown, so bodies pass through unchanged. Unapproved comments land in the moderation queue. Tick \"include deleted\" to keep soft-deleted comments — Cusdis keeps their author and text, and a deleted parent's replies otherwise become top-level. A project you deleted in Cusdis is left out unless you name its id below.", {
		db: "<code>db.sqlite</code>",
		dump: "<code>npm run dump-cusdis</code>",
	})}</p>
  <p x-show="spec.domainFlag">
    <label style="display:inline-flex;gap:0.3rem;align-items:center">
      <span x-text="source === 'cusdis' ? ${jsq(t("Project (optional)"))} : ${jsq(t("Domain (optional)"))}"></span>
      <input type="text" x-model="domain" :disabled="busy"
             :placeholder="source === 'cusdis' ? ${jsq(t("project id UUID"))} : ${jsq(t("domainId UUID, or a host for Commento v1"))}"
             style="min-width:22rem">
    </label>
  </p>
  <p class="muted" x-show="spec.domainFlag &amp;&amp; source !== 'cusdis'">${t("Both products are multi-site and neither namespaces page paths by site, so an export carrying two domains is refused rather than flattened — two sites' {about} would silently become one page here. Leave this blank for a single-domain export; if the import is refused, the error names the domains it found, and you run it once per domain.", { about: "<code>/about</code>" })}</p>
  <p class="muted" x-show="source === 'cusdis'">${t("One Cusdis database holds every project (site) you created, and pages on two projects can share a path, so a dump carrying two projects is refused rather than flattened. Leave this blank for a single-project dump; if the import is refused, the error names each project's id and title, and you run it once per project — by id, since Cusdis does not keep titles unique.")}</p>
  <p x-show="spec.siteFlag">
    <label style="display:inline-flex;gap:0.3rem;align-items:center">
      ${t("Site origin (optional)")}
      <input type="url" x-model="site" :disabled="busy"
             placeholder="https://blog.example.com"
             style="min-width:22rem">
    </label>
  </p>
  <p class="muted" x-show="source === 'isso'">${t("isso stores paths, not URLs — {uri} has no host of its own. Without an origin here, imported pages have no permalink URL until you set one by hand; with it, each thread's link is resolved against this origin.", { uri: "<code>threads.uri</code>" })}</p>
  <p class="muted" x-show="source === 'cusdis'">${t("A Cusdis page's URL is whatever the host page passed as {attr}, and it is often empty. Pages that have one keep it; for the rest, an origin here resolves the page's path into a permalink, and without one they have no URL until you set one by hand.", { attr: "<code>data-page-url</code>" })}</p>
  <p>
    <label style="display:inline-flex;gap:0.3rem;align-items:center;margin-right:0.8rem">
      <input type="checkbox" x-model="dryRun"> ${t("Dry run (parse + plan only)")}
    </label>
    <label style="display:inline-flex;gap:0.3rem;align-items:center;margin-right:0.8rem">
      <input type="checkbox" x-model="includeDeleted"> ${t("Include deleted")}
    </label>
    <label style="display:inline-flex;gap:0.3rem;align-items:center">
      <input type="checkbox" x-model="includeSpam"> ${t("Include spam")}
    </label>
  </p>
  <p style="display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap">
    <input type="file" :accept="accept"
           :disabled="busy"
           @change="selectedFile = $event.target.files[0] || null; selectedFileName = selectedFile ? selectedFile.name : ''; $event.target.value = ''; if (selectedFile) run(selectedFile)">
    <button type="button" class="btn" :disabled="busy || !selectedFile" @click="run(selectedFile)">${t("Run import")}</button>
    <span class="muted" x-show="selectedFileName" x-text="selectedFileName"></span>
  </p>
  <p class="muted" x-show="busy">${t("Importing… don't navigate away.")}</p>
  <pre x-show="result" x-text="result &amp;&amp; JSON.stringify(result, null, 2)"
       style="background:var(--bg);padding:0.6rem;border-radius:4px;font-size:0.85rem"></pre>
  <p style="color:var(--bad)" x-show="error" x-text="error"></p>
  <p class="muted">${t("Max upload: {mb} MB, and a gzipped file must also stay under {mb} MB once expanded. For larger exports use the CLI: {cli}.", { mb: MAX_IMPORT_MB, cli: '<code x-text="spec.cli"></code>' })}</p>
</div>
`;
};
