import { describe, expect, it } from 'vitest';
import { PerformanceCounters } from './PerformanceCounters';

describe('NEXUS performance counters', () => {
  it('initializes a useful frame-time sample on the first frame', () => {
    const counters = new PerformanceCounters();
    counters.sample(1 / 60, 12.5);
    expect(counters.frameMs).toBe(12.5);
  });

  it('updates FPS after the sampling window has elapsed', () => {
    const counters = new PerformanceCounters();
    for (let frame = 0; frame < 32; frame++) counters.sample(1 / 60, 16);
    expect(counters.fps).toBeGreaterThan(0);
    expect(counters.frameMs).toBeCloseTo(16, 1);
  });

  it('ignores invalid samples without corrupting metrics', () => {
    const counters = new PerformanceCounters();
    counters.sample(1 / 60, 10);
    counters.sample(Number.NaN, 999);
    counters.sample(0, 999);
    expect(counters.frameMs).toBe(10);
    expect(counters.fps).toBe(0);
  });
});
