/**
 * Server-rendered comment fragment (`GET /ssr/:slug`).
 *
 * The embed widget paints into a shadow root, which crawlers that don't run
 * JavaScript never see. This module turns the same first page the widget
 * mounts into semantic HTML a host can inline inside `#garrul` at build time
 * (TypechoHub's static pages do), so the thread is in the document source.
 *
 * Rendering is pure — no DB, no request — so the markup is unit-testable with
 * plain tree fixtures. Two rules matter for safety:
 *
 *   - `body_html` is included as-is: it was already sanitized when the comment
 *     was rendered (the feed relies on the same contract).
 *   - Everything else (author names, ids, dates, labels) is HTML-escaped here.
 *     `flatten_from` is a flattened reply's parent author name, so it is
 *     escaped too.
 *
 * The inline `<style>` is intentionally tiny and scoped under `.gr-ssr` so the
 * fragment reads reasonably on a host page before (or without) the widget
 * bundle loading. It carries no colors that assume a light background: the
 * host theme's text color is inherited.
 */
import type { Translator } from "../i18n";
import type { TreeNode } from "./tree";

const escapeHtml = (s: string | null | undefined): string => {
	if (s == null) return "";
	return String(s)
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#39;");
};

const STYLE =
	".gr-ssr{font:inherit;line-height:1.6}" +
	".gr-ssr-title{font-size:1.15em;margin:0 0 .75em}" +
	".gr-ssr-list,.gr-ssr-replies{list-style:none;margin:0;padding:0}" +
	".gr-ssr-replies{margin-left:1.25rem;padding-left:.9rem;border-left:2px solid rgba(128,128,128,.3)}" +
	".gr-ssr-comment{padding:.5rem 0}" +
	".gr-ssr-meta{display:flex;gap:.5rem;align-items:baseline;font-size:.875em;opacity:.75;margin-bottom:.25em}" +
	".gr-ssr-author{font-weight:600;opacity:1}" +
	".gr-ssr-reply-to{font-size:.875em;opacity:.75;margin:0 0 .25em}" +
	".gr-ssr-body>:first-child{margin-top:0}" +
	".gr-ssr-body>:last-child{margin-bottom:0}" +
	".gr-ssr-empty{opacity:.7}";

const renderNode = (node: TreeNode): string => {
	const id = escapeHtml(node.id);
	const author = escapeHtml(node.author?.name ?? "");
	const iso = new Date(node.created_at).toISOString();
	const day = iso.slice(0, 10);
	const replyTo = node.flatten_from
		? `<p class="gr-ssr-reply-to">@${escapeHtml(node.flatten_from)}</p>`
		: "";
	const body = node.body_html
		? `<div class="gr-ssr-body">${node.body_html}</div>`
		: "";
	const replies = node.replies?.length
		? `<ol class="gr-ssr-replies">${node.replies.map(renderNode).join("")}</ol>`
		: "";
	return (
		`<li class="gr-ssr-thread">` +
		`<article class="gr-ssr-comment" id="garrul-comment-${id}">` +
		`<header class="gr-ssr-meta">` +
		`<span class="gr-ssr-author">${author}</span>` +
		`<time datetime="${iso}">${day}</time>` +
		`</header>` +
		`${replyTo}${body}${replies}` +
		`</article>` +
		`</li>`
	);
};

/**
 * One self-contained fragment: `<section data-garrul-ssr>` with the heading,
 * the threads, or the empty-state line. The `data-garrul-ssr` marker is what
 * hosts check before inlining, so a proxy error page never lands in `#garrul`.
 */
export const renderSsrFragment = (
	threads: TreeNode[],
	t: Translator,
): string => {
	const heading = `<h2 class="gr-ssr-title">${escapeHtml(t("ssr.title"))}</h2>`;
	const list = threads?.length
		? `<ol class="gr-ssr-list">${threads.map(renderNode).join("")}</ol>`
		: `<p class="gr-ssr-empty">${escapeHtml(t("ssr.empty"))}</p>`;
	return (
		`<section class="gr-ssr" data-garrul-ssr>` +
		`<style>${STYLE}</style>` +
		`${heading}${list}` +
		`</section>`
	);
};
