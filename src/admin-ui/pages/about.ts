import type { ReleaseSummary } from "../../lib/version-check";
import {
	CURRENT_VERSION,
	REPO_NAME,
	REPO_OWNER,
} from "../../lib/version.gen";
import { escapeHtml } from "../escape";
import { adminT, type AdminLocale, type AdminT } from "../i18n";

const REPO_URL = `https://github.com/${REPO_OWNER}/${REPO_NAME}`;

const formatDate = (iso: string): string => {
	if (!iso) return "";
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return "";
	return d.toISOString().slice(0, 10);
};

const renderRelease = (r: ReleaseSummary, t: AdminT): string => {
	const date = formatDate(r.publishedAt);
	const dateHtml = date ? `<span class="muted"> · ${escapeHtml(date)}</span>` : "";
	// r.bodyHtml is sanitized at cache-write time via renderMarkdown — do not re-escape.
	const body =
		r.bodyHtml ||
		`<p class="muted">${t("No release notes.")}</p>`;
	return `
<article class="release-card">
  <h3 class="release-head">
    <a href="${escapeHtml(r.url)}" target="_blank" rel="noopener">${escapeHtml(r.tag)}</a>
    ${r.name && r.name !== r.tag ? `<span class="release-name">${escapeHtml(r.name)}</span>` : ""}
    ${dateHtml}
  </h3>
  <div class="md release-body">${body}</div>
</article>`;
};

export const renderAbout = (
	releases: ReleaseSummary[] | null,
	locale: AdminLocale = "en",
): string => {
	const t = adminT(locale);
	const releasesHtml =
		releases && releases.length > 0
			? releases.map((r) => renderRelease(r, t)).join("")
			: `<p class="muted">${t("No release data cached yet — reload in a moment.")}</p>`;
	const repoCode = `<code>${escapeHtml(REPO_OWNER)}/${escapeHtml(REPO_NAME)}</code>`;

	return `
<div class="card">
  <h2>${t("About Garrul")}</h2>
  <p>${t("Self-hosted comment system on Cloudflare Workers, D1, and KV.")}</p>
  <p>${t("Running version:")} <code>v${escapeHtml(CURRENT_VERSION)}</code></p>
</div>

<div class="card">
  <h2>${t("Links")}</h2>
  <ul class="link-list">
    <li><a href="${REPO_URL}" target="_blank" rel="noopener">${t("Repository on GitHub")}</a></li>
    <li><a href="${REPO_URL}/releases" target="_blank" rel="noopener">${t("All releases")}</a></li>
    <li><a href="${REPO_URL}/issues" target="_blank" rel="noopener">${t("Report an issue")}</a></li>
    <li><a href="${REPO_URL}/blob/main/README.md" target="_blank" rel="noopener">README</a></li>
    <li><a href="/AGENTS.md" target="_blank" rel="noopener">${t("AGENTS.md (AI integration)")}</a></li>
    <li><a href="${REPO_URL}/blob/main/AGENTS-OPERATE.md" target="_blank" rel="noopener">${t("AGENTS-OPERATE.md (operations)")}</a></li>
  </ul>
  <p class="muted">${t("Operators: run {cmd} from your checkout to see the drift plan against the latest release.", { cmd: "<code>npm run upgrade</code>" })}</p>
</div>

<div class="card">
  <h2>${t("Recent releases")}</h2>
  <p class="muted">${t("Showing up to the 5 most recent releases from {repo}. Cached for 1h.", { repo: repoCode })}</p>
  ${releasesHtml}
</div>`;
};
