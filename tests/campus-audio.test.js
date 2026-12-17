// audio.js's pure parts: when footsteps fall, what they sound like, and the sound setting (campus/src/audio.js).
import { describe, it, expect } from 'vitest';
import { footfalls, surfaceKind, soundWanted } from '../campus/src/audio.js';

describe('UOH Stories sound', () => {
  it('puts two footfalls in each walk cycle, at 0 and 0.5', () => {
    expect(footfalls(0.4, 0.6)).toBe(1);
    expect(footfalls(0.9, 0.1)).toBe(1); // wraps round
    expect(footfalls(0.1, 0.3)).toBe(0);
    expect(footfalls(0.3, 0.3)).toBe(0);
    let n = 0, ph = 0;
    for (let i = 0; i < 100; i++) { const next = (ph + 0.037) % 1; n += footfalls(ph, next); ph = next; }
    expect(n).toBe(Math.floor((100 * 0.037) * 2)); // 3.7 cycles: 7 footfalls
  });

  it('hears water, granite, paving and soil underfoot', () => {
    expect(surfaceKind({ y: 10, ground: 10, rock: -Infinity, paved: false, wet: true })).toBe('water');
    expect(surfaceKind({ y: 12, ground: 10, rock: 12, paved: false, wet: false })).toBe('rock');
    expect(surfaceKind({ y: 10, ground: 10, rock: -Infinity, paved: true, wet: false })).toBe('paved');
    expect(surfaceKind({ y: 10, ground: 10, rock: -Infinity, paved: false, wet: false })).toBe('soil');
  });

  it('keeps sound on unless the player turned it off', () => {
    const store = v => ({ getItem: () => v });
    expect(soundWanted(store(null))).toBe(true);
    expect(soundWanted(store('on'))).toBe(true);
    expect(soundWanted(store('off'))).toBe(false);
    expect(soundWanted({ getItem: () => { throw new Error('blocked'); } })).toBe(true);
  });
});
