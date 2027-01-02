import { describe, expect, it } from 'vitest';
import { Random } from './Random';

describe('NEXUS seeded random stream', () => {
  it('produces the same stream for the same numeric seed', () => {
    const first = new Random(42);
    const second = new Random(42);
    expect(Array.from({ length: 8 }, () => first.next()))
      .toEqual(Array.from({ length: 8 }, () => second.next()));
  });

  it('creates repeatable streams from text seeds', () => {
    const first = Random.fromString('nexus-city-generation');
    const second = Random.fromString('nexus-city-generation');
    expect(first.next()).toBe(second.next());
  });

  it('returns values in the expected ranges', () => {
    const random = Random.fromString('nexus-range-test');
    for (let index = 0; index < 200; index++) {
      expect(random.next()).toBeGreaterThanOrEqual(0);
      expect(random.next()).toBeLessThan(1);
    }
    expect(random.int(3, 3)).toBe(3);
    expect(random.range(5, 5)).toBe(5);
  });

  it('rejects invalid bounds and empty selections', () => {
    const random = new Random(7);
    expect(() => random.range(4, 2)).toThrow(RangeError);
    expect(() => random.int(1.5, 4)).toThrow(RangeError);
    expect(() => random.pick([])).toThrow(RangeError);
    expect(() => random.chance(1.5)).toThrow(RangeError);
  });

  it('creates independent repeatable child streams', () => {
    const parent = new Random(123);
    const first = parent.fork('buildings');
    const second = parent.fork('buildings');
    expect(first.next()).toBe(second.next());
  });
});
