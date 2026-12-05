/**
 * A short note that slides up from the bottom of the screen, read out by screen readers.
 * One at a time: a new toast replaces the last. Write it in the tool's own voice.
 * @param {string} text
 */
export function toast(text: string): void;
/** Whether a point is on screen: what happens out of sight should make no sound either. */
export function inView(x: any, y: any): boolean;
/**
 * A paper plane that flies off an element, up and to the right: the answer to "Copy link".
 * @param {Element} from
 */
export function paperPlane(from: Element): void;
/**
 * "Nice." The visitor's number landed on 69 and stayed there. Shown above the element for a
 * moment; screen readers aren't told, since it's only a wink.
 * @param {Element} at
 */
export function nice(at: Element): void;
/**
 * Watches a number and calls `nice` when it settles on 69: not while a slider is still moving
 * through it, and not for the value the page opened with. Returns a function to feed values to:
 *
 *   const watch = niceWatcher();
 *   $effect(() => watch(value, () => slider));
 *
 * @param {number} [wait] how long the value must rest, in milliseconds
 * @returns {(value: number, at: () => Element | null | undefined) => void}
 */
export function niceWatcher(wait?: number): (value: number, at: () => Element | null | undefined) => void;
/**
 * A few soft tones, made in the browser: the stuff of a tool's signature sound (Governmint's
 * coin clink is `playTones([[1319, 0, 0.035], [1976, 0.008, 0.016], [1397, 0.07, 0.02]])`).
 * Silent until the visitor switches sound on. Keep it quiet and under half a second.
 * @param {[frequency: number, delay: number, level: number][]} partials
 * @param {{ length?: number, cutoff?: number }} [options] seconds each tone lasts; the filter that takes the edge off
 */
export function playTones(partials: [frequency: number, delay: number, level: number][], { length, cutoff }?: {
    length?: number;
    cutoff?: number;
}): void;
/**
 * Buttons answer a click with a small movement: they press in (the stylesheet), and their icon
 * does what the button says (data-click names it: pop, spin, tumble, bounce, swing-left,
 * swing-right). Also: Escape hides tooltips until the pointer moves again. The shell installs
 * this once for the whole page.
 */
export function clickDelights(): void;
/**
 * Where a tooltip goes, for a button from `left` to `right` on a screen `screen` wide. A tooltip
 * hangs from its button's right edge ('end'), or its left with data-tip-align="start": that
 * side stays while it has room for the widest tooltip, min(320px, 80vw); otherwise the side
 * with more room. `room` is the widest the tooltip may be there, so it never leaves the screen.
 * @param {number} left
 * @param {number} right
 * @param {number} screen
 * @param {'start' | 'end'} [prefer]
 * @param {number} [margin]
 * @returns {{ align: 'start' | 'end', room: number }}
 */
export function fitTip(left: number, right: number, screen: number, prefer?: "start" | "end", margin?: number): {
    align: "start" | "end";
    room: number;
};
/**
 * Tooltips stay on the screen: as one shows (pointer, touch or keyboard) it takes the side with
 * room and is no wider than that room (--eu-tip-room). On a phone a pill at the left of its row
 * pushed its tooltip off the left of the screen (Stijn, 5 December 2026). The side a page chose
 * with data-tip-align stays its first choice. The shell installs this once for the whole page.
 */
export function fittingTips(): void;
/**
 * Calls back when the Konami code is typed. Keys typed into a field don't count.
 * @param {() => void} then
 * @returns {() => void} stops listening
 */
export function konami(then: () => void): () => void;
/**
 * Sends an emu across the foot of an element (the footer). Eurth has history with emus.
 * Skipped for reduced motion, where a toast says what was missed.
 * @param {Element} across
 */
export function emu(across: Element): void;
/**
 * Beats the hearts inside an element a few times each time it comes into view.
 * @param {Element} element
 */
export function beatHearts(element: Element): void;
/**
 * Links to other sites open in a new tab, and say so to screen readers through one shared,
 * hidden note. A watcher catches links added later (dialogs, results), so none is missed.
 */
export function externalLinks(): void;
/**
 * line-md icons draw themselves again when their button or link is pointed at or reached with
 * the keyboard, and when they scroll into view: an icon below the fold would otherwise have
 * finished before anyone saw it. The shell installs this once for the whole page.
 */
export function lineIcons(): void;
/**
 * The pinned header (.eu-header): the stylesheet pins it one blue bar's height above the screen,
 * so the name's line stays in view. This measures the blue bar and the name's line and keeps
 * --eu-topbar-height, --eu-name-height and --eu-sticky-top on the root true to them, whatever
 * wraps: the last is how much of the screen's top the header covers, where a tool's own pinned
 * parts stop. Until this has run the stylesheet's own values stand, which are right while
 * neither line wraps; without script nothing is pinned (the stylesheet sees to that), because
 * nothing could measure.
 *
 * The blue bar comes back when the reader scrolls up, and leaves again when they scroll down:
 * the pages, About, the Tools menu and the Deluminator are a flick away anywhere on the page.
 * --eu-sticky-top grows by the bar's height while it shows (the stylesheet glides it), so a
 * tool's own pinned parts move down with it and are never covered. Only the reader's own
 * scrolling brings the bar back (wheel, touch, the scroll keys, the scrollbar): a jump the
 * page makes itself, to an earlier section say, lands where it aimed, with nothing sliding in
 * over it. Keyboard focus in the bar brings it back too, so focus is never out of sight. The
 * bar stays away where it and the name's line together would cover more than half the screen.
 * The shell installs this once for the whole page.
 */
export function pinnedHeader(): void;
/**
 * Opens the suite's About window (components/AboutDialog.svelte), if the page has one and it
 * isn't open already. For a tool that wants to point at it from a place of its own.
 * @returns {boolean} whether it opened
 */
export function openAbout(): boolean;
/**
 * About: anything marked data-eu-about opens the suite's About window (the pill in the blue
 * bar, the "?" button on the name's line), and so does the ? key, unless the visitor is typing,
 * another window is open, or single-key shortcuts are switched off (WCAG 2.1.4). A click beside
 * the window closes it, like its Close button and Escape. A page without the window (a tool
 * with an About of its own) gets none of this. The shell installs it once for the whole page.
 */
export function aboutWindow(): void;
/**
 * The scroll line (.eu-progress, placed by components/Header.astro): how far down the page the
 * reader is, from 0 to 1, kept in --eu-progress for the stylesheet to draw. The shell installs
 * this once for the whole page.
 */
export function scrollLine(): void;
/** A click outside an open menu, or Escape, closes it (the Tools menu is a <details>). */
export function closingMenus(): void;
/** Space kept between a tooltip and the edge of the screen, in CSS pixels: the page's gutter. */
export const TIP_MARGIN: 16;
