/**
 * Simplified Chinese admin strings — settings, users, subscriptions, audit,
 * saved replies, about, controls, host filter, spam summary.
 * Keys are the exact English source strings passed to `t(...)`.
 */
export const ZH_SETTINGS: Record<string, string> = {
	// ── controls.ts ─────────────────────────────────────────────────────────
	"Decrease {label}": "减少{label}",
	"Increase {label}": "增加{label}",

	// ── components/host-filter.ts ───────────────────────────────────────────
	"all domains": "全部域名",
	"filter by domain": "按域名筛选",

	// ── components/spam-summary.ts ──────────────────────────────────────────
	"no key": "无密钥",
	"off": "关闭",
	"{provider}, paused": "{provider}，已暂停",
	"no model": "未设置模型",
	"none": "无",
	"provider=": "提供方=",
	"heuristics=": "启发式=",

	// ── pages/about.ts ──────────────────────────────────────────────────────
	"No release notes.": "暂无更新说明。",
	"No release data cached yet — reload in a moment.": "尚未缓存发布数据——请稍后刷新。",
	"About Garrul": "关于 Garrul",
	"Self-hosted comment system on Cloudflare Workers, D1, and KV.":
		"基于 Cloudflare Workers、D1 和 KV 的自托管评论系统。",
	"Running version:": "当前版本：",
	"Links": "链接",
	"Repository on GitHub": "GitHub 仓库",
	"All releases": "全部版本",
	"Report an issue": "报告问题",
	"AGENTS.md (AI integration)": "AGENTS.md（AI 集成）",
	"AGENTS-OPERATE.md (operations)": "AGENTS-OPERATE.md（运维）",
	"Operators: run {cmd} from your checkout to see the drift plan against the latest release.":
		"运维人员：在代码检出目录中运行 {cmd}，可查看与最新版本之间的差异计划。",
	"Recent releases": "最近发布",
	"Showing up to the 5 most recent releases from {repo}. Cached for 1h.":
		"最多显示来自 {repo} 的 5 个最近版本，缓存 1 小时。",

	// ── pages/users.ts ──────────────────────────────────────────────────────
	"any role": "任意角色",
	"admin": "管理员",
	"mod": "版主",
	"user": "用户",
	"any provider": "任意登录方式",
	"anon": "匿名",
	"Ban this anonymous user? This blocks their hashed IP (the whole network egress) — behind shared IPs/CGNAT it can also block bystanders. Continue?":
		"封禁这个匿名用户？这会屏蔽其哈希后的 IP（整个网络出口）——在共享 IP/CGNAT 环境下还可能波及旁观者。继续吗？",
	"Ban this user? They will no longer be able to comment. Continue?":
		"封禁这个用户？封禁后该用户将无法再发表评论。继续吗？",
	"User banned": "用户已封禁",
	"User unbanned": "用户已解除封禁",
	"Action failed": "操作失败",
	"Ban": "封禁",
	"banned": "已封禁",
	"Unban": "解除封禁",
	"No users match.": "没有匹配的用户。",
	"← First": "← 第一页",
	"Next →": "下一页 →",
	"end": "到底了",
	"any ban status": "任意封禁状态",
	"banned only": "仅已封禁",
	"active only": "仅正常用户",
	"search name or email": "搜索用户名或邮箱",
	"Search": "搜索",
	"clear": "清除",
	"User": "用户",
	"Provider": "登录方式",
	"Joined": "注册时间",
	"Actions": "操作",
	"action failed: ": "操作失败：",
	"failed: ": "失败：",

	// ── pages/subscriptions.ts ──────────────────────────────────────────────
	"unsubscribed": "已取消订阅",
	"confirmed": "已确认",
	"Unsubscribe": "取消订阅",
	"Resend confirm": "重发确认邮件",
	"any": "任意",
	"confirmed only": "仅已确认",
	"unsubscribed only": "仅已取消订阅",
	"pending only": "仅待确认",
	"subscription|pending": "待确认",
	"Unsubscribed": "已取消订阅",
	"Confirmation resent": "确认邮件已重发",
	"No subscriptions match.": "没有匹配的订阅。",
	"email search": "搜索邮箱",
	"post slug": "文章 slug",
	"Filter": "筛选",
	"Status": "状态",
	"Subscribed": "订阅时间",
	"Email": "邮箱",
	"Post": "文章",
	"Last notified": "最近通知",

	// ── pages/audit.ts ──────────────────────────────────────────────────────
	"comment": "评论",
	"any action": "任意操作",
	"any kind": "任意类型",
	"No audit rows.": "暂无审计记录。",
	"narrows to comment actions on this domain": "仅显示该域名上的评论操作",
	"admin id": "管理员 ID",
	"target id": "目标 ID",
	"from (UTC)": "起始日期（UTC）",
	"to (UTC, inclusive)": "结束日期（UTC，含当天）",
	"When": "时间",
	"Action": "操作",
	"Admin": "管理员",
	"Kind": "类型",
	"Target": "目标",
	"Reason": "原因",
	"Meta": "元信息",

	// ── pages/saved-replies.ts ──────────────────────────────────────────────
	"you": "你",
	"deleted user": "已删除用户",
	"shared": "共享",
	"private": "仅自己",
	"updated {time}": "更新于 {time}",
	"Edit": "编辑",
	"read-only": "只读",
	"No saved replies yet.": "暂无快捷回复。",
	"Saved replies": "快捷回复",
	[`Pre-written replies you (or your team) can drop into the moderation
    queue. Mark a reply as {shared} to make it visible to
    every mod and admin; {priv} replies are visible
    only to you. Markdown goes through the same sanitizer as comment
    bodies; raw HTML is stripped.`]:
		"预先写好的回复，你（或你的团队）可以在审核队列中直接插入。将回复标记为{shared}后，所有版主和管理员都能看到；标记为{priv}的回复只有你自己可见。Markdown 会经过与评论正文相同的清理，原始 HTML 会被移除。",
	"+ New saved reply": "+ 新建快捷回复",
	"Title": "标题",
	"Scope": "可见范围",
	"Owner": "所有者",
	"Edit saved reply": "编辑快捷回复",
	"New saved reply": "新建快捷回复",
	"Error:": "错误：",
	"Save failed: ": "保存失败：",
	"Saved": "已保存",
	"Save failed": "保存失败",
	"Delete this saved reply?": "删除这条快捷回复？",
	"Delete failed: ": "删除失败：",
	"Deleted": "已删除",
	"Delete failed": "删除失败",
	"Delete saved reply": "删除快捷回复",
	"Body (markdown)": "正文（Markdown）",
	"Private — only you": "私有——仅自己可见",
	"Shared — all mods + admins": "共享——所有版主和管理员可见",
	"Save": "保存",
	"Cancel": "取消",

	// ── pages/user-detail.ts ────────────────────────────────────────────────
	"erased": "已抹除",
	"Demote to user": "降为普通用户",
	"Make mod": "设为版主",
	"Grant full admin role to this user? They will have access to settings, users, and erasure.":
		"授予该用户完整的管理员角色？授予后其将可以访问设置、用户和数据抹除功能。",
	"Make admin": "设为管理员",
	"joined {time}": "注册于 {time}",
	"Personal data erased {time}.": "个人数据已于 {time} 抹除。",
	"Sign out other sessions": "退出其他会话",
	"Sign out everywhere": "退出所有设备",
	"Export personal data…": "导出个人数据…",
	[`Everything the instance holds about this account, as JSON: profile,
    comments (including stored IP hashes and user agents), reports they filed,
    subscriptions for their address, Telegram and Discord links, uploaded images,
    votes and reactions, spam classifications, and moderation actions taken
    against them. Which moderator acted is omitted — that's a third party's
    data.`]:
		"本实例保存的关于此账户的全部数据（JSON 格式）：个人资料、评论（包括存储的 IP 哈希和 User-Agent）、其提交的举报、其邮箱的订阅、Telegram 与 Discord 关联、上传的图片、投票和表情回应、垃圾评论判定，以及针对其采取的审核操作。操作的管理员身份会被省略——那属于第三方的数据。",
	[`The file is a personal-data export in the clear. Treat the download like a
    database dump, and confirm the requester's identity before sending it.`]:
		"该文件是明文的个人数据导出。请像对待数据库备份一样谨慎处理下载文件，并在发送前确认请求者的身份。",
	"Download JSON": "下载 JSON",
	"Erase personal data…": "抹除个人数据…",
	[`Clears the display name, email, avatar and the provider/IP identifier on
      this account, plus the stored IP hash and user agent on every comment they
      wrote. Email subscriptions for their address and any linked Telegram or
      Discord accounts are removed, and their sessions are revoked. Votes,
      reactions and scores are left as they are.`]:
		"清除此账户的显示名称、邮箱、头像和登录方式/IP 标识，以及其发表的每条评论上存储的 IP 哈希和 User-Agent。该邮箱的邮件订阅以及关联的 Telegram 或 Discord 账户会被移除，其登录会话会被撤销。投票、表情回应和分数保持不变。",
	[`Comments are {strong} deleted by default — the author becomes
      anonymous and the thread stays readable. Tick the box below if the comment
      text itself contains personal data (which also deletes their uploaded
      comment images from storage).`]:
		"默认情况下{strong}删除评论——作者会变为匿名，评论串仍可阅读。如果评论正文本身包含个人数据，请勾选下方复选框（同时会从存储中删除其上传的评论图片）。",
	"not": "不会",
	"Also blank their comment bodies and mark them deleted": "同时清空其评论正文并标记为已删除",
	"Type": "输入",
	"to confirm:": "以确认：",
	"This cannot be undone.": "此操作无法撤销。",
	"Erase this user's data": "抹除此用户的数据",
	"Erased. Reload to see the anonymized record.": "已抹除。刷新页面可查看匿名化后的记录。",
	"open →": "打开 →",
	"Audit history affecting this user": "影响此用户的审计记录",
	"← back to users": "← 返回用户列表",
	"Personal data erased": "个人数据已抹除",
	"Signed out everywhere else — this session stays": "已退出其他所有设备——当前会话保留",
	"Signed out on every device": "已退出所有设备",
	"Role updated to ": "角色已更新为 ",
	"Reactions received:": "收到的表情回应：",
	"Comments by {name}": "{name} 的评论",
	"All statuses, newest first.": "全部状态，最新在前。",
	"Body": "正文",

	// ── pages/settings.ts — tabs & metadata ────────────────────────────────
	"Features": "功能",
	"Display": "显示",
	"Configuration": "配置",
	"Comments": "评论",
	"Accept new comments. When off, the composer is hidden and posting is rejected.":
		"允许发表新评论。关闭后评论输入框会隐藏，提交评论会被拒绝。",
	"Emoji reactions (comments)": "表情回应（评论）",
	"Per-comment emoji reactions. Choose which emoji, and their order, under Reaction emoji below.":
		"针对单条评论的表情回应。可在下方的“表情回应”中选择启用哪些表情及其顺序。",
	"Votes (comments)": "投票（评论）",
	"Up/down voting on comments and the sort-by-top option.":
		"对评论进行赞同/反对投票，以及按热门排序的选项。",
	"Downvotes": "反对票",
	"Allow the downvote arrow. Ignored while comment votes are off.":
		"允许点踩。评论投票关闭时此项无效。",
	"Page reactions": "页面表情回应",
	"Let readers react to the article itself with an emoji, without leaving a comment.":
		"让读者无需发表评论即可用表情回应文章本身。",
	"Page vote": "页面投票",
	"A simple helpful/up vote tally on the article itself.": "对文章本身的简单“有用/赞同”计数。",
	"Show deleted-comment placeholders": "显示已删除评论的占位符",
	"Keep removed comments in the thread as a placeholder (\"[deleted]\" / \"[removed by a moderator]\") instead of dropping them. Replies are preserved either way.":
		"在评论串中保留已移除评论的占位符（“[deleted]” / “[removed by a moderator]”），而不是直接丢弃。无论哪种方式，其下回复都会保留。",
	"Code highlighting": "代码高亮",
	"Color fenced code blocks that name a language (js, python, …) in the widget. The colors load as a separate file, only on pages that have such a block. Off leaves code plain; it takes effect on each reader's next page load, within about a minute. Cost: no Worker CPU; one cached script per reader with Static Assets.":
		"在评论组件中为标注了语言（js、python 等）的围栏代码块着色。配色文件单独加载，仅在包含此类代码块的页面加载。关闭时代码保持纯文本；修改会在读者下次加载页面时生效，约一分钟内。开销：不占用 Worker CPU；使用 Static Assets 时每位读者仅加载一个带缓存的脚本。",
	"Image uploads": "图片上传",
	"Let signed-in commenters attach images. Needs the IMAGES binding and IMAGE_PUBLIC_URL.":
		"允许已登录的评论者附加图片。需要配置 IMAGES 绑定和 IMAGE_PUBLIC_URL。",
	"Hold every author's first comment": "暂扣每位作者的首次评论",
	"Route each author's comments to the moderation queue until you approve one of them. Nothing is dropped — you approve or reject it. Cost: one indexed D1 read per comment.":
		"在管理员通过某位作者的一条评论之前，该作者的所有评论都会被送入审核队列。不会丢弃任何评论——由你决定通过或拒绝。开销：每条评论一次带索引的 D1 读取。",
	"Challenge signed-in commenters too": "对已登录的评论者也进行验证",
	"Require a Turnstile challenge on every comment, not just anonymous ones. Off by default — a signed-in reader posts without one. Needs TURNSTILE_SITE_KEY and TURNSTILE_SECRET configured; without them this does nothing. Cost: Turnstile itself is free. Each challenge adds one Worker request for the challenge frame and one siteverify call when the comment posts.":
		"每条评论都需要通过 Turnstile 验证，而不仅是匿名评论。默认关闭——已登录读者发表评论时无需验证。需要配置 TURNSTILE_SITE_KEY 和 TURNSTILE_SECRET，否则此项不起作用。开销：Turnstile 本身免费。每次验证会额外增加一次获取验证框的 Worker 请求，以及评论提交时的一次 siteverify 调用。",
	"Run the spam classifier": "运行垃圾评论分类器",
	"Check comments with the provider SPAM_PROVIDER names (see the Configuration tab). Off pauses that provider; the heuristics below keep running. This switch cannot choose a different provider, and it does nothing when SPAM_PROVIDER is unset. Cost: off stops the per-comment classifier call and its D1 lookup.":
		"使用 SPAM_PROVIDER 指定的提供方检查评论（见“配置”标签页）。关闭会暂停该提供方，下方的启发式规则仍会运行。此开关不能更换提供方，未设置 SPAM_PROVIDER 时不起作用。开销：关闭后不再有逐条评论的分类器调用及其 D1 查询。",
	"Email me about the queue": "有新评论进入队列时邮件通知我",
	"Send a digest to ADMIN_EMAILS (or MODERATOR_NOTIFY_EMAILS) when comments land in the queue or get reported. Needs email configured — EMAIL_PROVIDER, a provider API key (RESEND_API_KEY or BREVO_API_KEY), EMAIL_FROM and PUBLIC_BASE_URL — and stays silent without it.":
		"当有评论进入审核队列或被举报时，向 ADMIN_EMAILS（或 MODERATOR_NOTIFY_EMAILS）发送摘要邮件。需要配置好邮件——EMAIL_PROVIDER、提供方 API 密钥（RESEND_API_KEY 或 BREVO_API_KEY）、EMAIL_FROM 和 PUBLIC_BASE_URL——否则不会发送。",
	"Hold image comments": "暂扣包含图片的评论",
	"Hold every comment that contains an image for approval.": "所有包含图片的评论都需要审核通过后才能显示。",
	"Comments per page": "每页评论数",
	"Top-level comments shown per initial load. \"Load older comments\" reveals the next batch.":
		"初始加载时显示的顶层评论数。点击“加载更早的评论”会显示下一批。",
	"Replies before “show more”": "折叠前显示的回复数",
	"Replies shown under each comment before a “Show N more replies” button. 0 = show all.":
		"每条评论下显示的回复数，超出后显示“显示另外 N 条回复”按钮。0 = 全部显示。",
	"Auto-collapse depth": "自动折叠深度",
	"Replies nested at this depth or deeper start collapsed. 0 = never auto-collapse.":
		"嵌套层级达到或超过此深度的回复默认折叠。0 = 从不自动折叠。",
	"Edit window (minutes)": "编辑时限（分钟）",
	"How long after posting an author may still revise their own comment. 0 = no editing at all.":
		"评论发表后作者仍可修改自己评论的时长。0 = 完全不可编辑。",
	"Auto-close after (days)": "自动关闭评论（天）",
	"Close a thread to new comments this many days after the article's publish date (or, if the host page doesn't send one, the first comment's date). 0 = never auto-close by age. Existing comments stay visible.":
		"文章发布日期（若宿主页面未提供，则为第一条评论的日期）之后经过这么多天，评论串将不再接受新评论。0 = 不按时间自动关闭。已有评论保持可见。",
	"Auto-collapse: minimum votes": "自动折叠：最少票数",
	"A comment needs at least this many total votes before the downvote ratio can collapse it. Guards new comments from being folded by a single downvote. Ignored when the ratio below is 0.":
		"一条评论至少需要有这么多总票数，反对票比例才能使其折叠。这可避免新评论因一个反对票就被折叠。下方的比例为 0 时忽略此项。",
	"Auto-collapse: downvote %": "自动折叠：反对票占比 %",
	"Fold a comment (readers can still expand it) once this percent of its votes are downvotes and it has met the minimum above. 0 = never auto-collapse. Needs downvotes enabled.":
		"当反对票占比达到此百分比且满足上面的最少票数时，折叠该评论（读者仍可展开）。0 = 从不自动折叠。需要启用反对票。",
	"Clear stored IP hashes after (days)": "清除已存储 IP 哈希（天）",
	"Erase the hashed IP and user-agent on comments and reports once they're this old. 0 = keep them for the life of the row (the default). Values from 1 to 6 are ignored — the sweep refuses anything under 7 days so a typo can't wipe nearly everything. Irreversible: a cleared hash is gone, and with it the ability to spot a ban evader on that network. Anonymous ghost accounts are never swept — their hash is the identity itself.":
		"评论和举报上的 IP 哈希与 User-Agent 超过此天数后会被清除。0 = 在记录存续期间一直保留（默认）。1 到 6 的值会被忽略——清理任务拒绝低于 7 天的设置，以免误填导致几乎全部数据被清空。不可恢复：哈希一旦清除即永久消失，同时也无法再识别同一网络中的封禁规避者。匿名的幽灵账户永远不会被清理——它们的哈希本身就是身份。",
	"Delete audit-log rows after (days)": "删除审计日志记录（天）",
	"Prune the moderation audit trail once entries are this old. 0 = keep it forever (the default). Values from 1 to 29 are ignored — the sweep refuses anything under 30 days, a higher floor than the IP one because a moderation record stays useful for months. Irreversible, and whole rows go rather than being redacted: an audit entry with the actor stripped out reads as evidence while proving nothing. Set this if \"we keep moderation records indefinitely\" is a retention period you'd rather not have to justify.":
		"审核审计记录超过此天数后会被删除。0 = 永久保留（默认）。1 到 29 的值会被忽略——清理任务拒绝低于 30 天的设置，这个下限高于 IP 保留，因为审核记录在数月内仍然有用。不可恢复，且是整行删除而不是脱敏：去掉了操作者的审计条目看起来像证据，却什么也证明不了。如果你不想为“无限期保留审核记录”这一保留期限作出解释，可以设置此项。",
	"Confirmation emails per minute (global)": "确认邮件每分钟发送上限（全局）",
	"Total subscription-confirmation emails this instance will send in any 60-second window, across all readers. Raise it if a post gets busy enough that genuine subscribers see \"too many requests\" — the log line to look for in `wrangler tail` is `confirmation email budget exhausted`. Cannot be set to 0: a 0 ceiling silently breaks all new subscriptions rather than disabling the check.":
		"本实例在任意 60 秒窗口内发送的订阅确认邮件总数（所有读者合计）。如果某篇文章很热门，导致真实的订阅者看到“too many requests”，可以调高此值——在 `wrangler tail` 里要查找的日志行是 `confirmation email budget exhausted`。不能设为 0：上限为 0 会悄无声息地破坏所有新订阅，而不是关闭这项检查。",
	"Confirmation emails per day (global)": "确认邮件每天发送上限（全局）",
	"Same counter over a 24-hour window. The default 200 sits deliberately above Resend's free-tier 100/day, so your mail provider's limit is what a normal instance meets first. Lower it below 100 (minus your expected digest volume) if you'd rather Garrul stop sending before your provider starts rejecting.":
		"同样的计数，窗口为 24 小时。默认值 200 特意高于 Resend 免费版的每天 100 封，因此普通实例会先碰到邮件服务商的上限。如果你希望 Garrul 在服务商开始拒收之前就停止发送，可以把它调到 100 以下（并减去预计的摘要邮件量）。",
	"Link threshold": "链接阈值",
	"Queue a comment carrying more than this many links. -1 = check off; 0 = queue anything with a link at all. Cost: none — it counts links in memory.":
		"评论中的链接数超过此值时送入审核队列。-1 = 关闭检查；0 = 只要含有链接就送入队列。开销：无——只在内存中统计链接数。",
	"Minimum fill time (ms)": "最短填写时间（毫秒）",
	"Queue a comment submitted faster than this after the form loaded — bots post instantly, people don't. 0 = check off. Cost: one extra Worker request per reader who starts writing, to fetch the signed form token.":
		"表单加载后在此时间之内提交的评论会被送入审核队列——机器人瞬时提交，真人不会。0 = 关闭检查。开销：每位开始撰写评论的读者额外产生一次 Worker 请求，用于获取签名的表单令牌。",
	"AI spam threshold (%)": "AI 垃圾评论阈值（%）",
	"Only used when SPAM_PROVIDER is workers-ai or decisions. Queue a comment when the classifier rates it at least this likely to be spam. Lower catches more spam and queues more real comments. Each comment's detail page shows the classifier score (0–1), so you can tune this against real traffic. Cost: one model call per comment; the model sets the price. The threshold does not change the cost.":
		"仅在 SPAM_PROVIDER 为 workers-ai 或 decisions 时使用。当分类器判定评论为垃圾评论的概率达到此值时送入审核队列。调低可拦截更多垃圾评论，但也会把更多正常评论送入队列。每条评论的详情页会显示分类器评分（0–1），可据此结合实际流量调整。开销：每条评论一次模型调用；价格由模型决定。阈值不影响开销。",

	// ── pages/settings.ts — selects & textareas ────────────────────────────
	"Follow the page (<html lang>), else English": "跟随页面语言（<html lang>），否则使用英文",
	"{name} — machine-translated, not yet reviewed": "{name}——机器翻译，尚未校对",
	"(unset)": "（未设置）",
	"(set)": "（已设置）",
	"(falls back to request origin)": "（回退为请求来源）",
	"(default: OpenRouter)": "（默认：OpenRouter）",
	"Language": "语言",
	"Language for the widget, the Atom feed and notification emails. Comment text is never translated. An embed can override this per-page with data-lang. \"Follow the page\" reads the host page's <html lang> — reviewed translations only, so a machine-translated language has to be chosen here or on the embed.":
		"评论组件、Atom feed 和通知邮件的语言。评论正文永远不会被翻译。嵌入代码可以用 data-lang 按页面覆盖此设置。“跟随页面”会读取宿主页面的 <html lang>——仅限已校对的翻译，因此机器翻译的语言需要在这里或嵌入代码中明确选择。",
	"Newest first": "最新在前",
	"Oldest first — chronological": "最早在前——按时间顺序",
	"Top — highest score first": "热门——分数最高在前",
	"Top — highest score first (inactive: voting is off)": "热门——分数最高在前（未生效：投票已关闭）",
	"Default order": "默认排序",
	"Order top-level comments load in. Readers can still switch order themselves; this is only where they start. \"Top\" needs voting enabled — with voting off it serves newest first instead, and your choice here is kept for if you turn voting back on.":
		"顶层评论加载时的排序方式。读者仍可自行切换排序；这里只是初始顺序。“热门”需要启用投票——投票关闭时会改为最新在前，而你的选择会保留，以便重新开启投票后继续使用。",
	"Clef-flash — 9B, cheapest (default)": "Clef-flash——9B，最便宜（默认）",
	"Clef — 27B, about 6× the cost per comment": "Clef——27B，每条评论成本约 6 倍",
	"AI classifier model": "AI 分类器模型",
	"Only used when SPAM_PROVIDER is workers-ai. Clef-flash costs roughly 1–3 neurons per comment, so the 10,000 free neurons a day cover a few thousand comments. Clef costs roughly 6–20, which covers about 500–1,500. Past the free allowance on the Free plan, checks fail and comments post without an AI check. Clef is also slower; a check that runs past 5 seconds counts as no opinion. Usage shows the measured average per call.":
		"仅在 SPAM_PROVIDER 为 workers-ai 时使用。Clef-flash 每条评论大约消耗 1–3 个 neurons，每天 10,000 个免费 neurons 可覆盖几千条评论。Clef 大约消耗 6–20 个，可覆盖约 500–1,500 条。在 Free 套餐超出免费额度后，检查会失败，评论将在没有 AI 检查的情况下发布。Clef 也更慢；运行超过 5 秒的检查会被视为没有意见。“用量”页面会显示实测的每次调用平均值。",
	"Decision model (bring your own key)": "决策模型（使用自己的密钥）",
	[`Only used when SPAM_PROVIDER is <code>decisions</code>. The model id
		as your endpoint names it — on OpenRouter, <code>vendor/model</code>.
		Change it here to compare models on real traffic: each comment's detail
		page records the model that was asked. Empty skips the check. <strong>Reset to defaults</strong>
		(clears every override) returns it to <code>SPAM_DECISIONS_MODEL</code>.`]:
		"仅在 SPAM_PROVIDER 为 <code>decisions</code> 时使用。模型 ID 按你的端点命名方式填写——在 OpenRouter 上为 <code>vendor/model</code>。可在此更换模型以便结合真实流量进行对比：每条评论的详情页都会记录当时询问的模型。留空则跳过此检查。<strong>重置为默认值</strong>（清除所有覆盖设置）会恢复为 <code>SPAM_DECISIONS_MODEL</code>。",
	"Muted words": "屏蔽词",
	[`One term per line. A bare term matches whole words only, so
		<code>ass</code> does not flag "class"; wrap it in <code>*</code> to match
		anywhere (<code>*casino*</code>) or trail one for a prefix
		(<code>t.me/*</code>). Case-insensitive, and lookalike forms
		(<code>ｖｉａｇｒａ</code>) and zero-width characters are folded away —
		but accents are kept and leetspeak is not decoded. This is not a regex:
		<code>.</code> and <code>(</code> are literal. Lines starting with
		<code>#</code> are comments. Checked against the comment body, author name
		and page URL. A hit sends the comment to the queue; nothing is ever
		silently dropped. Up to {maxTerms} terms, {maxTermChars} characters
		and {maxWildcards} wildcards each — a term over those limits is skipped,
		the rest of the list still applies. Cost: none — the list is matched in
		memory and adds no database or KV traffic.`]:
		"每行一个词。单独的词只匹配完整单词，因此 <code>ass</code> 不会命中 \"class\"；用 <code>*</code> 包裹可匹配任意位置（<code>*casino*</code>），或在末尾加 <code>*</code> 匹配前缀（<code>t.me/*</code>）。不区分大小写，形近字符（<code>ｖｉａｇｒａ</code>）和零宽字符会被折叠——但重音符号会保留，也不会解码 leetspeak。这不是正则表达式：<code>.</code> 和 <code>(</code> 都是字面字符。以 <code>#</code> 开头的行是注释。会对照评论正文、作者名称和页面 URL 进行检查。命中后评论会被送入审核队列，绝不会被悄悄丢弃。最多 {maxTerms} 个词，每个词最多 {maxTermChars} 个字符和 {maxWildcards} 个通配符——超过限制的词会被跳过，列表的其余部分仍然生效。开销：无——列表在内存中匹配，不会增加数据库或 KV 流量。",
	"Reserved names": "保留名称",
	[`One name per line. An anonymous commenter can't post under any of
		them. Matching ignores case, spaces, <code>.</code> <code>_</code>
		<code>-</code> and lookalike forms, so <code>Site Admin</code> also
		catches <code>site_admin</code> and <code>ＳＩＴＥＡＤＭＩＮ</code>. Whole names
		only: <code>admin</code> does not refuse "admin fan". Lines starting with
		<code>#</code> are comments. Names that signed-in users already post
		under are refused automatically; list only names you want held back on
		top of those — your own, or your site's.`]:
		"每行一个名称。匿名评论者不能使用其中任何名称发表评论。匹配时会忽略大小写、空格、<code>.</code> <code>_</code> <code>-</code> 以及形近字符，因此 <code>Site Admin</code> 也会拦截 <code>site_admin</code> 和 <code>ＳＩＴＥＡＤＭＩＮ</code>。只匹配完整名称：<code>admin</code> 不会拒绝 \"admin fan\"。以 <code>#</code> 开头的行是注释。已登录用户正在使用的名称会被自动拒绝；这里只需列出你希望额外禁止的名称——比如你自己的或你站点相关的名称。",
	"Disclosure contact": "漏洞披露联系方式",
	[`An email address, or an <code>https://</code> or
		<code>mailto:</code> URI. Anything else is treated as unset. Empty (the
		default) keeps the route a 404 — the file is only served once there is a
		real contact behind it.`]:
		"一个邮箱地址，或 <code>https://</code> / <code>mailto:</code> URI。其他内容一律视为未设置。留空（默认）时该路由返回 404——只有在确实填写了联系方式之后才会提供该文件。",
	"Staff badge label": "工作人员徽章文字",
	[`Shown next to a moderator's name on comments they chose to post as
		staff. Empty (the default) uses the reader's language — "Staff" in
		English. Up to {max} characters.`]:
		"当版主选择以工作人员身份发表评论时，显示在其名字旁边。留空（默认）时使用读者所在语言——英文为 \"Staff\"。最多 {max} 个字符。",
	"Comment reaction emoji": "评论表情回应",
	"Which emoji readers can leave on a comment, left to right. Signed-in readers see every enabled emoji on every comment, so more than about six gets crowded. Turning one off hides it; reactions already left are kept and reappear if you turn it back on. At least one stays on — use the switch above to turn reactions off.":
		"读者可以在评论上留下的表情，从左到右排列。已登录读者会在每条评论上看到所有已启用的表情，因此超过六个左右就会显得拥挤。关闭某个表情会将其隐藏；已经留下的回应会保留，重新开启后会再次显示。至少会保留一个——如需完全关闭表情回应，请使用上方的开关。",
	"Page reaction emoji": "页面表情回应",
	"Which emoji the article bar offers, left to right. Each shows with its label, so a long list wraps onto more lines. Only used while Page reactions is on.":
		"文章下方的表情栏提供哪些表情，从左到右排列。每个表情都会显示文字标签，因此列表较长时会换行。仅在开启“页面表情回应”时使用。",
	"Move ": "将 ",
	" earlier": " 前移",
	" later": " 后移",

	// ── pages/settings.ts — template body ──────────────────────────────────
	"Settings saved": "设置已保存",
	"Reset to defaults": "重置为默认值",
	"Reset failed: ": "重置失败：",
	"Reset failed": "重置失败",
	"Clear all runtime overrides and fall back to env vars / defaults?":
		"清除所有运行时覆盖设置并回退到环境变量/默认值？",
	[`Toggle features without a redeploy. A toggle here overrides
      the matching env var (<code>VOTING_ENABLED</code>, <code>REACTIONS_ENABLED</code>,
      …); "Reset to defaults" clears the overrides so the env vars / built-in
      defaults apply again.`]:
		"无需重新部署即可切换功能。此处的开关会覆盖对应的环境变量（<code>VOTING_ENABLED</code>、<code>REACTIONS_ENABLED</code> 等）；“重置为默认值”会清除这些覆盖，使环境变量/内置默认值重新生效。",
	"Reaction emoji": "表情回应",
	"Display &amp; pagination": "显示与分页",
	[`Control how many comments load at once and how nested
      replies collapse. Smaller values keep a busy thread from pushing the rest
      of the page down.`]:
		"控制一次加载多少条评论以及嵌套回复如何折叠。较小的值可以避免热门评论串把页面其余内容挤到很下面。",
	[`The edit window, thread auto-close and community
      auto-collapse. Auto-close and auto-collapse are off by default. Closing a
      thread only blocks <em>new</em> comments — existing ones stay visible and
      votes/reactions stay live. Auto-collapse just folds heavily-downvoted
      comments; readers can still expand them.`]:
		"编辑时限、评论串自动关闭和社区自动折叠。自动关闭和自动折叠默认关闭。关闭评论串只会阻止<em>新</em>评论——已有评论保持可见，投票和表情回应仍然有效。自动折叠只是把被大量反对的评论折叠起来；读者仍然可以展开。",
	"Clear": "清除",
	"Close all threads on": "统一关闭所有评论串的日期",
	[`Instance-wide sunset: once this date passes, no
          thread accepts new comments. Leave empty to disable. Takes effect
          within a few minutes of the date passing.`]:
		"全实例范围的截止日期：此日期过后，所有评论串都不再接受新评论。留空则禁用。日期过后几分钟内生效。",
	"Anti-spam heuristics": "反垃圾启发式",
	[`Cheap local checks that run before the optional
      classifier. A tripped check never drops a comment — it routes it to the
      queue, so tune these while watching what lands there. The classifier
      provider and its API keys stay in <code>wrangler.toml</code>; see the
      Configuration tab.`]:
		"在可选的分类器之前运行的低成本本地检查。检查命中不会丢弃评论——而是送入审核队列，因此可以在观察队列内容的同时调整这些参数。分类器提供方及其 API 密钥仍保存在 <code>wrangler.toml</code> 中；见“配置”标签页。",
	[`Each hint below names what the check costs per comment.
      On top of that, any check that runs writes one verdict row to D1 (about
      three rows written with its indexes, against 100,000 a day on the free
      tier). The classifier is skipped when a check has already queued the
      comment. {usage} shows today's totals.`]:
		"下面每项提示都注明了该检查对每条评论的开销。此外，任何运行的检查都会向 D1 写入一条判定记录（连同索引约写三行，而免费套餐每天有 100,000 行额度）。如果某项检查已经将评论送入审核队列，分类器会被跳过。{usage} 显示今日的合计数据。",
	"Fill-time check is inactive.": "填写时间检查未生效。",
	[`It needs
      <code>SPAM_FORM_TS_SECRET</code> to sign the form timestamp — without it an
      unsigned time is trivially forged, so the check is skipped. Set the secret
      with <code>wrangler secret put SPAM_FORM_TS_SECRET</code> and redeploy.`]:
		"它需要 <code>SPAM_FORM_TS_SECRET</code> 来签名表单时间戳——没有它，未签名的时间很容易被伪造，因此该检查会被跳过。请使用 <code>wrangler secret put SPAM_FORM_TS_SECRET</code> 设置密钥并重新部署。",
	"term(s).": "个词。",
	[`<strong>Only the first
      {max} are checked</strong> — the rest are ignored.`]:
		"<strong>只检查前 {max} 个</strong>——其余会被忽略。",
	[`Clearing the box saves an <em>empty</em> list, which is not
      the same as never having set one: it overrides whatever
      <code>SPAM_BLOCKLIST</code> your deploy ships. "Reset to defaults" is the
      way back to that.`]:
		"清空该输入框会保存一个<em>空</em>列表，这与从未设置过不同：它会覆盖你的部署自带的 <code>SPAM_BLOCKLIST</code>。“重置为默认值”才是恢复它的办法。",
	"Confirmation-email ceiling": "确认邮件发送上限",
	[`A hard cap on how much subscription-confirmation mail this
      instance will send, counted globally rather than per reader. It exists
      because the other two limits on that endpoint can both be walked past by an
      attacker cycling email addresses, so this is the one that holds — at the
      cost of being shared: a spent window turns away genuine new subscribers
      until it rolls. Already-confirmed subscribers and their digests are never
      affected. Denials are logged, so watch <code>wrangler tail</code> before
      assuming these need raising.`]:
		"本实例发送订阅确认邮件的硬性上限，按全局而非按读者计数。它存在的原因是：该端点的另外两项限制都能被轮换邮箱地址的攻击者绕过，因此真正起作用的只有这一项——代价是共享额度：窗口用尽后，真实的新订阅者也要等到窗口重置才能订阅。已确认的订阅者及其摘要邮件不受影响。被拒绝的请求会记录日志，因此在决定调高之前请先查看 <code>wrangler tail</code>。",
	"Privacy retention": "隐私与数据保留",
	[`Garrul stores a keyed hash of the commenter's IP (never
      the address itself) so you can spot a ban evader on the same network and
      dedupe abuse reports. Retention puts an expiry on that: past the window,
      the cron erases the hash and user-agent from comments and reports, so a
      database export carries a bounded slice of history instead of everything
      the instance has ever seen. Off by default.`]:
		"Garrul 会保存评论者 IP 的带密钥哈希（从不保存地址本身），以便识别同一网络中的封禁规避者并对滥用举报去重。保留策略为其设置有效期：超过窗口后，定时任务会从评论和举报中抹除哈希和 User-Agent，这样数据库导出中只包含有限的历史，而不是实例见过的全部数据。默认关闭。",
	[`<strong>This one can't be undone.</strong> Setting the
      window back to 0 stops future sweeps; it does not restore what a sweep
      already erased. Watch it run, and drain a backlog on demand, from
      {operator}.`]:
		"<strong>此操作无法撤销。</strong>将窗口调回 0 只能停止后续的清理，不会恢复已经被清除的数据。可以在 {operator} 中查看运行情况并按需手动清理积压数据。",
	"Vulnerability disclosure": "漏洞披露",
	[`Where a security researcher should report a
      vulnerability in this instance. When set, it is published at
      {link}
      (RFC 9116), the standard place researchers look. Unset, that route
      answers 404.`]:
		"安全研究人员应通过何种方式向本实例报告漏洞。设置后，该信息会发布在 {link}（RFC 9116），这是研究人员通常查看的位置。未设置时，该路由返回 404。",
	"Save settings": "保存设置",
	[`These remain environment variables. Change them with
    <code>wrangler secret put NAME</code> (or edit <code>wrangler.toml</code>
    <code>[vars]</code> for non-secrets) and redeploy.`]:
		"以下仍然是环境变量。请使用 <code>wrangler secret put NAME</code> 修改（非机密项可编辑 <code>wrangler.toml</code> 的 <code>[vars]</code>）并重新部署。",
	"Variable": "变量",
	"Value": "值",
	"Bindings": "绑定",
	"D1 database (comments, users, reactions, posts)": "D1 数据库（评论、用户、表情回应、文章）",
	"KV namespaces": "KV 命名空间",
	"R2 bucket for comment image uploads (optional; {state})":
		"用于评论图片上传的 R2 存储桶（可选；{state}）",
	"Workers AI binding for spam checks (optional; {state})":
		"用于垃圾评论检查的 Workers AI 绑定（可选；{state}）",
	"Durable Object for global rate limiting (optional; {state})":
		"用于全局限流的 Durable Object（可选；{state}）",
	"Workers Analytics Engine dataset (optional; {state})":
		"Workers Analytics Engine 数据集（可选；{state}）",
	"bound": "已绑定",
	"not bound": "未绑定",
};
