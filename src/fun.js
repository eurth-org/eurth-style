/**
 * Small delights that live for a moment outside the page's layout: a toast, a paper plane,
 * "Nice.", tones, and buttons whose icons act out their click. A click's answer takes under
 * half a second; nothing here ever blocks input; anything that moves is skipped for reduced
 * motion; sound plays only once the visitor has switched it on (src/prefs.js).
 */
import { faPaperPlane } from '@fortawesome/free-solid-svg-icons';
import { calm, shortcutsOn, soundOn } from './prefs.js';

/**
 * A short note that slides up from the bottom of the screen, read out by screen readers.
 * One at a time: a new toast replaces the last. Write it in the tool's own voice.
 * @param {string} text
 */
export function toast(text) {
  document.querySelector('.eu-toast')?.remove();
  const note = document.createElement('div');
  note.className = 'eu-toast';
  note.setAttribute('role', 'status');
  note.textContent = text;
  document.body.append(note);
  setTimeout(() => note.classList.add('eu-leaving'), 2400);
  setTimeout(() => note.remove(), 2900);
}

/** Whether a point is on screen: what happens out of sight should make no sound either. */
export function inView(x, y) {
  return x >= 0 && y >= 0 && x <= innerWidth && y <= innerHeight;
}

/**
 * A paper plane that flies off an element, up and to the right: the answer to "Copy link".
 * @param {Element} from
 */
export function paperPlane(from) {
  if (calm()) return;
  const box = from.getBoundingClientRect();
  const [w, h, , , d] = faPaperPlane.icon;
  const plane = document.createElement('span');
  plane.className = 'eu-plane';
  plane.innerHTML = `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><path fill="currentColor" d="${d}"/></svg>`;
  plane.style.left = `${box.left + box.width / 2}px`;
  plane.style.top = `${box.top}px`;
  document.body.append(plane);
  plane
    .animate(
      [
        { transform: 'translate(-50%, 0) rotate(0deg)', opacity: 1 },
        { transform: 'translate(40px, -60px) rotate(-8deg)', opacity: 1, offset: 0.5 },
        { transform: 'translate(160px, -170px) rotate(-18deg) scale(0.6)', opacity: 0 },
      ],
      { duration: 1100, easing: 'cubic-bezier(.4,0,.6,1)' },
    )
    .finished.finally(() => plane.remove());
}

/**
 * "Nice." The visitor's number landed on 69 and stayed there. Shown above the element for a
 * moment; screen readers aren't told, since it's only a wink.
 * @param {Element} at
 */
export function nice(at) {
  const box = at.getBoundingClientRect();
  if (!inView(box.left + box.width / 2, box.top)) return;
  const note = document.createElement('span');
  note.className = 'eu-nice';
  note.setAttribute('aria-hidden', 'true');
  note.textContent = 'Nice.';
  note.style.left = `${box.left + box.width / 2}px`;
  note.style.top = `${box.top}px`;
  document.body.append(note);
  setTimeout(() => note.remove(), 1600);
}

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
export function niceWatcher(wait = 800) {
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let timer;
  /** @type {number | undefined} */
  let last;
  return (value, at) => {
    if (value === last) return;
    const first = last === undefined;
    last = value;
    clearTimeout(timer);
    if (first || value !== 69) return;
    timer = setTimeout(() => {
      const el = at();
      if (el) nice(el);
    }, wait);
  };
}

/** @type {AudioContext | null} */
let audio = null;

/**
 * A few soft tones, made in the browser: the stuff of a tool's signature sound (Governmint's
 * coin clink is `playTones([[1319, 0, 0.035], [1976, 0.008, 0.016], [1397, 0.07, 0.02]])`).
 * Silent until the visitor switches sound on. Keep it quiet and under half a second.
 * @param {[frequency: number, delay: number, level: number][]} partials
 * @param {{ length?: number, cutoff?: number }} [options] seconds each tone lasts; the filter that takes the edge off
 */
export function playTones(partials, { length = 0.25, cutoff = 2400 } = {}) {
  if (!soundOn() || typeof AudioContext === 'undefined') return;
  audio ??= new AudioContext();
  const now = audio.currentTime;
  const soften = audio.createBiquadFilter();
  soften.type = 'lowpass';
  soften.frequency.value = cutoff;
  soften.connect(audio.destination);
  for (const [frequency, delay, level] of partials) {
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.type = 'sine';
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(0.0001, now + delay);
    volume.gain.exponentialRampToValueAtTime(Math.min(level, 0.2), now + delay + 0.012);
    volume.gain.exponentialRampToValueAtTime(0.0001, now + delay + length);
    tone.connect(volume).connect(soften);
    tone.start(now + delay);
    tone.stop(now + delay + length + 0.02);
  }
}

/**
 * Buttons answer a click with a small movement: they press in (the stylesheet), and their icon
 * does what the button says (data-click names it: pop, spin, tumble, bounce, swing-left,
 * swing-right). Also: Escape hides tooltips until the pointer moves again. The shell installs
 * this once for the whole page.
 */
export function clickDelights() {
  const root = document.documentElement;
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') root.classList.add('eu-tips-hidden');
  });
  document.addEventListener('pointermove', () => root.classList.remove('eu-tips-hidden'), { passive: true });

  document.addEventListener('click', (event) => {
    if (calm()) return;
    const button = /** @type {Element | null} */ (event.target)?.closest?.('.eu-btn, .eu-pill, .eu-join');
    if (!(button instanceof HTMLElement) || button.matches(':disabled')) return;
    button.classList.remove('eu-clicked');
    void button.offsetWidth;
    button.classList.add('eu-clicked');
    setTimeout(() => button.classList.remove('eu-clicked'), 500);
  });
}

/** Space kept between a tooltip and the edge of the screen, in CSS pixels: the page's gutter. */
export const TIP_MARGIN = 16;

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
export function fitTip(left, right, screen, prefer = 'end', margin = TIP_MARGIN) {
  const widest = Math.min(320, 0.8 * screen);
  const room = { end: Math.max(0, right - margin), start: Math.max(0, screen - margin - left) };
  const other = prefer === 'end' ? 'start' : 'end';
  const align = room[prefer] >= widest || room[prefer] >= room[other] ? prefer : other;
  return { align, room: Math.floor(room[align]) };
}

/**
 * Tooltips stay on the screen: as one shows (pointer, touch or keyboard) it takes the side with
 * room and is no wider than that room (--eu-tip-room). On a phone a pill at the left of its row
 * pushed its tooltip off the left of the screen (Stijn, 5 December 2026). The side a page chose
 * with data-tip-align stays its first choice. The shell installs this once for the whole page.
 */
export function fittingTips() {
  /** @param {Event} event */
  const place = (event) => {
    const button = /** @type {Element | null} */ (event.target)?.closest?.('[data-tip]');
    if (!(button instanceof HTMLElement)) return;
    const data = button.dataset;
    if (!data.euTipPrefer) data.euTipPrefer = data.tipAlign === 'start' ? 'start' : 'end';
    const screen = document.documentElement.clientWidth;
    const box = button.getBoundingClientRect();
    const fit = fitTip(box.left, box.right, screen, data.euTipPrefer === 'start' ? 'start' : 'end');
    if (fit.align === 'start') data.tipAlign = 'start';
    else delete data.tipAlign;
    button.style.setProperty('--eu-tip-room', `${fit.room}px`);
  };
  document.addEventListener('pointerover', place, { passive: true });
  document.addEventListener('focusin', place);
}

/** Up, up, down, down, left, right, left, right, B, A. */
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

/**
 * Calls back when the Konami code is typed. Keys typed into a field don't count.
 * @param {() => void} then
 * @returns {() => void} stops listening
 */
export function konami(then) {
  let at = 0;
  /** @param {KeyboardEvent} event */
  const listen = (event) => {
    if (event.target instanceof HTMLElement && event.target.matches('input, textarea, select, [contenteditable]')) return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    at = key === KONAMI[at] ? at + 1 : key === KONAMI[0] ? 1 : 0;
    if (at === KONAMI.length) {
      at = 0;
      then();
    }
  };
  document.addEventListener('keydown', listen);
  return () => document.removeEventListener('keydown', listen);
}

// An emu, seen from the side. Drawn for this: not a logo, not anyone's mark.
const EMU =
  '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="currentColor"><ellipse cx="26" cy="34" rx="17" ry="11"/><path d="M36 30C42 26 44 18 45 9l4 0C49 20 47 30 41 36z"/><ellipse cx="48" cy="8" rx="5" ry="4"/><path d="M52 6.5l8 2-8 2z"/><path d="M11 30l-9 7 10 1z"/></g><g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M23 44l-3 10-1 7m1-7 6 4"/><path d="M31 44l4 9-2 8m2-8 6 3"/></g></svg>';

/**
 * Sends an emu across the foot of an element (the footer). Eurth has history with emus.
 * Skipped for reduced motion, where a toast says what was missed.
 * @param {Element} across
 */
export function emu(across) {
  if (calm()) {
    toast('An emu would have run past, but you asked for calm.');
    return;
  }
  if (across.querySelector('.eu-emu')) return;
  const bird = document.createElement('span');
  bird.className = 'eu-emu';
  bird.innerHTML = EMU;
  across.append(bird);
  across.scrollIntoView({ block: 'end', behavior: 'smooth' });
  bird.addEventListener('animationend', (event) => {
    if (event.animationName === 'eu-emu-run') bird.remove();
  });
  setTimeout(() => bird.remove(), 5000);
}

/**
 * Beats the hearts inside an element a few times each time it comes into view.
 * @param {Element} element
 */
export function beatHearts(element) {
  if (typeof IntersectionObserver === 'undefined') return;
  new IntersectionObserver(([entry]) => element.classList.toggle('eu-beating', !!entry?.isIntersecting && !calm()), { threshold: 0.3 }).observe(element);
}

/**
 * Links to other sites open in a new tab, and say so to screen readers through one shared,
 * hidden note. A watcher catches links added later (dialogs, results), so none is missed.
 */
export function externalLinks() {
  const note = document.createElement('span');
  note.id = 'eu-new-tab';
  note.hidden = true;
  note.textContent = 'Opens in a new tab';
  document.body.append(note);

  /** @param {ParentNode} root */
  const mark = (root) => {
    for (const link of root.querySelectorAll('a[href^="http"]')) {
      if (!(link instanceof HTMLAnchorElement) || link.origin === location.origin || link.hasAttribute('aria-describedby') || link.dataset.sameTab !== undefined) continue;
      link.target = '_blank';
      link.rel = 'noopener';
      link.setAttribute('aria-describedby', 'eu-new-tab');
    }
  };
  mark(document);
  new MutationObserver(() => mark(document)).observe(document.body, { childList: true, subtree: true });
}

/**
 * line-md icons draw themselves again when their button or link is pointed at or reached with
 * the keyboard, and when they scroll into view: an icon below the fold would otherwise have
 * finished before anyone saw it. The shell installs this once for the whole page.
 */
export function lineIcons() {
  /** @param {ParentNode} root */
  const replay = (root) => {
    if (calm()) return;
    for (const svg of root.querySelectorAll('svg.eu-line-moving')) {
      if (svg instanceof SVGSVGElement) svg.setCurrentTime(0);
    }
  };
  /** @param {Event & { relatedTarget?: EventTarget | null }} event */
  const entered = (event) => {
    const host = /** @type {Element | null} */ (event.target)?.closest?.('a, button, summary, label');
    if (!host || (event.relatedTarget instanceof Node && host.contains(event.relatedTarget))) return;
    replay(host);
  };
  document.addEventListener('pointerover', entered, { passive: true });
  document.addEventListener('focusin', entered);
  if (typeof IntersectionObserver === 'undefined') return;
  // Only icons that were out of view first: the ones on screen are already drawing.
  const waiting = new WeakSet();
  const watcher = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) waiting.add(target);
      else if (waiting.has(target)) {
        waiting.delete(target);
        replay(target);
      }
    }
  });
  for (const icon of document.querySelectorAll('.eu-line')) watcher.observe(icon);
}

/** Keys that scroll the page when nothing else wants them. */
const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);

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
export function pinnedHeader() {
  const header = document.querySelector('.eu-header');
  const bar = header?.querySelector('.eu-topbar');
  if (!(header instanceof HTMLElement) || !(bar instanceof HTMLElement) || typeof ResizeObserver === 'undefined') return;
  const root = document.documentElement;
  let top = 0;
  let line = 0;
  let pinned = false;
  let shown = false;
  let was = '';
  const apply = () => {
    const covers = pinned ? line + (shown ? top : 0) : 0;
    const now = `${top.toFixed(2)} ${line.toFixed(2)} ${covers.toFixed(2)}`;
    if (now === was) return;
    was = now;
    root.style.setProperty('--eu-topbar-height', `${top.toFixed(2)}px`);
    root.style.setProperty('--eu-name-height', `${line.toFixed(2)}px`);
    root.style.setProperty('--eu-sticky-top', `${covers.toFixed(2)}px`);
    header.classList.toggle('eu-header--bar', pinned && shown);
  };
  const measure = () => {
    pinned = getComputedStyle(header).position === 'sticky';
    top = bar.getBoundingClientRect().height;
    line = header.getBoundingClientRect().height - top;
    if (!pinned || top + line > innerHeight / 2) shown = false;
    apply();
  };
  const watcher = new ResizeObserver(measure);
  watcher.observe(header);
  watcher.observe(bar);
  // A screen that turns short stops pinning without the header changing size.
  addEventListener('resize', measure);
  measure();

  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let gliding;
  /** @param {boolean} next */
  const show = (next) => {
    if (next === shown || (next && (!pinned || top + line > innerHeight / 2))) return;
    shown = next;
    // The stylesheet glides --eu-sticky-top only while the bar comes or goes.
    root.classList.add('eu-gliding');
    clearTimeout(gliding);
    gliding = setTimeout(() => root.classList.remove('eu-gliding'), 300);
    apply();
  };
  // In use: the Tools menu is open, or the keyboard's focus is on one of the bar's pills.
  const inUse = () => !!bar.querySelector('details[open], :focus-visible');

  // Whose scrolling is it? The reader's, for a moment after a wheel, a touch or a scroll key,
  // and for as long as the scrolling they started keeps going (a flick on a phone glides on).
  let readerUntil = 0;
  let dragging = false;
  /** @param {number} ms */
  const reader = (ms) => {
    readerUntil = Math.max(readerUntil, performance.now() + ms);
  };
  addEventListener('wheel', () => reader(400), { passive: true });
  addEventListener('touchmove', () => reader(1200), { passive: true });
  addEventListener('keydown', (event) => {
    if (!SCROLL_KEYS.has(event.key) || event.ctrlKey || event.metaKey || event.altKey) return;
    // A key pressed on a button, a field or a slider is that control's, not the page's.
    if (event.target instanceof Element && event.target.closest('a, button, summary, input, textarea, select, [contenteditable], [tabindex], [role]')) return;
    reader(400);
  });
  // The scrollbar: pressed to the right of the page itself.
  addEventListener('mousedown', (event) => (dragging = event.clientX >= root.clientWidth), { passive: true });
  addEventListener('mouseup', () => (dragging = false), { passive: true });

  let last = Math.max(0, scrollY);
  let up = 0;
  let down = 0;
  let waiting = false;
  const follow = () => {
    waiting = false;
    // Held inside the page's own range, so a phone's bounce at either end counts for nothing.
    const y = Math.min(Math.max(0, scrollY), Math.max(0, root.scrollHeight - innerHeight));
    const moved = y - last;
    last = y;
    if (!moved) return;
    const now = performance.now();
    const byReader = dragging || now < readerUntil;
    if (byReader) reader(160);
    if (moved > 0) {
      up = 0;
      down += moved;
      if (down > 8 && !inUse()) show(false);
    } else {
      down = 0;
      up = byReader ? up - moved : 0;
      if (up > 24) show(true);
    }
  };
  addEventListener(
    'scroll',
    () => {
      if (waiting) return;
      waiting = true;
      requestAnimationFrame(follow);
    },
    { passive: true },
  );
  bar.addEventListener('focusin', () => {
    if (bar.querySelector(':focus-visible')) show(true);
  });
}

/**
 * Opens the suite's About window (components/AboutDialog.svelte), if the page has one and it
 * isn't open already. For a tool that wants to point at it from a place of its own.
 * @returns {boolean} whether it opened
 */
export function openAbout() {
  const about = document.getElementById('eu-about');
  if (!(about instanceof HTMLDialogElement) || about.open) return false;
  about.showModal();
  return true;
}

/**
 * About: anything marked data-eu-about opens the suite's About window (the pill in the blue
 * bar, the "?" button on the name's line), and so does the ? key, unless the visitor is typing,
 * another window is open, or single-key shortcuts are switched off (WCAG 2.1.4). A click beside
 * the window closes it, like its Close button and Escape. A page without the window (a tool
 * with an About of its own) gets none of this. The shell installs it once for the whole page.
 */
export function aboutWindow() {
  const about = document.getElementById('eu-about');
  if (!(about instanceof HTMLDialogElement)) return;
  // The command key as this device writes it.
  if (/Mac|iPhone|iPad/.test(navigator.platform)) {
    for (const key of about.querySelectorAll('kbd[data-eu-mod]')) key.textContent = '⌘';
  }
  /** @type {EventTarget | null} */
  let pressed = null;
  document.addEventListener('pointerdown', (event) => (pressed = event.target), { passive: true });
  document.addEventListener('click', (event) => {
    const at = event.target instanceof Element ? event.target : null;
    if (at?.closest('[data-eu-about]')) {
      event.preventDefault();
      openAbout();
    } else if (at?.closest('[data-eu-about-close]') || (at === about && pressed === about)) {
      about.close();
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== '?' || event.ctrlKey || event.metaKey || event.altKey || !shortcutsOn()) return;
    if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]')) return;
    if (document.querySelector('dialog[open]')) return;
    event.preventDefault();
    openAbout();
  });
}

/**
 * The scroll line (.eu-progress, placed by components/Header.astro): how far down the page the
 * reader is, from 0 to 1, kept in --eu-progress for the stylesheet to draw. The shell installs
 * this once for the whole page.
 */
export function scrollLine() {
  const line = document.querySelector('.eu-progress');
  if (!(line instanceof HTMLElement)) return;
  let waiting = false;
  const draw = () => {
    waiting = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    line.style.setProperty('--eu-progress', max > 0 ? Math.min(1, Math.max(0, scrollY / max)).toFixed(4) : '0');
  };
  // At most once a frame, however fast the scrolling.
  const update = () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(draw);
  };
  draw();
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
}

/** A click outside an open menu, or Escape, closes it (the Tools menu is a <details>). */
export function closingMenus() {
  /** @param {(menu: HTMLDetailsElement) => boolean} which */
  const close = (which) => {
    for (const menu of document.querySelectorAll('details.eu-menu[open]')) {
      if (menu instanceof HTMLDetailsElement && which(menu)) menu.open = false;
    }
  };
  document.addEventListener('click', (event) => close((menu) => !(event.target instanceof Node && menu.contains(event.target))));
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    close((menu) => {
      if (menu.contains(document.activeElement)) menu.querySelector('summary')?.focus();
      return true;
    });
  });
}
