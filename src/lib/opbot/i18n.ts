/**
 * Operator-bot locale layer (fork addition).
 *
 * The Telegram operator bot speaks English by default (the upstream behaviour,
 * which every existing test asserts). Setting `BOT_LOCALE` — or, when that is
 * unset, `ADMIN_LOCALE` — to a Simplified Chinese tag switches the bot's
 * notifications, buttons, slash-command replies, prompts and digest to
 * Simplified Chinese. English stays the source text: every translated string is
 * looked up by its English source sentence, so an untranslated string falls
 * back to English per key.
 *
 * Translators are per-call values (`botT(locale)`), never module state: one
 * Worker isolate serves concurrent requests.
 */
import { adminLocaleOf } from "../../admin-ui/i18n";

export type BotLocale = "en" | "zh-Hans";

export type BotVars = Readonly<Record<string, string | number>>;

export type BotT = (source: string, vars?: BotVars) => string;

/** Normalise a `BOT_LOCALE` value to a supported bot locale. */
export const botLocaleOf = (raw: unknown): BotLocale => adminLocaleOf(raw);

/**
 * Resolve the bot's locale from the env: `BOT_LOCALE` wins, `ADMIN_LOCALE` is
 * the fallback (so one `ADMIN_LOCALE = "zh-Hans"` localises admin + bot), and
 * English is the default.
 */
export const botLocaleFor = (env: {
	BOT_LOCALE?: string | undefined;
	ADMIN_LOCALE?: string | undefined;
}): BotLocale => botLocaleOf(env.BOT_LOCALE ?? env.ADMIN_LOCALE);

const interpolate = (template: string, vars?: BotVars): string => {
	if (!vars) return template;
	return template.replace(/\{(\w+)\}/g, (whole, name: string) =>
		name in vars ? String(vars[name]) : whole,
	);
};

/**
 * English source → Simplified Chinese. Keys are the exact English sentences
 * sent to Telegram (with `{name}` placeholders for dynamic parts); values are
 * Telegram `parse_mode=HTML` markup, so `&lt;` / `&gt;` stay escaped.
 */
export const BOT_ZH_HANS: Readonly<Record<string, string>> = {
	// Gate / toast messages (en.ts `telegram.*`).
	"This Telegram account isn't linked. Open the admin panel → Telegram to link it.":
		"这个 Telegram 账号尚未关联。请到后台「Telegram」页面完成关联。",
	"Your account doesn't have moderation access.": "你的账号没有评论管理权限。",
	"Unknown or expired action.": "操作无效或已过期。",
	"That comment no longer exists.": "这条评论已不存在。",
	"✓ {action} applied": "✓ {action}",
	"✓ Resolved {count} report(s)": "✓ 已忽略 {count} 条举报",
	"✓ Banned the comment author": "✓ 已拉黑该评论作者",
	"Not banned: that is you, or the last admin who can still sign in.":
		"未拉黑：对方是你本人，或最后一位仍可登录的管理员。",
	"✅ Linked to {name}. You'll get operator notifications and can moderate from here.":
		"✅ 已关联 {name}。之后你会收到管理通知，也可以直接在这里管理评论。",
	"That link code is invalid or expired. Generate a fresh one in the admin panel.":
		"关联码无效或已过期，请到后台重新生成。",
	"Linking failed: that operator account no longer exists.":
		"关联失败：该管理员账号已不存在。",
	"Slow down a moment and try again.": "操作太快了，请稍后再试。",
	"Send /start &lt;code&gt; with a code from the admin Telegram page to link your operator account.":
		"请发送 /start &lt;code&gt;（把 &lt;code&gt; 换成后台 Telegram 页面里的关联码）来关联管理员账号。",

	// Force-reply prompts. The Chinese wording is matched by PROMPT_RE in
	// src/routes/telegram.ts — keep the two in sync.
	"Ban reason for comment <code>{id}</code> — send the reason as a reply to this message, {mention}.":
		"拉黑原因（评论 <code>{id}</code>）——请直接回复这条消息填写原因，{mention}。",
	"Reply to comment <code>{id}</code> — send your text as a reply to this message, {mention}.":
		"回复评论 <code>{id}</code> —— 请直接回复这条消息发送内容，{mention}。",
	"Reply to comment <code>{id}</code>:": "回复评论 <code>{id}</code>：",
	"✏️ Write custom": "✏️ 自定义回复",
	"Reply posted by {name}": "回复已发布 · {name}",

	// Queue / stats / comment / user / help readouts.
	"Queue is empty 🎉": "队列已清空 🎉",
	"Review ▶": "开始审核 ▶",
	"<b>Moderation queue</b>": "<b>审核队列</b>",
	"⏳ Pending: <b>{n}</b>": "⏳ 待审核：<b>{n}</b>",
	"🚩 Reported: <b>{n}</b>": "🚩 待处理举报：<b>{n}</b>",
	"🚫 Spam: <b>{n}</b>": "🚫 垃圾评论：<b>{n}</b>",
	"Most flagged: <code>{slug}</code> ({n})":
		"被举报最多：<code>{slug}</code>（{n}）",
	"Oldest pending: {age} ago": "最早的待审核：{age}前",
	"open": "打开",
	"<b>Stats</b>": "<b>统计</b>",
	"💬 Comments: <b>{n}</b> ({pending} pending)":
		"💬 评论：<b>{n}</b>（待审核 {pending}）",
	"👥 Users: <b>{n}</b> ({banned} banned)":
		"👥 用户：<b>{n}</b>（已封禁 {banned}）",
	"🚫 Spam rate (7d): <b>{pct}%</b> ({spam}/{total})":
		"🚫 垃圾评论占比（7 天）：<b>{pct}%</b>（{spam}/{total}）",
	"Usage: /comment &lt;id&gt;": "用法：/comment &lt;id&gt;",
	"<b>Comment</b> <code>{id}</code>": "<b>评论</b> <code>{id}</code>",
	"Status: <b>{status}</b>": "状态：<b>{status}</b>",
	" · {n} open report(s)": " · {n} 条未处理举报",
	"Author: {name}": "作者：{name}",
	"On: <code>{slug}</code> · {age} ago": "文章：<code>{slug}</code> · {age}前",
	"🔍 Open in admin": "🔍 后台管理",
	"Usage: /user &lt;id&gt;": "用法：/user &lt;id&gt;",
	"<b>User</b> <code>{id}</code>": "<b>用户</b> <code>{id}</code>",
	"No such user.": "没有这个用户。",
	"Name: {name}": "昵称：{name}",
	"Role: <b>{role}</b>": "角色：<b>{role}</b>",
	"Provider: {provider}": "登录方式：{provider}",
	"Joined: {age} ago": "注册：{age}前",
	"Not banned": "未封禁",
	"Banned — reason no longer available": "已封禁 —— 原因已不可查",
	"Banned — {reason}": "已封禁 —— {reason}",
	"Banned — no reason given": "已封禁 —— 未填写原因",
	"Usage: /unban &lt;id&gt;": "用法：/unban &lt;id&gt;",
	"You can't unban a moderator or admin.": "不能解封版主或管理员。",
	"Unbanned {name}.": "已解封 {name}。",
	"<b>Garrul operator bot</b>": "<b>Garrul 管理机器人</b>",
	"/queue — pending + reported counts": "/queue — 待审核与待处理举报数量",
	"/stats — totals and 7-day spam rate": "/stats — 评论总量与 7 天垃圾评论占比",
	"/comment &lt;id&gt; — a comment's status + author":
		"/comment &lt;id&gt; — 查看评论状态与作者",
	"/user &lt;id&gt; — a user's role + status":
		"/user &lt;id&gt; — 查看用户角色与状态",
	"/unban &lt;id&gt; — lift a ban": "/unban &lt;id&gt; — 解除封禁",

	// Queue cards (cards.ts).
	"Pending comment": "待审核评论",
	"On: {slug} · {age} ago": "文章：{slug} · {age}前",

	// Relative ages (cards.ts relativeAge).
	"{n}m": "{n} 分钟",
	"{n}h": "{n} 小时",
	"{n}d": "{n} 天",

	// Action labels: toasts + doneBy lines (actions.ts, routes/telegram.ts).
	"approve": "approve",
	"spam": "spam",
	"delete": "delete",
	"restore": "restore",
	"resolve": "resolve",
	"ban": "ban",
	"Approved": "已通过",
	"Marked spam": "已标为垃圾评论",
	"Deleted": "已删除",
	"Restored": "已恢复",
	"Reports resolved": "已忽略举报",
	"Banned": "已拉黑",
	"{verb} by {name}": "{verb} · {name}",

	// Reply refusals (reply.ts).
	"That comment was deleted.": "这条评论已被删除。",
	"That thread is too deep to reply to. Reply higher up from the dashboard.":
		"该讨论串嵌套太深，无法再回复。请到后台在更上层回复。",
	"Reply too long (max {max} characters).": "回复太长（最多 {max} 个字符）。",
	"Reply text is empty.": "回复内容为空。",
	"That saved reply isn't available here.": "该快捷回复在此处不可用。",

	// Outbound notification body (webhook-adapters.ts).
	"New comment": "新评论",
	"Edited comment": "评论已编辑",
	"Comment deleted": "评论已删除",
	"Comment approved": "评论已通过",
	"Comment marked spam": "评论被标为垃圾",
	"Comment reported": "评论被举报",
	"🌐 View page": "🌐 查看文章",
	"({n} images)": "（{n} 张图片）",

	// Daily digest (telegram-digest.ts).
	"<b>Garrul daily digest</b>": "<b>Garrul 每日摘要</b>",
	"• Pending: <b>{n}</b>": "• 待审核：<b>{n}</b>",
	"• Open reports: <b>{n}</b>": "• 待处理举报：<b>{n}</b>",
	" — most on <code>{slug}</code> ({n})":
		" —— 最多的是 <code>{slug}</code>（{n}）",
	"• Spam (7d): <b>{pct}%</b> of {total}":
		"• 垃圾评论（7 天）：<b>{pct}%</b>（共 {total} 条）",
	"• Banned users: <b>{n}</b>": "• 已封禁用户：<b>{n}</b>",
	"• Oldest pending: <b>{age}</b> old": "• 最早的待审核：<b>{age}</b>前",
	"Open moderation queue": "打开审核队列",

	// Telegram keyboard labels (cards.ts / telegram.ts).
	"通过": "通过",
	"恢复": "恢复",
	"删除": "删除",
	"回复": "回复",
	"拉黑": "拉黑",
	"填写理由拉黑": "填写理由拉黑",
	"忽略举报": "忽略举报",
	"下一条": "下一条",
	"评论后台管理": "评论后台管理",
};

/** Build a translator bound to one bot locale. */
export const botT = (locale: BotLocale): BotT => {
	if (locale !== "zh-Hans") return (source, vars) => interpolate(source, vars);
	return (source, vars) =>
		interpolate(BOT_ZH_HANS[source] ?? source, vars);
};
