import { describe, expect, it } from 'vitest';
import { createSeededRandom } from '../src/game/Random.js';

describe('seeded gameplay random', () => {
  it('repeats a sequence from the same seed and separates different seeds', () => {
    const sequence = (seed) => Array.from({ length: 10 }, createSeededRandom(seed));
    const expected = sequence(0);
    expect(sequence(0)).toEqual(expected);
    expect(sequence(1)).not.toEqual(expected);
    expect(expected.every(value => value >= 0 && value < 1)).toBe(true);
    expect(new Set(expected).size).toBe(expected.length);
  });
});
