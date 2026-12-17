/**
 * Simplified Chinese server strings.
 *
 * The widget (reader-facing comment UI) has its own table in
 * src/i18n/widget/zh-Hans.ts. This server table starts with the Telegram
 * operator bot's gate messages (fork addition); everything else the server
 * renders — API error bodies, subscription pages, transactional mail, Atom
 * feeds — falls back to the English source per key.
 */
import type { LocaleTable } from "./index";

export const zhHans = {
	"ssr.title": "评论",
	"ssr.empty": "暂无评论。",
	"telegram.not_linked":
		"这个 Telegram 账号尚未关联。请到后台「Telegram」页面完成关联。",
	"telegram.not_authorized": "你的账号没有评论管理权限。",
	"telegram.unknown_action": "操作无效或已过期。",
	"telegram.comment_not_found": "这条评论已不存在。",
	"telegram.action_applied": "✓ {action}",
	"telegram.reports_resolved": "✓ 已忽略 {count} 条举报",
	"telegram.author_banned": "✓ 已拉黑该评论作者",
	"telegram.ban_refused":
		"未拉黑：对方是你本人，或最后一位仍可登录的管理员。",
	"telegram.link_ok":
		"✅ 已关联 {name}。之后你会收到管理通知，也可以直接在这里管理评论。",
	"telegram.link_invalid": "关联码无效或已过期，请到后台重新生成。",
	"telegram.link_user_missing": "关联失败：该管理员账号已不存在。",
	"telegram.ratelimited": "操作太快了，请稍后再试。",
	"telegram.start_help":
		"请发送 /start &lt;code&gt;（把 &lt;code&gt; 换成后台 Telegram 页面里的关联码）来关联管理员账号。",
} satisfies LocaleTable;
