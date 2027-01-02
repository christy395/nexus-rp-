import { describe, expect, it } from 'vitest';
import { Random } from './Random';

describe('NEXUS deterministic random', () => {
  it('produces repeatable sequences for the same seed', () => {
    const left = new Random(123456);
    const right = new Random(123456);
    expect(Array.from({ length: 12 }, () => left.next()))
      .toEqual(Array.from({ length: 12 }, () => right.next()));
  });

  it('creates a stable generator from a text seed', () => {
    expect(Random.fromString('nexus-city').next())
      .toBe(Random.fromString('nexus-city').next());
    expect(Random.fromString('nexus-city').next())
      .not.toBe(Random.fromString('different-city').next());
  });

  it('keeps generated values within requested ranges', () => {
    const random = new Random(77);
    for (let index = 0; index < 100; index++) {
      const unit = random.next();
      const ranged = random.range(-5, 9);
      const integer = random.int(2, 7);
      expect(unit).toBeGreaterThanOrEqual(0);
      expect(unit).toBeLessThan(1);
      expect(ranged).toBeGreaterThanOrEqual(-5);
      expect(ranged).toBeLessThan(9);
      expect(Number.isInteger(integer)).toBe(true);
      expect(integer).toBeGreaterThanOrEqual(2);
      expect(integer).toBeLessThanOrEqual(7);
    }
  });

  it('selects an item, rejects an empty list and clamps probability edges', () => {
    expect(['a', 'b'].includes(new Random(1).pick(['a', 'b']))).toBe(true);
    expect(() => new Random(1).pick([])).toThrow('Cannot choose from an empty list');
    expect(new Random(1).chance(0)).toBe(false);
    expect(new Random(1).chance(1)).toBe(true);
  });

  it('creates deterministic child generators without advancing the parent', () => {
    const parentA = new Random(456);
    const parentB = new Random(456);
    expect(parentA.fork('buildings').next()).toBe(parentB.fork('buildings').next());
    expect(parentA.next()).toBe(parentB.next());
  });
});
