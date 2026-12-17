/**
 * Simplified Chinese admin strings — moderation pages (queue, comment detail,
 * reply composer, moderator notes).
 *
 * Keys are the exact English source strings passed to `t(...)` / `t.n(...)`.
 * This chunk is spread after ZH_CORE in zh-Hans.ts, so a key defined here
 * wins over the same key there (see "Spam").
 */
export const ZH_MODERATION: Record<string, string> = {
	// ── Queue: status tabs & filters ───────────────────────────────────────
	all: "全部",
	approved: "已通过",
	deleted: "已删除",
	reported: "被举报",
	"filter:": "筛选：",
	"search body": "搜索正文",
	"post slug": "文章 slug",
	"from (UTC)": "起始日期（UTC）",
	"to (UTC, inclusive)": "结束日期（UTC，含当天）",
	"user:": "用户：",
	Filter: "筛选",
	clear: "清除",

	// ── Queue: lifecycle bar ───────────────────────────────────────────────
	thread: "评论串",
	closed: "已关闭",
	open: "开放",
	"Open comments": "开放评论",
	"Close comments": "关闭评论",
	"Comments closed for this thread": "该评论串已关闭评论",
	"Comments reopened for this thread": "该评论串已重新开放评论",
	"Failed: ": "失败：",

	// ── Queue: table ───────────────────────────────────────────────────────
	Status: "状态",
	Author: "作者",
	"Vote score": "投票分数",
	Score: "分数",
	Meta: "元信息",
	Body: "正文",
	Actions: "操作",
	"up / down": "赞成 / 反对",
	"No comments match.": "没有符合条件的评论。",
	"(deleted user)": "（已删除用户）",
	"this account": "该账号",
	"this comment": "此评论",
	"Open page in new tab": "在新标签页中打开页面",
	view: "查看",
	"Details →": "详情 →",
	"Copy comment ID": "复制评论 ID",
	"ID copied": "已复制 ID",
	"← First": "← 第一页",
	"Next →": "下一页 →",
	end: "到底了",
	selected: "已选",
	Clear: "清除",

	// ── Queue: relative time & audit strip ─────────────────────────────────
	"{m}m ago": "{m} 分钟前",
	"{h}h ago": "{h} 小时前",
	"{d}d ago": "{d} 天前",
	"{action} by {who} · {when}": "{when} 由 {who} 执行 {action}",

	// ── Queue: badges & hints ──────────────────────────────────────────────
	"Direct replies to this comment, any status": "此评论的直接回复，不限状态",
	"↳ {n} direct reply": "↳ {n} 条直接回复",
	"↳ {n} direct replies": "↳ {n} 条直接回复",
	"{n} open report": "{n} 条待处理举报",
	"{n} open reports": "{n} 条待处理举报",
	"{n} moderator note on {about}": "{about}有 {n} 条版主备注",
	"{n} moderator notes on {about}": "{about}有 {n} 条版主备注",

	// ── Queue & detail: actions / toasts ───────────────────────────────────
	Approve: "通过",
	Approved: "已通过",
	// Used for the dashboard column header and as the queue/detail action
	// button, where "垃圾评论" reads as a verb.
	Spam: "垃圾评论",
	"Marked as spam": "已标记为垃圾评论",
	Delete: "删除",
	Deleted: "已删除",
	Restore: "恢复",
	Restored: "已恢复",
	Reply: "回复",
	Pin: "置顶",
	Unpin: "取消置顶",

	// ── Queue: keyboard shortcut descriptions (QUEUE_SHORTCUTS) ────────────
	// Looked up through a variable (`t(desc)`), so they are not caught by the
	// literal-key scan. The queue strip lowercases the English label; Chinese
	// is unaffected by toLowerCase().
	"Move the row cursor": "移动行光标",
	"Approve the row under the cursor": "通过光标所在行的评论",
	"Mark it as spam": "标为垃圾评论",
	"Delete it (asks first)": "删除（会先确认）",
	"Reply to it": "回复该评论",
	"Clear the cursor": "清除光标",

	"Action failed": "操作失败",
	"Bulk failed": "批量操作失败",
	"bulk action failed: ": "批量操作失败：",
	"action failed: ": "操作失败：",
	"Delete this comment?": "删除这条评论？",
	"Cannot ": "无法 ",
	" a comment that is already ": "，该评论已是 ",
	"Nothing to reply to on a ": "无法回复一条 ",
	" comment": " 状态的评论",
	" comment(s)?": " 条评论？",
	" comment(s)": " 条评论",
	"Reply to this comment": "回复这条评论",
	Cancel: "取消",

	// ── Comment detail ─────────────────────────────────────────────────────
	"Spam verdicts": "垃圾判定",
	Verdict: "判定",
	When: "时间",
	Raw: "原始结果",
	"(no reason given)": "（未填写原因）",
	"Reports dismissed": "已忽略举报",
	"Dismiss reports": "忽略举报",
	"Reader reports ({open} open / {total} total)": "读者举报（待处理 {open} / 共 {total}）",
	Reason: "原因",
	Action: "操作",
	Admin: "管理员",
	"Author is already banned.": "该作者已被封禁。",
	"Ban this anonymous author? This blocks their hashed IP (the whole network egress) — behind shared IPs/CGNAT it can also block bystanders. Continue?":
		"封禁这位匿名作者？这会封禁其哈希 IP（整个网络出口）——在共享 IP 或 CGNAT 环境下，也可能波及无关访客。是否继续？",
	"Ban this author? They will no longer be able to comment. Continue?":
		"封禁该作者？对方将无法再发表评论。是否继续？",
	"ban failed: ": "封禁失败：",
	"Author banned": "已封禁作者",
	"Ban author": "封禁作者",
	"Mark this comment and every reply below it as spam?":
		"将这条评论及其下方的所有回复都标记为垃圾评论？",
	"Spam thread": "整串标为垃圾评论",
	Parent: "父评论",
	"Replies ({n})": "回复（{n}）",
	"IP-hash siblings ({n})": "同 IP 哈希评论（{n}）",
	"Same IP-hash": "同 IP 哈希",
	"Other comments by this author (latest 5)": "该作者的其他评论（最近 5 条）",
	Recent: "最近",
	"← back to queue": "← 返回审核队列",
	"Thread too large (over 100 comments). Use bulk spam.":
		"评论串过大（超过 100 条评论），请使用批量标记垃圾评论。",
	Pinned: "已置顶",
	Unpinned: "已取消置顶",
	"Thread marked spam": "已将整个评论串标记为垃圾评论",
	Comment: "评论",
	Selected: "当前选中",
	"Raw markdown": "原始 Markdown",
	"Audit history for this comment": "此评论的审计记录",

	// ── Reply composer ─────────────────────────────────────────────────────
	"Could not load saved replies": "无法加载快捷回复",
	"Load failed": "加载失败",
	"Preview failed: ": "预览失败：",
	"Preview failed": "预览失败",
	"Post failed: ": "发布失败：",
	"Post failed": "发布失败",
	"Reply posted — subscribers notified": "回复已发布，已通知订阅者",
	"Reply posted": "回复已发布",
	"Save failed: ": "保存失败：",
	"Save failed": "保存失败",
	"Saved for reuse": "已保存以供复用",
	"Posting as {name} — published immediately, no spam check.":
		"以 {name} 身份发布——立即公开，不经过垃圾检测。",
	"Hide saved replies": "收起快捷回复",
	"Insert a saved reply": "插入快捷回复",
	"No saved replies yet. Write the reply below — you can save it for reuse afterwards.":
		"暂无快捷回复。在下方撰写回复后，可将其保存以供以后复用。",
	"Reply (markdown)": "回复（Markdown）",
	"Write a reply…": "输入回复…",
	Preview: "预览",
	"Hide preview": "隐藏预览",
	"Notify thread subscribers by email": "通过邮件通知评论串订阅者",
	"Reply as staff (shows a staff badge)": "以工作人员身份回复（显示工作人员标识）",
	"Post reply": "发布回复",
	"Save for reuse": "保存以供复用",
	"Too long to save as a preset (over {max} characters). It can still be posted.":
		"内容过长，无法保存为预设（超过 {max} 个字符），但仍可正常发布。",
	Title: "标题",
	Scope: "可见范围",
	private: "仅自己",
	shared: "共享",
	Save: "保存",

	// ── Saved-reply variable hint ──────────────────────────────────────────
	"{name} — comment author · {post} — post title (or slug) · {mod} — you. Filled in when you insert the reply; anything else is left as typed.":
		"{name}——评论作者 · {post}——文章标题（或 slug） · {mod}——你自己。插入回复时自动填入；其他内容保持输入原样。",

	// ── Moderator notes ────────────────────────────────────────────────────
	"No notes yet. Anything written here is visible to every moderator and to no one else.":
		"暂无备注。这里写的内容仅所有版主可见，其他人看不到。",
	"Could not save the note: ": "无法保存备注：",
	"Could not delete the note: ": "无法删除备注：",
	"Note added": "已添加备注",
	"Note deleted": "已删除备注",
	"Delete this note?": "删除这条备注？",
	"Moderator notes ({n})": "版主备注（{n}）",
	"Internal to the moderation team — never shown to the commenter, and plain text, not markdown.":
		"仅供审核团队内部查看，不会展示给评论者；纯文本，不支持 Markdown。",
	"Add a note": "添加备注",
	"Context for whoever picks this up next…": "为下一位处理者留下背景说明…",
	"Add note": "添加备注",
};
