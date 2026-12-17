/**
 * GET /ssr/:slug — static HTML fragment of the first comment page.
 *
 * Fork addition: hosts with static pages (TypechoHub) inline this fragment into
 * their `#garrul` mount element at build time so crawlers see the thread without
 * running JS. The renderer is pure and tested directly; the route is tested
 * against real SQLite so the rows are the ones the endpoint serves.
 */
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { Hono } from "hono";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { Bindings } from "../src/index";
import { ssr } from "../src/routes/ssr";
import { renderSsrFragment } from "../src/lib/ssr";
import { tFor } from "../src/i18n";
import type { TreeNode } from "../src/lib/tree";
import { installMockCaches, uninstallMockCaches } from "./helpers/mock-caches";
import { bustSettingsCache } from "../src/lib/settings";

const MIGRATIONS_DIR = join(__dirname, "../src/db/migrations");
const SLUG = "post-123";

// node:sqlite binds positional arguments by parameter index, so the ?1..?N
// numbered placeholders a few queries use need rewriting to anonymous `?` for
// this in-memory SQLite harness (D1 handles them natively).
const expandNumbered = (
	sql: string,
	args: unknown[],
): { sql: string; args: unknown[] } => {
	if (!/\?\d/.test(sql)) return { sql, args };
	const out: unknown[] = [];
	const rewritten = sql.replace(/\?(\d+)?/g, (_m, n: string | undefined) => {
		const idx = n ? Number(n) : out.length + 1;
		out.push(args[idx - 1]);
		return "?";
	});
	return { sql: rewritten, args: out };
};

const makeD1 = (db: DatabaseSync): any => ({
	prepare(sql: string) {
		let bound: unknown[] = [];
		return {
			bind(...args: unknown[]) {
				bound = args;
				return this;
			},
			async run() {
				const q = expandNumbered(sql, bound);
				const r = db.prepare(q.sql).run(...(q.args as never[]));
				return { success: true, meta: { changes: r.changes } };
			},
			async first() {
				const q = expandNumbered(sql, bound);
				return db.prepare(q.sql).get(...(q.args as never[])) ?? null;
			},
			async all() {
				const q = expandNumbered(sql, bound);
				return { results: db.prepare(q.sql).all(...(q.args as never[])) };
			},
		};
	},
	async batch(stmts: { run(): Promise<unknown> }[]) {
		const out = [];
		for (const st of stmts) out.push(await st.run());
		return out;
	},
});

const node = (over: Partial<TreeNode> = {}): TreeNode => ({
	id: "01HC000000000000000000001",
	parent_id: null,
	body_html: "<p>Hello</p>",
	status: "approved",
	edited_at: null,
	deleted_at: null,
	deleted_by: null,
	created_at: Date.UTC(2026, 0, 2, 3, 4, 5),
	author: {
		id: "u1",
		name: "Alice",
		provider: "anon",
		avatar_svg: null,
		avatar_url: null,
	},
	depth: 1,
	flatten_from: null,
	can_reply: true,
	reactions: [],
	score_up: 0,
	score_down: 0,
	my_vote: 0,
	replies: [],
	...over,
});

describe("renderSsrFragment", () => {
	it("wraps the list in a marked section with the localized heading", () => {
		const en = renderSsrFragment([node()], tFor("en"));
		expect(en).toContain('data-garrul-ssr');
		expect(en).toContain('<h2 class="gr-ssr-title">Comments</h2>');
		expect(en).toContain('id="garrul-comment-01HC000000000000000000001"');
		expect(en).toContain("<span class=\"gr-ssr-author\">Alice</span>");
		expect(en).toContain('<time datetime="2026-01-02T03:04:05.000Z">2026-01-02</time>');

		const zh = renderSsrFragment([node()], tFor("zh-Hans"));
		expect(zh).toContain('<h2 class="gr-ssr-title">评论</h2>');
	});

	it("renders an empty state when there are no threads", () => {
		const en = renderSsrFragment([], tFor("en"));
		expect(en).toContain('data-garrul-ssr');
		expect(en).toContain('<p class="gr-ssr-empty">No comments yet.</p>');
		expect(en).not.toContain('<ol class="gr-ssr-list">');

		const zh = renderSsrFragment([], tFor("zh-Hans"));
		expect(zh).toContain('<p class="gr-ssr-empty">暂无评论。</p>');
	});

	it("keeps body_html as rendered and nests replies", () => {
		const child = node({
			id: "01HC000000000000000000002",
			parent_id: "01HC000000000000000000001",
			body_html: "<p>Reply <strong>bold</strong></p>",
			author: { id: "u2", name: "Bob", provider: "anon", avatar_svg: null, avatar_url: null },
			depth: 2,
		});
		const html = renderSsrFragment([node({ replies: [child] })], tFor("en"));
		expect(html).toContain("<p>Hello</p>");
		expect(html).toContain("<p>Reply <strong>bold</strong></p>");
		expect(html).toContain('<ol class="gr-ssr-replies">');
		expect(html).toContain('id="garrul-comment-01HC000000000000000000002"');
		// reply appears after the parent article opens
		expect(html.indexOf("Hello")).toBeLessThan(html.indexOf("Reply <strong>"));
	});

	it("escapes author names, ids and flatten_from but leaves body_html alone", () => {
		const evil = node({
			id: 'x"><script>alert(1)</script>',
			author: {
				id: "u1",
				name: '<img src=x onerror="alert(1)"> & Co',
				provider: "anon",
				avatar_svg: null,
				avatar_url: null,
			},
			flatten_from: "<b>Mallory</b>",
			body_html: "<p>safe body</p>",
		});
		const html = renderSsrFragment([evil], tFor("en"));
		expect(html).not.toContain("<script>");
		expect(html).not.toContain("<img src=x");
		expect(html).not.toContain("<b>Mallory</b>");
		expect(html).toContain("&lt;img src=x onerror=&quot;alert(1)&quot;&gt; &amp; Co");
		expect(html).toContain("@&lt;b&gt;Mallory&lt;/b&gt;");
		expect(html).toContain("<p>safe body</p>");
	});

	it("renders a tombstone without a body", () => {
		const gone = node({
			status: "deleted",
			body_html: "",
			author: { id: "", name: "[deleted]", provider: "anon", avatar_svg: null, avatar_url: null },
		});
		const html = renderSsrFragment([gone], tFor("en"));
		expect(html).toContain('<span class="gr-ssr-author">[deleted]</span>');
		expect(html).not.toContain('<div class="gr-ssr-body">');
	});
});

let sqlite: DatabaseSync;
let env: Bindings;
let nextId = 0;

const seedPost = (slug = SLUG) => {
	sqlite
		.prepare("INSERT INTO posts (slug, title, url, created_at) VALUES (?, ?, ?, ?)")
		.run(slug, "A post", "https://blog.example/post/", 1_700_000_000_000);
};

const seedComment = (
	authorName: string,
	bodyHtml: string,
	opts: { slug?: string; status?: string; createdAt?: number; parentId?: string | null } = {},
) => {
	const uid = `01HU00000000000000000${nextId}`;
	const cid = `01HC00000000000000000${nextId}`;
	nextId++;
	sqlite
		.prepare(
			`INSERT INTO users (id, provider, provider_id, name, is_admin, role, created_at)
			 VALUES (?, 'anon', ?, ?, 0, 'user', ?)`,
		)
		.run(uid, uid, authorName, 1_700_000_000_000);
	sqlite
		.prepare(
			`INSERT INTO comments (id, post_slug, parent_id, user_id, body_md, body_html,
			                       renderer_version, status, created_at, edited_at, depth)
			 VALUES (?, ?, ?, ?, 'md', ?, 1, ?, ?, NULL, ?)`,
		)
		.run(
			cid,
			opts.slug ?? SLUG,
			opts.parentId ?? null,
			uid,
			bodyHtml,
			opts.status ?? "approved",
			opts.createdAt ?? 1_700_000_000_000,
			opts.parentId ? 2 : 1,
		);
	return cid;
};

const fetchSsr = (path = `/${SLUG}`) =>
	new Hono<{ Bindings: Bindings }>()
		.route("/", ssr)
		.request(path, {}, env as unknown as Record<string, unknown>);

beforeEach(async () => {
	nextId = 0;
	installMockCaches();
	await bustSettingsCache({ TREE_CACHE: { delete: async () => {} } } as unknown as Bindings);
	sqlite = new DatabaseSync(":memory:");
	for (const file of readdirSync(MIGRATIONS_DIR)
		.filter((f) => f.endsWith(".sql"))
		.sort()) {
		sqlite.exec(readFileSync(join(MIGRATIONS_DIR, file), "utf8"));
	}
	const kv = {
		get: async () => null,
		put: async () => {},
		delete: async () => {},
	};
	env = {
		DB: makeD1(sqlite),
		ENV: "dev",
		TREE_CACHE: kv,
		ALLOWED_ORIGINS: "https://blog.example",
	} as unknown as Bindings;
});

afterEach(() => {
	uninstallMockCaches();
});

describe("GET /ssr/:slug", () => {
	it("rejects a missing or invalid slug", async () => {
		expect((await fetchSsr("/")).status).toBe(400);
		expect((await fetchSsr("/bad%20slug")).status).toBe(400);
	});

	it("returns an empty-state fragment for a post with no comments", async () => {
		seedPost();
		const res = await fetchSsr();
		expect(res.status).toBe(200);
		expect(res.headers.get("content-type")).toContain("text/html");
		expect(res.headers.get("cache-control")).toBe("public, max-age=60");
		const html = await res.text();
		expect(html).toContain("data-garrul-ssr");
		expect(html).toContain("No comments yet.");
	});

	it("renders approved comments and their replies, excluding pending ones", async () => {
		seedPost();
		const rootId = seedComment("Alice", "<p>Approved root</p>", { createdAt: 1_700_000_001_000 });
		seedComment("Bob", "<p>Approved reply</p>", {
			createdAt: 1_700_000_002_000,
			parentId: rootId,
		});
		seedComment("Carol", "<p>Pending secret</p>", { status: "pending" });

		const html = await (await fetchSsr()).text();
		expect(html).toContain("Approved root");
		expect(html).toContain("Approved reply");
		expect(html).toContain("gr-ssr-replies");
		expect(html).not.toContain("Pending secret");
		expect(html).not.toContain("Carol");
	});

	it("accepts ?slug= as an alternative to the path", async () => {
		seedPost();
		seedComment("Alice", "<p>Query form</p>");
		const html = await (await fetchSsr(`/?slug=${SLUG}`)).text();
		expect(html).toContain("Query form");
	});

	it("serves the operator's default locale for the heading", async () => {
		seedPost();
		seedComment("Alice", "<p>Bonjour</p>");
		sqlite
			.prepare("INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)")
			.run("default_locale", "zh-Hans", Date.now());
		const html = await (await fetchSsr()).text();
		expect(html).toContain('<h2 class="gr-ssr-title">评论</h2>');
	});
});
