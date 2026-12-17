import {
	type Comment,
	type CommentStatus,
	countOpenReportsByComment,
	getUser,
} from "../../db/queries";
import type { Bindings } from "../../index";
import { publicBaseUrl } from "../public-base";
import type { OpAction } from "./codec";
import { type BotLocale, botLocaleFor, botT } from "./i18n";

export type OpButton = {
	action: OpAction;
	label: string;
	style: "primary" | "secondary" | "success" | "danger";
};

// All text is plain; each transport escapes for its own markup.
export type OpCard = {
	title: string;
	lines: string[];
	snippet?: string;
	doneBy?: string;
	adminUrl?: string;
	commentId: string;
	buttons: OpButton[][];
};

/** First `max` code points of `s`; unlike `slice` it never splits a surrogate pair. */
export const truncateCodePoints = (s: string, max: number): string =>
	s.length <= max ? s : Array.from(s).slice(0, max).join("");

/** `truncateCodePoints` plus a trailing ellipsis when something was cut. */
export const ellipsize = (s: string, max: number): string => {
	const cut = truncateCodePoints(s, max);
	return cut.length < s.length ? `${cut}…` : s;
};

export const relativeAge = (
	since: number,
	now: number,
	locale: BotLocale = "en",
): string => {
	const ms = Math.max(0, now - since);
	const mins = Math.floor(ms / 60000);
	const bt = botT(locale);
	if (mins < 60) return bt("{n}m", { n: mins });
	const hrs = Math.floor(mins / 60);
	if (hrs < 24) return bt("{n}h", { n: hrs });
	return bt("{n}d", { n: Math.floor(hrs / 24) });
};

const label = (
	locale: BotLocale,
	source: string,
): string => botT(locale)(source);

export const buttonsFor = (
	status: CommentStatus | null | undefined,
	opts: {
		reported: boolean;
		queue?: boolean;
		banLabel?: "ban" | "banr";
		locale?: BotLocale;
	},
): OpButton[][] => {
	const locale = opts.locale ?? "en";
	const banBtn: OpButton = {
		action: opts.banLabel ?? "ban",
		label: locale === "zh-Hans" ? "拉黑" : "⛔ Ban author",
		style: "danger",
	};
	const resolveBtn: OpButton = {
		action: "resolve",
		label: locale === "zh-Hans" ? "忽略举报" : "📁 Resolve reports",
		style: "secondary",
	};
	const nextBtn: OpButton = {
		action: "nx",
		label: locale === "zh-Hans" ? "下一条" : "⏭ Next",
		style: "secondary",
	};

	if (locale === "zh-Hans") {
		// Fork layout for Simplified Chinese: first row is the four everyday
		// actions (通过 / 删除 / 回复 / 拉黑); the admin link row and the rarer
		// actions (ban with reason, ignore reports, next in queue) are added by
		// toInlineKeyboard.
		const approveBtn = (action: "approve" | "restore"): OpButton => ({
			action,
			label: action === "restore" ? "恢复" : "通过",
			style: "success",
		});
		if (status === "deleted") {
			const row: OpButton[] = [banBtn];
			if (opts.reported) row.push(resolveBtn);
			const rows: OpButton[][] = [row];
			if (opts.queue) rows.push([nextBtn]);
			return rows;
		}
		const first: OpButton[] = [];
		if (status === "approved") {
			// already approved: no-op "通过" is hidden
		} else if (status === "spam") {
			first.push(approveBtn("restore"));
		} else {
			first.push(approveBtn("approve"));
		}
		first.push(
			{ action: "delete", label: "删除", style: "danger" },
			{ action: "reply", label: "回复", style: "primary" },
			banBtn,
		);
		const rows: OpButton[][] = [first];
		if (opts.reported) rows.push([resolveBtn]);
		if (opts.queue) rows.push([nextBtn]);
		return rows;
	}

	if (status === "deleted") {
		const row: OpButton[] = [banBtn];
		if (opts.reported) row.push(resolveBtn);
		const rows: OpButton[][] = [row];
		if (opts.queue) {
			rows.push([nextBtn]);
		}
		return rows;
	}
	// Unknown status falls back to the full triage: an idempotent Approve beats
	// hiding a needed action.
	let first: OpButton[];
	if (status === "spam") {
		first = [{ action: "restore", label: "✅ Not spam", style: "success" }];
	} else if (status === "approved") {
		first = [{ action: "spam", label: "🚫 Spam", style: "danger" }];
	} else {
		first = [
			{ action: "approve", label: "✅ Approve", style: "success" },
			{ action: "spam", label: "🚫 Spam", style: "danger" },
		];
	}
	const second: OpButton[] = [
		{ action: "delete", label: "🗑 Delete", style: "danger" },
		banBtn,
		{ action: "reply", label: "↩️ Reply", style: "primary" },
	];
	if (opts.reported) {
		second.push(resolveBtn);
	}
	const rows = [first, second];
	if (opts.queue) {
		rows.push([nextBtn]);
	}
	return rows;
};

export const renderQueueCard = async (
	env: Bindings,
	comment: Comment,
): Promise<OpCard> => {
	const [author, counts] = await Promise.all([
		getUser(env.DB, comment.user_id),
		countOpenReportsByComment(env.DB, [comment.id]),
	]);
	const openReports = counts[comment.id] ?? 0;
	const base = publicBaseUrl(env);
	const locale = botLocaleFor(env);
	const bt = botT(locale);
	return {
		title: bt("Pending comment"),
		lines: [
			bt("Author: {name}", { name: author?.name ?? (locale === "zh-Hans" ? "未知" : "unknown") }),
			locale === "zh-Hans"
				? bt("On: {slug} · {age} ago", {
						slug: comment.post_slug,
						age: relativeAge(comment.created_at, Date.now(), locale),
					})
				: `On: ${comment.post_slug} · ${relativeAge(comment.created_at, Date.now(), locale)} ago`,
		],
		snippet: ellipsize(comment.body_md, 200),
		...(base && {
			adminUrl: `${base}/admin/comments/${encodeURIComponent(comment.id)}`,
		}),
		commentId: comment.id,
		buttons: buttonsFor(comment.status, {
			reported: openReports > 0,
			queue: true,
			locale,
		}),
	};
};
