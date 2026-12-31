/**
 * Adapted from LEONIDA's deterministic seeded PRNG.
 * Original copyright: Copyright (c) 2026 BridgeMind.
 * Used under the MIT License; see THIRD_PARTY_LEONIDA_LICENSE.txt.
 */
export class Random {
  private state: number;
  constructor(seed: number) { this.state = seed >>> 0; if (this.state === 0) this.state = 0x9e3779b9; }
  static fromString(text: string): Random {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    return new Random(h >>> 0);
  }
  next(): number {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  range(min: number, max: number): number { return min + (max - min) * this.next(); }
  int(min: number, max: number): number { return min + Math.floor(this.next() * (max - min + 1)); }
  pick<T>(items: readonly T[]): T { return items[Math.floor(this.next() * items.length)]!; }
  chance(probability: number): boolean { return this.next() < probability; }
  fork(label: string): Random { return Random.fromString(`${label}:${this.next()}`); }
}