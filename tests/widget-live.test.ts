/**
 * Fork addition: the widget's minimal live-refresh decision logic
 * (src/widget/live.ts).
 */
import { describe, expect, it } from "vitest";
import {
	LIVE_INTERVAL_MS,
	liveInit,
	liveObserve,
	liveShouldPoll,
} from "../src/widget/live";

describe("liveObserve", () => {
	it("establishes the baseline on the first good poll", () => {
		const s = liveObserve(liveInit(), 3);
		expect(s).toEqual({ baseline: 3, news: false });
	});

	it("ignores failed polls", () => {
		const s0 = liveInit();
		expect(liveObserve(s0, null)).toBe(s0);
		expect(liveObserve({ baseline: 3, news: false }, Number.NaN)).toEqual({
			baseline: 3,
			news: false,
		});
	});

	it("flags news when the count grows and keeps the old baseline until reload", () => {
		const s1 = liveObserve({ baseline: 3, news: false }, 4);
		expect(s1).toEqual({ baseline: 3, news: true });
		// Another poll at the same count returns the same state object.
		expect(liveObserve(s1, 4)).toBe(s1);
		// Even more comments keep news on without moving the baseline.
		expect(liveObserve(s1, 7)).toEqual({ baseline: 3, news: true });
	});

	it("clears news and follows the count down when comments disappear", () => {
		expect(liveObserve({ baseline: 3, news: true }, 2)).toEqual({
			baseline: 2,
			news: false,
		});
	});

	it("is a no-op when the count is unchanged", () => {
		const s0 = { baseline: 3, news: false };
		expect(liveObserve(s0, 3)).toBe(s0);
	});
});

describe("liveShouldPoll", () => {
	it("polls only when the tab is visible and the widget is attached", () => {
		expect(liveShouldPoll(true, true)).toBe(true);
		expect(liveShouldPoll(false, true)).toBe(false);
		expect(liveShouldPoll(true, false)).toBe(false);
		expect(liveShouldPoll(false, false)).toBe(false);
	});
});

describe("LIVE_INTERVAL_MS", () => {
	it("polls at most once a minute (省流)", () => {
		expect(LIVE_INTERVAL_MS).toBe(60_000);
	});
});
