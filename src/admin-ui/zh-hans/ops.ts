/**
 * Simplified Chinese admin strings — operator tools, Telegram/Discord, webhooks,
 * usage, route titles and the owner sign-in page.
 *
 * Keys are the exact English source strings passed to `t(...)`; for `t.n(...)`
 * the key is the English `other` (plural) form.
 */
export const ZH_OPS: Record<string, string> = {
	// ── Shared / small labels ────────────────────────────────────────────────
	"set": "已设置",
	"missing": "缺失",
	"failed": "失败",
	"failed: ": "失败：",
	"Done": "完成",
	"Edit": "编辑",
	"Delete": "删除",
	"Refresh": "刷新",
	"Saving…": "保存中…",
	"Working…": "处理中…",
	"Generating…": "生成中…",
	"Sweeping…": "清理中…",
	"Pruning…": "修剪中…",
	"Seeding…": "生成中…",
	"enabled": "已启用",
	"disabled": "已禁用",
	"webhook|pending": "等待中",
	"signed": "已签名",
	"unsigned": "未签名",
	"delivered": "已送达",
	"giveup": "已放弃",
	"URL": "URL",
	"Status": "状态",
	"Created": "创建时间",
	"Actions": "操作",
	"Attempts": "尝试次数",
	"Last error": "最后错误",
	"When": "时间",
	"Endpoint": "端点",
	"Event": "事件",
	"Host": "域名",
	"Total": "总数",
	"Spam %": "垃圾占比",
	"Source": "来源",
	"Today": "今日",
	"Setup": "配置步骤",
	"characters": "字符",
	"Irreversible": "不可撤销",
	"chat id": "chat id",
	"Channel ID": "频道 ID",
	"webhook endpoint": "Webhook 端点",
	"Cloudflare dashboard": "Cloudflare 控制台",
	"Discord bot": "Discord 机器人",
	"Telegram": "Telegram",
	"Discord": "Discord",
	"Users": "用户",
	"Subscriptions": "订阅",
	"Webhooks": "Webhook",
	"Audit": "审计日志",
	"Usage": "用量",
	"Operator": "运维工具",
	"Settings": "设置",
	"Dashboard": "仪表盘",
	"Queue": "审核队列",
	"About": "关于",
	"Saved replies": "快捷回复",
	"New saved reply": "新建快捷回复",
	"Edit saved reply": "编辑快捷回复",
	"Add webhook": "添加 Webhook",
	"Edit webhook": "编辑 Webhook",
	"Comment {id}": "评论 {id}",

	// ── Access control / owner sign-in ───────────────────────────────────────
	"You need to sign in to access the admin area.": "你需要登录后才能访问管理后台。",
	"Your account does not have access to this area.": "你的账号无权访问此区域。",
	"That comment does not exist.": "该评论不存在。",
	"That user does not exist.": "该用户不存在。",
	"That webhook endpoint no longer exists.": "该 Webhook 端点已不存在。",
	"That saved reply no longer exists.": "该快捷回复已不存在。",
	"Owner sign-in": "所有者登录",
	"Sign in to the Garrul admin area as the owner.": "以所有者身份登录 Garrul 管理后台。",
	"Sign in as owner": "以所有者身份登录",
	"This link is invalid, expired or already used. Run npm run owner-link for a new one.":
		"此链接无效、已过期或已被使用。请运行 npm run owner-link 生成新链接。",
	"Too large to export in one Worker request; run `npm run db:export` instead.":
		"数据量过大，无法在单个 Worker 请求中导出；请改用 `npm run db:export`。",

	// ── Telegram ─────────────────────────────────────────────────────────────
	"Bot configuration": "机器人配置",
	"The Telegram operator bot is configured with Worker secrets, not in this panel. See {docs} for BotFather setup and the {setWebhook} call.":
		"Telegram 运维机器人通过 Worker secrets 配置，不在此面板中。BotFather 的设置方法和 {setWebhook} 调用请参阅 {docs}。",
	"Sends notifications + powers buttons and commands.": "用于发送通知，并支撑按钮和命令。",
	"Required for inbound buttons / slash commands.": "接收按钮回调 / 斜杠命令所必需。",
	"Set {token} via {cmd} before linking — linking is useless until the bot can message you.":
		"绑定前请先通过 {cmd} 设置 {token} —— 在机器人能给你发消息之前，绑定没有意义。",
	"Daily digest on": "每日摘要：开",
	"Daily digest off": "每日摘要：关",
	"Unlink this Telegram account? You will stop receiving operator messages and can no longer moderate from Telegram.":
		"要解除此 Telegram 账号的绑定吗？解除后将不再收到运维消息，也无法再通过 Telegram 审核评论。",
	"Telegram account unlinked": "Telegram 账号已解除绑定",
	"Linked {time}. Notification buttons and slash commands run under your account, with your current role.":
		"绑定于 {time}。通知按钮和斜杠命令将以你的账号身份、按你当前的角色执行。",
	"Send me the daily operator digest": "给我发送每日运维摘要",
	"Unlink Telegram": "解除 Telegram 绑定",
	"Tap the link below (or send {code} to the bot manually).": "点击下方链接（或手动把 {code} 发给机器人）。",
	"Send {code} to your bot in Telegram. The code expires in 10 minutes.":
		"在 Telegram 中把 {code} 发给你的机器人。验证码 10 分钟后失效。",
	"Link your Telegram account": "绑定你的 Telegram 账号",
	"Generate link code": "生成绑定验证码",
	"Your one-time code:": "你的一次性验证码：",
	"Open in Telegram": "在 Telegram 中打开",
	"Connect a Telegram account to receive operator notifications and moderate comments from your phone. Notifications are configured as a {link} with the Telegram adapter; this page links your personal account for interactive buttons, slash commands, and the optional daily digest.":
		"关联一个 Telegram 账号，即可在手机上接收运维通知并审核评论。通知通过 Telegram 适配器以 {link} 的形式配置；本页负责绑定你的个人账号，以支持交互按钮、斜杠命令和可选的每日摘要。",

	// ── Discord ──────────────────────────────────────────────────────────────
	"The Discord bot is configured via Worker environment bindings ({token} as a secret; {pubKey} and {clientId} in {vars}), not in this panel. Paste the endpoint URL below into the Discord developer portal as the {em}.":
		"Discord 机器人通过 Worker 环境绑定配置（{token} 作为 secret；{pubKey} 和 {clientId} 位于 {vars}），不在此面板中。请把下方的端点 URL 粘贴到 Discord 开发者后台的 {em} 中。",
	"Interactions Endpoint URL": "Interactions Endpoint URL",
	"Worker secret ({cmd}).": "Worker secret（{cmd}）。",
	"Worker var ({vars}).": "Worker 变量（{vars}）。",
	"Worker var ({vars}); application id needed to register commands.":
		"Worker 变量（{vars}）；注册命令需要 application id。",
	"Interactions endpoint URL:": "Interactions 端点 URL：",
	"Set {var} to see the endpoint URL.": "设置 {var} 后才能看到端点 URL。",
	"Set {token} via {cmd} and {pubKey} in {vars} to enable the bot.":
		"通过 {cmd} 设置 {token}，并在 {vars} 中设置 {pubKey}，即可启用机器人。",
	"Server settings": "服务器设置",
	"Discord ids (enable Developer Mode, then right-click to copy an id). Leave a field empty to clear it.":
		"Discord ID（先在客户端开启开发者模式，然后右键复制 ID）。留空即可清除对应字段。",
	"Server (guild) id": "服务器（guild）ID",
	"Required for commands and the digest.": "命令和摘要功能需要此项。",
	"Moderator role id": "版主角色 ID",
	"Members with this role act as moderators.": "拥有该角色的成员将按版主权限处理。",
	"Admin role id": "管理员角色 ID",
	"Members with this role act as admins.": "拥有该角色的成员将按管理员权限处理。",
	"Digest channel id": "摘要频道 ID",
	"Daily digest goes here. Checked against Discord on save.": "每日摘要会发送到这里。保存时会向 Discord 校验。",
	"Save settings": "保存设置",
	"Slash commands": "斜杠命令",
	"Registers {cmds} in your server. Save the server id first.":
		"在你的服务器中注册 {cmds}。请先保存服务器 ID。",
	"Register commands": "注册命令",
	"Linked {time}. Buttons and slash commands run under your account, with your current role.":
		"绑定于 {time}。按钮和斜杠命令将以你的账号身份、按你当前的角色执行。",
	"Unlink Discord": "解除 Discord 绑定",
	"Link your Discord account": "绑定你的 Discord 账号",
	"Generate a code, then run {cmd} in your server. The code expires in 10 minutes.":
		"生成验证码，然后在你的服务器中运行 {cmd}。验证码 10 分钟后失效。",
	"Connect Discord to moderate comments from your server. Alerts are posted by a {link} with the Discord bot adapter; this page sets up the server, links your account and registers slash commands.":
		"关联 Discord，即可在你的服务器中审核评论。提醒由使用 Discord 机器人适配器的 {link} 推送；本页用于配置服务器、绑定账号并注册斜杠命令。",
	"Discord settings saved": "Discord 设置已保存",
	"Slash commands registered": "斜杠命令已注册",
	"Unlink this Discord account? You can no longer moderate from Discord.":
		"要解除此 Discord 账号的绑定吗？解除后将无法再通过 Discord 审核评论。",
	"Discord account unlinked": "Discord 账号已解除绑定",
	"Your linked account": "已关联的账号",
	"snowflake id": "snowflake ID",

	// ── Webhooks ─────────────────────────────────────────────────────────────
	"Generic JSON (v1 contract)": "通用 JSON（v1 契约）",
	"Slack incoming webhook": "Slack Incoming Webhook",
	"Discord webhook": "Discord Webhook",
	"Telegram bot (chat id in URL field)": "Telegram 机器人（URL 字段填 chat id）",
	"Discord bot (channel ID in URL field)": "Discord 机器人（URL 字段填频道 ID）",
	"all events": "全部事件",
	"auto-paused {time} after {n} fails": "连续失败 {n} 次后于 {time} 自动暂停",
	"Send test": "发送测试",
	"No webhook endpoints configured yet.": "尚未配置任何 Webhook 端点。",
	"No queued or recent delivery attempts recorded.": "没有排队中或近期的投递记录。",
	"Legacy {code} in use": "正在使用旧版 {code}",
	"is being delivered to as an unsigned, retry-less endpoint. Add a real endpoint below (with an HMAC secret) and remove the env var to gain signing + automatic retries.":
		"当前正作为未签名、无重试的端点接收投递。请在下方添加真正的端点（并配置 HMAC secret），然后移除该环境变量，即可获得签名和自动重试。",
	"Webhook endpoints": "Webhook 端点",
	"Each enabled endpoint receives a POST per matching event. Endpoints with an HMAC secret get an {header} header; receivers should reject unsigned deliveries in production. Failed deliveries are retried with exponential backoff for ~9 hours before the row is given up; an endpoint that gives up 10 deliveries in a row is auto-paused.":
		"每个已启用的端点会在匹配事件发生时收到一次 POST。带 HMAC secret 的端点会附带 {header} 请求头；生产环境中接收方应拒绝未签名的投递。失败的投递会以指数退避重试约 9 小时，之后该行被放弃；若某端点连续放弃 10 次投递，会自动暂停。",
	"Add endpoint": "添加端点",
	"Signed": "签名",
	"Recent deliveries": "最近的投递",
	"Retry queue entries and completed/given-up attempts across configured endpoints (latest 50).":
		"所有已配置端点的重试队列条目，以及已完成/已放弃的投递（最近 50 条）。",
	"Add webhook endpoint": "添加 Webhook 端点",
	"Edit webhook endpoint": "编辑 Webhook 端点",
	"back to webhooks": "返回 Webhook 列表",
	"Create endpoint": "创建端点",
	"Save changes": "保存更改",
	"Test delivered (HTTP {status})": "测试已送达（HTTP {status}）",
	"HTTP {status}": "HTTP {status}",
	"delivery failed": "投递失败",
	"Test failed: ": "测试失败：",
	"Test failed": "测试失败",
	"Delete this webhook endpoint? Pending retries will be cancelled.":
		"要删除这个 Webhook 端点吗？待处理的重试将被取消。",
	"delete failed: ": "删除失败：",
	"Endpoint deleted": "端点已删除",
	"save failed: ": "保存失败：",
	"Endpoint saved": "端点已保存",
	"For the {telegram} adapter, put the destination {chatId} here (e.g. {example1} or {example2}) — not a URL. The bot token comes from the {token} secret. For the {discordBot} adapter, put the {channelId} here; the bot posts alerts with moderation buttons.":
		"使用 {telegram} 适配器时，这里填目标的 {chatId}（例如 {example1} 或 {example2}），而不是 URL。机器人 token 来自 {token} secret。使用 {discordBot} 适配器时，这里填 {channelId}，机器人会发送带审核按钮的提醒。",
	"HMAC secret:": "HMAC secret：",
	"cancel rotation": "取消轮换",
	"rotate…": "轮换…",
	"remove signing": "移除签名",
	"new secret, 16–256 characters": "新 secret，16–256 个字符",
	"The stored secret is write-only — it is never rendered back to the browser. Leave this alone to keep it. Rotating invalidates the old signature immediately, so coordinate with the receiver before changing it on a live endpoint.":
		"已保存的 secret 是只写的 —— 永远不会回显到浏览器。保持不变即可沿用。轮换会立即让旧签名失效，因此在线端点上更换前请先与接收方协调。",
	"HMAC secret (recommended)": "HMAC secret（推荐）",
	"Leave blank to send unsigned. Once saved the secret is write-only: the form will offer to rotate or remove it, but never show it again — keep your own copy for the receiving end.":
		"留空则发送未签名请求。保存后 secret 变为只写：表单只提供轮换或移除，不再显示原值 —— 请自行保存一份给接收端使用。",
	"Adapter": "适配器",
	"Events:": "事件：",
	"All boxes checked = no filter (every event matches).": "全部勾选 = 不筛选（匹配所有事件）。",
	"Enabled": "启用",
	"test failed: ": "测试失败：",

	// ── Usage ────────────────────────────────────────────────────────────────
	"Couldn't fetch this metric:": "无法获取该指标：",
	"Workers": "Workers",
	"Workers requests": "Workers 请求数",
	"Last 30 days: {n} total requests.": "近 30 天：共 {n} 个请求。",
	"D1": "D1",
	"D1 database": "D1 数据库",
	"Row reads (today)": "行读取（今日）",
	"Row writes (today)": "行写入（今日）",
	"Storage size is not exposed via the analytics API — check the {link} for current consumption (free-tier ceiling: {gb} GB).":
		"分析 API 不提供存储容量数据 —— 请到 {link} 查看当前用量（免费额度上限：{gb} GB）。",
	"KV": "KV",
	"KV namespaces": "KV 命名空间",
	"Reads (today)": "读取（今日）",
	"Writes (today)": "写入（今日）",
	"Includes every KV namespace on the account. Garrul uses three: {namespaces}.":
		"包含该账号下的所有 KV 命名空间。Garrul 使用其中三个：{namespaces}。",
	"Workers AI": "Workers AI",
	"Neurons (today)": "Neurons（今日）",
	"Average: {avg} neurons per call across {n} call today.":
		"平均：今日 {n} 次调用，平均每次 {avg} 个 neurons。",
	"Average: {avg} neurons per call across {n} calls today.":
		"平均：今日 {n} 次调用，平均每次 {avg} 个 neurons。",
	"No Workers AI calls today.": "今天没有 Workers AI 调用。",
	"Includes every Worker on the account. Garrul calls Workers AI once per new comment when {provider} is {value}. Both Workers plans include 10,000 neurons a day (reset 00:00 UTC). On the Free plan, calls past that fail and comments are posted without an AI check.":
		"包含该账号下的所有 Worker。当 {provider} 为 {value} 时，Garrul 每收到一条新评论会调用一次 Workers AI。两种 Workers 套餐每天均含 10,000 个 neurons（UTC 00:00 重置）。在免费套餐下，超出后的调用会失败，评论将在没有 AI 检查的情况下发布。",
	"Comments by domain": "按域名统计的评论",
	"…and {n} more domain": "……另有 {n} 个域名",
	"…and {n} more domains": "……另有 {n} 个域名",
	"Cloudflare usage": "Cloudflare 用量",
	"Live counters from Cloudflare's GraphQL Analytics API. Cached for 5 minutes (snapshot: {time}). Free-tier ceilings shown next to each bar; bars turn yellow at 75% and red at 90%.":
		"来自 Cloudflare GraphQL Analytics API 的实时计数。缓存 5 分钟（快照时间：{time}）。每条进度条旁标出免费额度上限；达到 75% 变黄，90% 变红。",
	"Cloudflare usage — not configured": "Cloudflare 用量 —— 尚未配置",
	"This page surfaces today's Workers, D1, KV and Workers AI usage against the free-tier ceilings so you can see headroom before you hit a limit. It's fully optional — the rest of the admin works without it.":
		"本页展示今日 Workers、D1、KV 和 Workers AI 的用量与免费额度上限的对比，便于你在触限前了解余量。此功能完全可选 —— 不启用也不影响后台其他功能。",
	"Create a Cloudflare API token at {link} with the following least-privilege scopes:":
		"在 {link} 创建一个 Cloudflare API token，并授予以下最小权限范围：",
	"Find your account ID in the right sidebar of any zone's overview page (or run {cmd}).":
		"在任意站点概览页右侧栏可以找到你的 Account ID（或运行 {cmd}）。",
	"Set {token} as a Worker secret and {account} under {vars} in {toml}, then redeploy:":
		"将 {token} 设为 Worker secret，并把 {account} 写入 {toml} 的 {vars}，然后重新部署：",
	"The token never leaves the Worker — there is no client-side JS that sees it, and it's not echoed in any UI. The Worker validates it on first load with a low-privilege {probe} probe.":
		"token 不会离开 Worker —— 没有客户端 JS 能看到它，界面中也不会回显。Worker 首次加载时会用低权限的 {probe} 进行校验。",
	"Cloudflare usage — token error": "Cloudflare 用量 —— token 错误",
	"The {token} currently configured did not validate. Cloudflare's verify endpoint returned: {error}.":
		"当前配置的 {token} 未通过校验。Cloudflare 的 verify 端点返回：{error}。",
	"Common causes: the token was revoked or expired, or the stored value was truncated when it was set. Re-create the token with the three scopes listed in the setup guide and run {cmd} again.":
		"常见原因：token 已被吊销或过期，或者保存时值被截断。请按配置指南创建带三个权限范围的 token，并重新运行 {cmd}。",
	"Both account-owned ({cfat}-prefixed) and user-owned tokens are accepted — Garrul probes each verify endpoint. A dropped scope or a wrong {account} does {em} land here: those surface as a per-panel error on the dashboard instead.":
		"账号级（{cfat} 前缀）和用户级 token 均可使用 —— Garrul 会分别探测两个 verify 端点。缺少权限范围或 {account} 填错 {em} 会出现在这里：它们会以面板级错误显示在用量页上。",
	"{pct}% of free-tier ceiling": "占免费额度上限 {pct}%",

	// ── Operator ─────────────────────────────────────────────────────────────
	"Anonymous ghost identities: {n}.": "匿名幽灵身份：{n} 个。",
	"These are {never} swept — for a signed-out visitor the hashed IP {is} the account (it's how a returning visitor finds their own comments, and how a ghost ban keeps applying), so expiring it would delete accounts rather than hashes. Clear them per-person from a user's page (\"Erase personal data\"), or all at once with the purge runbook in {doc} §11 if the hashing secret ever leaks.":
		"这些{never}会被清理 —— 对未登录访客来说，哈希后的 IP {is} 其账号（回访者正是靠它找到自己的评论，幽灵封禁也靠它持续生效），让它们过期等于删除账号而不是删除哈希。请按需在用户页面逐个清除（“清除个人数据”）；若哈希密钥发生泄露，可按 {doc} 第 11 节的清除流程一次性全部清除。",
	"IP-hash retention": "IP 哈希保留策略",
	"Off. Stored hashes are kept for the life of the row.": "已关闭。已存储的哈希会随该行数据一直保留。",
	"Set to {days} day(s), which is below the {min}-day floor — the sweep refuses to run rather than purge nearly everything on a typo. Raise it to {min} or more, or set it to 0 to turn retention off deliberately.":
		"当前为 {days} 天，低于 {min} 天的下限 —— 清理任务会拒绝执行，以免因一次笔误把几乎所有数据清空。请调到 {min} 天或以上，或设为 0 以明确关闭保留策略。",
	"Change it on {settings} (or via {var}).": "可在{settings}中修改（或通过 {var}）。",
	"Comments currently holding a hashed IP: {n}.": "当前保存了哈希 IP 的评论：{n} 条。",
	"Window: {days} days. The cron sweeps automatically; this button just drains the backlog now instead of over the next few ticks. {irreversible} — nothing reconstructs a cleared hash.":
		"保留窗口：{days} 天。定时任务会自动清理；此按钮只是立刻处理积压，而不必等接下来几轮。{irreversible} —— 哈希一旦清除无法还原。",
	"Past the window right now — comments: {comments} · reports: {reports}.":
		"当前已超出窗口 —— 评论：{comments} · 举报：{reports}。",
	"Sweep now": "立即清理",
	"Cleared {comments} comment(s) · {reports} report(s)": "已清除 {comments} 条评论 · {reports} 条举报",
	"Nothing to do — the cron has already swept everything past the window.":
		"无需操作 —— 定时任务已清理完所有超出窗口的数据。",
	"Clear stored IP hashes older than {days} days? This cannot be undone.":
		"要清除超过 {days} 天的已存储 IP 哈希吗？此操作无法撤销。",
	"Audit-log retention": "审计日志保留策略",
	"The audit log is empty.": "审计日志为空。",
	"Rows: {n}, oldest dated {date}.": "记录数：{n}，最早一条日期为 {date}。",
	"Off. Moderation history is kept indefinitely.": "已关闭。审核历史将永久保留。",
	"Set to {days} day(s), which is below the {min}-day floor — the sweep refuses to run rather than shred months of moderation history on a typo. Raise it to {min} or more, or set it to 0 to keep everything deliberately.":
		"当前为 {days} 天，低于 {min} 天的下限 —— 清理任务会拒绝执行，以免因一次笔误删掉数月的审核历史。请调到 {min} 天或以上，或设为 0 以明确永久保留。",
	"Window: {days} days. The cron prunes automatically; this button just drains the backlog now instead of over the next few ticks. {irreversible} — a pruned row is gone, and with it the record of why an action was taken.":
		"保留窗口：{days} 天。定时任务会自动修剪；此按钮只是立刻处理积压，而不必等接下来几轮。{irreversible} —— 被修剪的记录会消失，连同当时采取该操作的原因。",
	"Past the window right now: {n}.": "当前已超出窗口：{n} 条。",
	"Prune now": "立即修剪",
	"Deleted {n} row(s)": "已删除 {n} 行",
	"Nothing to do — the cron has already pruned everything past the window.":
		"无需操作 —— 定时任务已修剪完所有超出窗口的数据。",
	"Delete audit-log rows older than {days} days? This cannot be undone.":
		"要删除超过 {days} 天的审计日志吗？此操作无法撤销。",
	"Export site data": "导出站点数据",
	"Every post, comment (all statuses), user, vote, reaction, page vote/reaction and confirmed subscription. JSON is the full backup; CSV is the comments alone, for a spreadsheet — cells that a spreadsheet would run as a formula get a leading {quote}. Hashed IPs, user agents and subscription tokens are never included; user emails are.":
		"包含所有文章、评论（全部状态）、用户、投票、表情回应、页面投票/回应以及已确认的订阅。JSON 是完整备份；CSV 只含评论，便于用表格软件打开 —— 会被表格软件当成公式执行的单元格前会加一个 {quote}。哈希 IP、User-Agent 和订阅 token 永不会包含在内；用户邮箱会包含。",
	"One export reads every row, which counts against the D1 free-tier daily read quota. Each download is recorded in the audit log. A site past roughly 20,000 rows is refused — one Worker request can't page that far — so use {cmd} instead.":
		"一次导出会读取所有行，会计入 D1 免费套餐的每日读取额度。每次下载都会记录到审计日志。数据量超过约 20,000 行的站点会被拒绝 —— 单个 Worker 请求无法分页读取这么远 —— 请改用 {cmd}。",
	"Download JSON": "下载 JSON",
	"Download CSV": "下载 CSV",
	"Seed demo post": "生成演示文章",
	"Inserts the {welcome} post + a small comment thread. Skipped when the welcome post already has comments.":
		"插入 {welcome} 文章和一小段评论。若该欢迎文章已有评论，则跳过。",
	"Seed demo": "生成演示数据",
	"Already seeded — nothing changed.": "已生成过演示数据 —— 未做任何更改。",
	"Inserted {comments} comments, {users} users.": "已插入 {comments} 条评论、{users} 个用户。",
	"Disabled in production. Set {var} on this instance to enable.": "生产环境已禁用。在此实例上设置 {var} 即可启用。",
	"Rerender comments": "重新渲染评论",
	"Current renderer version: {version}. Up to date: {up} · Stale: {stale}{oldest}.":
		"当前渲染器版本：{version}。已是最新：{up} · 待更新：{stale}{oldest}。",
	"· oldest stale at v{v}": "· 最早待更新的为 v{v}",
	"Run rerender": "开始重新渲染",
	"Processed {processed} · remaining {remaining}": "已处理 {processed} · 剩余 {remaining}",
	"Nothing to do — all comments are at the current version.": "无需操作 —— 所有评论都已是当前版本。",
	"Import comments": "导入评论",
	"Uploads a Disqus comment-export XML file — gzipped ({gz}) or not — and ingests it into D1. Idempotent: re-running the same file is a no-op (deduplicated by Disqus comment ID). Imported HTML is stripped and re-rendered through the standard markdown allowlist.":
		"上传 Disqus 导出的评论 XML 文件（可压缩为 {gz}），并导入 D1。幂等：重复运行同一文件不会产生变化（按 Disqus 评论 ID 去重）。导入的 HTML 会被剥离，并通过标准 markdown 白名单重新渲染。",
	"Uploads a Remark42 backup — the {gz} that {backup} writes nightly, or the plain JSONL the export API streams. Idempotent, deduplicated by Remark42 comment ID. Bodies come from the markdown the author typed where Remark42 kept it, and from its rendered HTML where it did not. Pages are reconstructed from comment URLs, because a Remark42 export carries no page records.":
		"上传 Remark42 备份 —— 即 {backup} 每晚写出的 {gz}，或导出 API 流式输出的纯 JSONL。幂等，按 Remark42 评论 ID 去重。若 Remark42 保留了作者输入的 markdown，则正文取自 markdown；否则取自其渲染后的 HTML。由于 Remark42 导出不含页面记录，页面信息由评论 URL 重建。",
	"Uploads a Comentario export — the single JSON document its admin UI writes, gzipped or not — or a legacy Commento one. The document's own {version} field picks the reader, so both go here. Idempotent, deduplicated by the source's comment ID. Comentario stores markdown, so bodies come across as the author typed them. What is marked spam is a comment a human moderator rejected; neither product has a spam classifier.":
		"上传 Comentario 导出 —— 其管理界面写出的单个 JSON 文档（可压缩），或旧版 Commento 的导出。程序会根据文档自身的 {version} 字段选择解析器，因此两者都可以上传到这里。幂等，按来源的评论 ID 去重。Comentario 存储 markdown，因此正文保持作者输入的原样。标记为垃圾的，是人工版主拒绝的评论；这两个产品都没有垃圾评论分类器。",
	"isso ships no export at all — {db} is its data store, read directly by the isso server itself. Run {dump} against that file on the machine that has it, then upload the JSON it writes here. Idempotent, deduplicated by isso's own comment id. isso stores markdown, so bodies pass through unchanged. Pending comments land in the moderation queue. Tick \"include deleted\" to keep isso's tombstones — it only retains one while it still has replies, so dropping it leaves those replies with no parent.":
		"isso 本身不提供导出功能 —— {db} 就是它的数据存储，由 isso 服务直接读取。请在有该文件的机器上运行 {dump}，然后把生成的 JSON 上传到这里。幂等，按 isso 自己的评论 ID 去重。isso 存储 markdown，因此正文原样通过。待审核评论会进入审核队列。勾选“包含已删除”可保留 isso 的墓碑记录 —— 它只在仍有回复时保留墓碑，若丢弃，这些回复就会失去父评论。",
	"Cusdis is deprecated upstream and ships no export — {db} is its data store. Run {dump} against that file on the machine that has it, then upload the JSON it writes here. Idempotent, deduplicated by Cusdis' own comment id. Cusdis stores markdown, so bodies pass through unchanged. Unapproved comments land in the moderation queue. Tick \"include deleted\" to keep soft-deleted comments — Cusdis keeps their author and text, and a deleted parent's replies otherwise become top-level. A project you deleted in Cusdis is left out unless you name its id below.":
		"Cusdis 上游已停止维护，且不提供导出 —— {db} 就是它的数据存储。请在有该文件的机器上运行 {dump}，然后把生成的 JSON 上传到这里。幂等，按 Cusdis 自己的评论 ID 去重。Cusdis 存储 markdown，因此正文原样通过。未审核的评论会进入审核队列。勾选“包含已删除”可保留软删除的评论 —— Cusdis 会保留其作者和正文，否则被删父评论的回复会变成顶级评论。你在 Cusdis 中删除的项目会被排除，除非在下方填写其 ID。",
	"Project (optional)": "项目（可选）",
	"Domain (optional)": "域名（可选）",
	"project id UUID": "项目 ID UUID",
	"domainId UUID, or a host for Commento v1": "domainId UUID，或 Commento v1 的 host",
	"Both products are multi-site and neither namespaces page paths by site, so an export carrying two domains is refused rather than flattened — two sites' {about} would silently become one page here. Leave this blank for a single-domain export; if the import is refused, the error names the domains it found, and you run it once per domain.":
		"这两个产品都支持多站点，且都不按站点区分页面路径，因此包含两个域名的导出会被拒绝而不是被合并 —— 否则两个站点的 {about} 会在本站悄悄变成同一个页面。单域名导出请留空；若导入被拒绝，错误信息会列出发现的域名，你需按域名各运行一次。",
	"One Cusdis database holds every project (site) you created, and pages on two projects can share a path, so a dump carrying two projects is refused rather than flattened. Leave this blank for a single-project dump; if the import is refused, the error names each project's id and title, and you run it once per project — by id, since Cusdis does not keep titles unique.":
		"一个 Cusdis 数据库包含你创建的所有项目（站点），不同项目的页面可能共用同一路径，因此包含两个项目的导出会被拒绝而不是被合并。单项目导出请留空；若导入被拒绝，错误信息会列出每个项目的 ID 和标题，你需按项目各运行一次 —— 用 ID 指定，因为 Cusdis 不保证标题唯一。",
	"Site origin (optional)": "站点源（可选）",
	"isso stores paths, not URLs — {uri} has no host of its own. Without an origin here, imported pages have no permalink URL until you set one by hand; with it, each thread's link is resolved against this origin.":
		"isso 存储的是路径而非 URL —— {uri} 本身不含主机名。这里不填源地址时，导入的页面在你手动设置之前没有永久链接；填写后，每个 thread 的链接都会基于该源地址解析。",
	"A Cusdis page's URL is whatever the host page passed as {attr}, and it is often empty. Pages that have one keep it; for the rest, an origin here resolves the page's path into a permalink, and without one they have no URL until you set one by hand.":
		"Cusdis 页面的 URL 就是宿主页面传入的 {attr}，而且经常为空。已有 URL 的页面保持原样；其余页面可通过这里填写的源地址，把页面路径解析成永久链接，不填则在你手动设置之前没有 URL。",
	"Dry run (parse + plan only)": "试运行（仅解析并生成计划）",
	"Include deleted": "包含已删除",
	"Include spam": "包含垃圾",
	"Run import": "开始导入",
	"Importing… don't navigate away.": "导入中…请勿离开本页。",
	"file too large (max {mb} MB)": "文件过大（最大 {mb} MB）",
	"import failed": "导入失败",
	"Max upload: {mb} MB, and a gzipped file must also stay under {mb} MB once expanded. For larger exports use the CLI: {cli}.":
		"最大上传：{mb} MB；压缩文件解压后也必须不超过 {mb} MB。更大的导出请使用 CLI：{cli}。",
};
