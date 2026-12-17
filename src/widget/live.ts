/**
 * "极简省流" live refresh (fork addition).
 *
 * The widget has no push channel (no SSE / WebSocket / long poll). Instead,
 * while the reader is looking at an open comments section, it asks the tiny
 * `/api/v1/counts` endpoint once a minute (edge-cached 60s, a few dozen bytes)
 * whether the approved-comment count for this slug has grown. If it has, the
 * widget shows a "new comments — click to refresh" button above the list
 * rather than re-fetching and re-rendering the whole thread on its own: the
 * poll costs almost nothing, and the reader decides when to spend the bytes on
 * the full list.
 *
 * All the decision logic lives here, DOM- and timer-free, so it is unit-tested.
 */

/** How often to ask /counts while the tab is visible and the widget is mounted. */
export const LIVE_INTERVAL_MS = 60_000;

export type LiveState = {
	/** Approved-comment count the rendered list was built against. */
	baseline: number | null;
	/** Whether more approved comments exist than the baseline. */
	news: boolean;
};

export const liveInit = (): LiveState => ({ baseline: null, news: false });

/**
 * Fold one poll result into the state.
 *
 * - A failed / unparseable poll (null) changes nothing.
 * - The first good poll establishes the baseline (the count at render time
 *   could not be read from the list response without counting the tree).
 * - A higher count flips `news` on and keeps the old baseline, so the button
 *   stays until the reader reloads (which starts a fresh state).
 * - A lower count means comments were removed or unapproved: no "new" button,
 *   and the baseline follows the count down so a single later approval is
 *   detected.
 */
export const liveObserve = (state: LiveState, polled: number | null): LiveState => {
	if (polled === null || !Number.isFinite(polled)) return state;
	if (state.baseline === null) return { baseline: polled, news: false };
	if (polled > state.baseline) {
		return state.news ? state : { baseline: state.baseline, news: true };
	}
	if (polled < state.baseline) return { baseline: polled, news: false };
	return state;
};

/** Only poll in a visible tab whose widget is still attached. */
export const liveShouldPoll = (visible: boolean, connected: boolean): boolean =>
	visible && connected;
