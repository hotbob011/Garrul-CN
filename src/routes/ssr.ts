/**
 * GET /ssr/:slug — static HTML fragment of a post's first comment page.
 *
 * Fork addition for hosts that need comment text in the document source
 * without executing JavaScript (search and AI crawlers, no-JS readers). A
 * static-site host — TypechoHub's static pages, for one — fetches this at
 * build time and inlines the fragment inside its `#garrul` mount element; the
 * widget bundle clears those light-DOM children when it mounts, so readers
 * with JS get the live shadow-DOM widget and no duplicate thread.
 *
 * The tree comes from `buildTreePage` with the same arguments the widget's
 * first request uses (anonymous session, operator's default sort, operator's
 * page size), so the fragment is the same slice a reader sees on load. It
 * shares the first-page edge cache with `/api/v1/comments` and writes back on
 * a miss, so a later widget visit benefits too.
 *
 * GET /ssr?slug=<slug> is the same handler for callers that would rather not
 * put the slug in the path.
 *
 * Locale is the operator's default only — like the feeds, the response is
 * cached and the URL carries no locale. `Cache-Control: public, max-age=60`
 * matches the tree cache TTL; a comment mutation busts the shared tree entry in
 * the handling colo, and hosts that inline the fragment only see changes on
 * their next build anyway.
 *
 * Errors: 400 for a missing/invalid slug; a DB failure is the Worker's normal
 * 500 and the host is expected to skip SSR (fail-open) rather than fail its
 * page build. A slug with no comments (or not seen before) returns a valid
 * empty-state fragment.
 */
import { Hono, type Context } from "hono";
import type { Bindings } from "../index";
import {
	buildTreePage,
	SLUG_RE,
	resolveDefaultSort,
	type ListPayload,
} from "./api.comments";
import { loadSettings, type ResolvedFlags, type ResolvedNumbers } from "../lib/settings";
import type { CommentSort } from "../db/queries";
import { resolveLocale } from "../i18n/negotiate";
import { tFor } from "../i18n";
import { renderSsrFragment } from "../lib/ssr";
import { putCache, tryWaitUntil } from "../lib/response-cache";
import { TREE_CACHE_TTL } from "../lib/tree-cache";

type Ctx = Context<{ Bindings: Bindings }>;

const ssr = new Hono<{ Bindings: Bindings }>();

const readPayload = async (
	c: Ctx,
	slug: string,
	flags: ResolvedFlags,
	numbers: ResolvedNumbers,
	sort: CommentSort,
	skipCache: boolean,
): Promise<ListPayload> => {
	const built = await buildTreePage(c.env, c.req.url, {
		slug,
		sort,
		beforeRaw: null,
		session: null,
		flags,
		numbers,
		skipCache,
	});
	if ("cached" in built) {
		try {
			return JSON.parse(built.cached) as ListPayload;
		} catch {
			// Corrupt edge copy: rebuild from D1 and repopulate below.
			if (!skipCache) {
				return readPayload(c, slug, flags, numbers, sort, true);
			}
			throw new Error("corrupt tree cache");
		}
	}
	if (built.store) {
		await putCache(
			built.store,
			JSON.stringify(built.payload),
			TREE_CACHE_TTL,
			tryWaitUntil(c),
		);
	}
	return built.payload;
};

const handle = async (c: Ctx): Promise<Response> => {
	const slug = (c.req.param("slug") ?? c.req.query("slug") ?? "").trim();
	if (!slug) return c.text("missing slug", 400);
	if (!SLUG_RE.test(slug)) return c.text("invalid slug", 400);

	const { flags, numbers, strings } = await loadSettings(c.env);
	const locale = resolveLocale({ operatorDefault: strings.default_locale });
	const t = tFor(locale);
	const sort = resolveDefaultSort(strings, flags);

	const payload = await readPayload(c, slug, flags, numbers, sort, false);
	const html = renderSsrFragment(payload.threads, t);

	c.header("content-type", "text/html; charset=utf-8");
	c.header("cache-control", `public, max-age=${TREE_CACHE_TTL}`);
	return c.body(html);
};

ssr.get("/", handle);
ssr.get("/:slug", handle);

export { ssr };
