import { describe, expect, it } from 'vitest';
import {
  applyShift,
  createProfile,
  equipResidentCosmetic,
  experienceForNextLevel,
  joinCommunityCircle,
  purchaseVehicle,
  RESIDENT_COSMETICS,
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



describe('NEXUS free resident style shop', () => {
  it('starts with the NEXUS Classic style owned and equipped', () => {
    const profile = createProfile();
    expect(profile.ownedCosmeticIds).toEqual(['nexus-classic']);
    expect(profile.equippedCosmeticId).toBe('nexus-classic');
  });

  it('unlocks styles automatically from completed career shifts without spending dollars', () => {
    const profile = { ...createProfile(), dollars: 1200 };
    const firstShift = applyShift(profile, 'courier');
    expect(firstShift.ownedCosmeticIds).toContain('nexus-classic');
    expect(firstShift.ownedCosmeticIds).not.toContain('sunset-runner');
    const secondShift = applyShift(firstShift, 'courier');
    expect(secondShift.ownedCosmeticIds).toContain('sunset-runner');
    expect(secondShift.dollars).toBe(1200 + 180 + 180);
  });

  it('allows equipping an unlocked style and rejects a locked style', () => {
    const profile = { ...createProfile(), completedShifts: 2 };
    const unlocked = applyShift(profile, 'courier');
    const equipped = equipResidentCosmetic(unlocked, 'sunset-runner');
    expect(equipped.equippedCosmeticId).toBe('sunset-runner');
    expect(() => equipResidentCosmetic(createProfile(), 'violet-night'))
      .toThrow('Complete more career shifts to unlock this style');
  });

  it('rejects unknown cosmetic IDs', () => {
    expect(() => equipResidentCosmetic(createProfile(), 'not-a-style'))
      .toThrow('Unknown resident style');
    expect(RESIDENT_COSMETICS.length).toBeGreaterThanOrEqual(5);
  });
});

describe('NEXUS local vehicle and community previews', () => {
  it('purchases a catalogue vehicle in the local demo profile', () => {
    const updated = purchaseVehicle({ ...createProfile(), dollars: 10000 }, 'compact');
    expect(updated.ownedVehicleIds).toContain('compact');
    expect(updated.dollars).toBe(10000 - 950);
  });

  it('does not charge twice for an already-owned demo vehicle', () => {
    const first = { ...createProfile(), dollars: 10000 };
    const once = purchaseVehicle(first, 'compact');
    const twice = purchaseVehicle(once, 'compact');
    expect(twice).toBe(once);
    expect(twice.dollars).toBe(10000 - 950);
  });

  it('rejects an unaffordable demo vehicle purchase', () => {
    expect(() => purchaseVehicle(createProfile(), 'sedan')).toThrow('Not enough demo dollars');
  });

  it('joins a valid community circle in the local demo profile', () => {
    const updated = joinCommunityCircle(createProfile(), 'campus');
    expect(updated.communityCircleId).toBe('campus');
  });

  it('rejects an unknown community circle', () => {
    expect(() => joinCommunityCircle(createProfile(), 'unknown')).toThrow('Unknown community circle');
  });
});
