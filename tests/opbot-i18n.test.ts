/**
 * Fork addition: operator-bot locale layer (src/lib/opbot/i18n.ts) and the
 * Simplified Chinese Telegram keyboard layout. English remains the default:
 * these tests also pin the English layout so upstream assertions keep holding.
 */
import { describe, expect, it } from "vitest";
import {
	BOT_ZH_HANS,
	botLocaleFor,
	botLocaleOf,
	botT,
} from "../src/lib/opbot/i18n";
import { buttonsFor } from "../src/lib/opbot/cards";
import { replyRefusalText } from "../src/lib/opbot/reply";
import { toInlineKeyboard } from "../src/lib/telegram";
import { renderTelegramBody } from "../src/lib/webhook-adapters";
import { matchPrompt } from "../src/routes/telegram";
import type { WebhookPayload } from "../src/lib/webhook";

const ID = "01HC0000000000000000000000";

describe("botLocaleOf / botLocaleFor", () => {
	it("accepts Simplified Chinese tags and defaults everything else to English", () => {
		for (const tag of ["zh-Hans", "zh", "zh-CN", "zh-SG", "zh-MY", " zh_hans "]) {
			expect(botLocaleOf(tag)).toBe("zh-Hans");
		}
		for (const tag of [undefined, "", "en", "zh-Hant", "zh-TW", "ja"]) {
			expect(botLocaleOf(tag)).toBe("en");
		}
	});

	it("BOT_LOCALE wins; ADMIN_LOCALE is the fallback; English otherwise", () => {
		expect(botLocaleFor({})).toBe("en");
		expect(botLocaleFor({ ADMIN_LOCALE: "zh-Hans" })).toBe("zh-Hans");
		expect(botLocaleFor({ BOT_LOCALE: "zh-CN", ADMIN_LOCALE: "en" })).toBe("zh-Hans");
		expect(botLocaleFor({ BOT_LOCALE: "en", ADMIN_LOCALE: "zh-Hans" })).toBe("en");
	});
});

describe("botT", () => {
	it("returns the English source unchanged for en, and translates zh-Hans", () => {
		expect(botT("en")("Queue is empty 🎉")).toBe("Queue is empty 🎉");
		expect(botT("zh-Hans")("Queue is empty 🎉")).toBe("队列已清空 🎉");
		expect(botT("zh-Hans")("✓ Resolved {count} report(s)", { count: 3 })).toBe("✓ 已忽略 3 条举报");
	});

	it("falls back to English for an untranslated source string", () => {
		expect(botT("zh-Hans")("Not a key in the table")).toBe("Not a key in the table");
	});

	it("keeps every translated placeholder set in sync with its English source", () => {
		for (const [source, translation] of Object.entries(BOT_ZH_HANS)) {
			const names = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
			expect(names(translation)).toEqual(names(source));
		}
	});
});

describe("Simplified Chinese keyboard layout", () => {
	const flat = (rows: ReturnType<typeof buttonsFor>) =>
		rows.flat().map((b) => b.label);

	it("first row is 通过 / 删除 / 回复 / 拉黑 for a pending comment", () => {
		const rows = buttonsFor("pending", { reported: false, locale: "zh-Hans" });
		expect(rows[0]?.map((b) => b.label)).toEqual(["通过", "删除", "回复", "拉黑"]);
		expect(rows[0]?.map((b) => b.action)).toEqual(["approve", "delete", "reply", "ban"]);
	});

	it("uses 恢复 for spam, hides 通过 for approved, and keeps 拉黑 on deleted", () => {
		expect(flat(buttonsFor("spam", { reported: false, locale: "zh-Hans" }))).toEqual([
			"恢复",
			"删除",
			"回复",
			"拉黑",
		]);
		expect(flat(buttonsFor("approved", { reported: false, locale: "zh-Hans" }))).toEqual([
			"删除",
			"回复",
			"拉黑",
		]);
		expect(flat(buttonsFor("deleted", { reported: false, locale: "zh-Hans" }))).toEqual([
			"拉黑",
		]);
	});

	it("puts the admin URL button on row 2 and rarer actions below it", () => {
		const adminUrl = `https://c.example.com/admin/comments/${ID}`;
		const kb = toInlineKeyboard(
			buttonsFor("pending", { reported: true, queue: true, locale: "zh-Hans" }),
			ID,
			["q"],
			{ locale: "zh-Hans", adminUrl },
		);
		const rows = kb.inline_keyboard;
		expect(rows[0]?.map((b) => ("text" in b ? b.text : ""))).toEqual([
			"通过",
			"删除",
			"回复",
			"拉黑",
		]);
		expect(rows[1]).toEqual([{ text: "评论后台管理", url: adminUrl }]);
		const banr = rows[2]?.[0];
		expect(banr).toEqual({
			text: "填写理由拉黑",
			callback_data: `g:banr:${ID}:q`,
		});
		expect(rows[3]?.[0]).toEqual({
			text: "忽略举报",
			callback_data: `g:resolve:${ID}:q`,
		});
		// The Next row never carries the queue extra.
		expect(rows.at(-1)).toEqual([
			{ text: "下一条", callback_data: `g:nx:${ID}` },
		]);
	});

	it("omits the admin URL row when no admin url is known", () => {
		const kb = toInlineKeyboard(
			buttonsFor("pending", { reported: false, locale: "zh-Hans" }),
			ID,
			undefined,
			{ locale: "zh-Hans", adminUrl: null },
		);
		expect(kb.inline_keyboard.map((r) => r.length)).toEqual([4, 1]);
	});

	it("keeps the English layout untouched (labels, ban-with-reason, no URL row)", () => {
		const kb = toInlineKeyboard(
			buttonsFor("pending", { reported: false }),
			ID,
			undefined,
			{ locale: "en", adminUrl: "https://c.example.com/admin/comments/x" },
		);
		expect(kb.inline_keyboard[0]?.map((b) => ("text" in b ? b.text : ""))).toEqual([
			"✅ Approve",
			"🚫 Spam",
		]);
		expect(kb.inline_keyboard[1]?.map((b) => ("text" in b ? b.text : ""))).toEqual([
			"🗑 Delete",
			"⛔ Ban author",
			"⛔ Ban with reason",
			"↩️ Reply",
		]);
		expect(kb.inline_keyboard).toHaveLength(2);
	});
});

describe("Chinese refusal and notification text", () => {
	it("replyRefusalText defaults to English and translates on request", () => {
		expect(replyRefusalText("comment_not_found")).toBe("That comment no longer exists.");
		expect(replyRefusalText("body_too_long", 4000, "zh-Hans")).toBe(
			"回复太长（最多 4000 个字符）。",
		);
		expect(replyRefusalText("saved_reply_not_visible", undefined, "zh-Hans")).toBe(
			"该快捷回复在此处不可用。",
		);
	});

	it("renderTelegramBody switches the notification to Chinese with the requested keyboard", async () => {
		const payload: WebhookPayload = {
			event: "comment.posted",
			comment_id: ID,
			post_slug: "hello-world",
			user_id: "01HU000000000000000000",
			ts: 1700000000000,
		};
		const row = {
			comments: {
				id: ID,
				post_slug: "hello-world",
				body_md: "Hello *world*",
				body_html: "<p>hello</p>",
				renderer_version: 1,
				status: "pending",
				edited_at: null,
				deleted_at: null,
				ip_hash: null,
				user_agent: null,
				created_at: 1_700_000_000_000,
				parent_id: null,
				user_id: "01HU000000000000000000",
			},
			users: {
				id: "01HU000000000000000000",
				name: "Alice",
				avatar_url: null,
				provider: "github",
				email: null,
				is_admin: 0,
				is_banned: 0,
				role: "user",
				created_at: 0,
				updated_at: 0,
			},
			posts: { slug: "hello-world", title: "Hello, world!", url: null, created_at: 0 },
		};
		let lastSql = "";
		const db = {
			prepare(sql: string) {
				lastSql = sql;
				return {
					bind() {
						return this;
					},
					async first() {
						if (lastSql.includes("FROM comments")) return row.comments;
						if (lastSql.includes("FROM users")) return row.users;
						if (lastSql.includes("FROM posts")) return row.posts;
						return null;
					},
					async all() {
						return { results: [] };
					},
					async run() {
						return {};
					},
				};
			},
		} as unknown as Parameters<typeof renderTelegramBody>[0];

		const zh = JSON.parse(
			await renderTelegramBody(db, payload, {
				baseUrl: "https://c.example.com",
				chatId: "1",
				locale: "zh-Hans",
			}),
		);
		expect(zh.text).toContain("<b>新评论</b> · <b>Alice</b> · <code>Hello, world!</code>");
		expect(zh.text).toContain("🔍 后台管理");
		const rows = zh.reply_markup.inline_keyboard;
		expect(rows[0].map((b: { text: string }) => b.text)).toEqual([
			"通过",
			"删除",
			"回复",
			"拉黑",
		]);
		expect(rows[1]).toEqual([
			{ text: "评论后台管理", url: `https://c.example.com/admin/comments/${ID}` },
		]);

		const en = JSON.parse(
			await renderTelegramBody(db, payload, { baseUrl: "https://c.example.com", chatId: "1" }),
		);
		expect(en.text).toContain("<b>New comment</b> by <b>Alice</b> on ");
		expect(en.text).toContain("🔍 Open in admin");
		expect(en.reply_markup.inline_keyboard[0].map((b: { text: string }) => b.text)).toEqual([
			"✅ Approve",
			"🚫 Spam",
		]);
	});
});

describe("force-reply prompts round-trip through matchPrompt", () => {
	const plain = (html: string) => html.replace(/<[^>]+>/g, "");
	const zh = botT("zh-Hans");
	const en = botT("en");
	const id = "01HC0000000000000000000000";

	it("matches the English ban-reason and reply prompts", () => {
		const ban = plain(
			en(
				"Ban reason for comment <code>{id}</code> — send the reason as a reply to this message, {mention}.",
				{ id, mention: "@Boss" },
			),
		);
		expect(matchPrompt(ban)).toEqual({ kind: "ban", id });
		const reply = plain(
			en(
				"Reply to comment <code>{id}</code> — send your text as a reply to this message, {mention}.",
				{ id, mention: "@Moddy" },
			),
		);
		expect(matchPrompt(reply)).toEqual({ kind: "reply", id });
	});

	it("matches the Chinese prompts (Telegram strips the tags before echoing them back)", () => {
		const ban = plain(
			zh("Ban reason for comment <code>{id}</code> — send the reason as a reply to this message, {mention}.", {
				id,
				mention: "Boss",
			}),
		);
		expect(ban.startsWith("拉黑原因（评论 ")).toBe(true);
		expect(matchPrompt(ban)).toEqual({ kind: "ban", id });
		const reply = plain(
			zh("Reply to comment <code>{id}</code> — send your text as a reply to this message, {mention}.", {
				id,
				mention: "Moddy",
			}),
		);
		expect(reply.startsWith("回复评论 ")).toBe(true);
		expect(matchPrompt(reply)).toEqual({ kind: "reply", id });
		expect(matchPrompt("a plain message")).toBeNull();
	});
});
