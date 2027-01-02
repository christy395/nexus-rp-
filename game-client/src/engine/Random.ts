/**
 * NEXUS deterministic random stream for repeatable city generation.
 * This is original NEXUS utility code; it is not copied from a game project.
 */
export class Random {
  private state: number;

  constructor(seed: number) {
    if (!Number.isFinite(seed)) throw new RangeError('Random seed must be finite.');
    this.state = Math.trunc(seed) >>> 0;
    if (this.state === 0) this.state = 0x6d2b79f5;
  }

  private static hashText(value: string): number {
    let hash = 0x811c9dc5;
    for (let index = 0; index < value.length; index++) {
      hash ^= value.charCodeAt(index);
      hash = Math.imul(hash, 0x01000193);
    }
    return hash >>> 0;
  }

  static fromString(value: string): Random {
    return new Random(Random.hashText(value));
  }

  next(): number {
    let value = this.state;
    value ^= value << 13;
    value ^= value >>> 17;
    value ^= value << 5;
    this.state = value >>> 0;
    return this.state / 0x1_0000_0000;
  }

  range(min: number, max: number): number {
    if (!Number.isFinite(min) || !Number.isFinite(max) || max < min) {
      throw new RangeError('Random range requires finite bounds with max >= min.');
    }
    return min + (max - min) * this.next();
  }

  int(min: number, max: number): number {
    if (!Number.isInteger(min) || !Number.isInteger(max) || max < min) {
      throw new RangeError('Random integer range requires integer bounds with max >= min.');
    }
    return min + Math.floor(this.next() * (max - min + 1));
  }

  pick<T>(items: readonly T[]): T {
    if (items.length === 0) throw new RangeError('Cannot choose from an empty collection.');
    return items[Math.floor(this.next() * items.length)]!;
  }

  chance(probability: number): boolean {
    if (!Number.isFinite(probability) || probability < 0 || probability > 1) {
      throw new RangeError('Probability must be between 0 and 1.');
    }
    return this.next() < probability;
  }

  fork(label: string): Random {
    const labelHash = Random.hashText(label);
    return new Random((this.state ^ labelHash) >>> 0);
  }
}
