import { describe, expect, it } from 'vitest';
import { fitTip, TIP_MARGIN } from '../src/fun.js';

// Stijn's phone (5 December 2026): Seal's wax colour pills on a screen 461px wide.
const PHONE = 461;

/** Where the tooltip would reach if it took all its room. */
const span = (left, right, fit) => (fit.align === 'end' ? [right - fit.room, right] : [left, left + fit.room]);

describe('a tooltip that stays on the screen', () => {
  it('keeps its side on a wide screen', () => {
    expect(fitTip(380, 440, 1280)).toEqual({ align: 'end', room: 440 - TIP_MARGIN });
    expect(fitTip(40, 120, 1280, 'start')).toEqual({ align: 'start', room: 1280 - TIP_MARGIN - 40 });
  });

  it('narrows a tooltip to the room it has, never past the left of the screen (Seal’s Beeswax)', () => {
    const fit = fitTip(167, 311, PHONE);
    expect(fit).toEqual({ align: 'end', room: 295 });
  });

  it('turns to the left edge for a pill at the start of its row', () => {
    expect(fitTip(47, 148, PHONE).align).toBe('start');
  });

  it('turns a tooltip set to start back to the right edge when it has no room there', () => {
    expect(fitTip(360, 440, PHONE, 'start').align).toBe('end');
  });

  it('fits between the gutters wherever the button sits, from either side', () => {
    for (const screen of [320, 375, 390, PHONE, 768]) {
      for (const prefer of /** @type {const} */ (['end', 'start'])) {
        for (let left = TIP_MARGIN; left <= screen - TIP_MARGIN - 44; left += 7) {
          const right = left + 44;
          const fit = fitTip(left, right, screen, prefer);
          const [from, to] = span(left, right, fit);
          expect(from).toBeGreaterThanOrEqual(TIP_MARGIN);
          expect(to).toBeLessThanOrEqual(screen - TIP_MARGIN);
          // Never squeezed: room for the widest tooltip, or at least half the screen less the gutter and the button.
          expect(fit.room).toBeGreaterThanOrEqual(Math.min(320, 0.8 * screen, screen / 2 - TIP_MARGIN - 44));
        }
      }
    }
  });
});
