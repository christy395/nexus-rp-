import { describe, expect, it } from 'vitest';
import {
  applyShift,
  createProfile,
  experienceForNextLevel,
} from './LifeSimulation';

describe('NEXUS local career progression', () => {
  it('starts a new profile with the demo defaults', () => {
    const profile = createProfile();
    expect(profile.level).toBe(1);
    expect(profile.experience).toBe(0);
    expect(profile.dollars).toBe(1200);
    expect(profile.careerId).toBeNull();
  });

  it('applies a selected shift reward and records completion', () => {
    const updated = applyShift(createProfile(), 'courier');
    expect(updated.careerId).toBe('courier');
    expect(updated.dollars).toBe(1380);
    expect(updated.experience).toBe(35);
    expect(updated.completedShifts).toBe(1);
  });

  it('carries excess experience into the next level', () => {
    const profile = { ...createProfile(), experience: 80 };
    const updated = applyShift(profile, 'retail');
    expect(updated.level).toBe(2);
    expect(updated.experience).toBe(9);
    expect(updated.dollars).toBe(1405);
    expect(experienceForNextLevel(updated.level)).toBe(160);
  });

  it('rejects an unknown career identifier', () => {
    expect(() => applyShift(createProfile(), 'not-a-career')).toThrow('Unknown career');
  });
});
