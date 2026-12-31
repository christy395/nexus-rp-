export interface Career {
  id: string;
  title: string;
  category: string;
  description: string;
  shiftReward: number;
  experienceReward: number;
  location: string;
}

export interface PlayerProfile {
  displayName: string;
  level: number;
  experience: number;
  dollars: number;
  careerId: string | null;
  homeId: string | null;
  businessId: string | null;
  completedShifts: number;
  reputation: number;
}

export const CAREERS: readonly Career[] = [
  { id: 'courier', title: 'City Courier', category: 'Logistics', description: 'Deliver parcels between local businesses and homes.', shiftReward: 180, experienceReward: 35, location: 'Career Centre' },
  { id: 'cafe', title: 'Cafe Assistant', category: 'Hospitality', description: 'Help serve residents at a neighbourhood cafe.', shiftReward: 160, experienceReward: 30, location: 'Market Square' },
  { id: 'parks', title: 'Park Attendant', category: 'Community', description: 'Help keep public spaces welcoming and organised.', shiftReward: 145, experienceReward: 28, location: 'Community Park' },
  { id: 'transit', title: 'Transit Assistant', category: 'Transport', description: 'Help commuters find routes and travel information.', shiftReward: 170, experienceReward: 32, location: 'Transit Hub' },
  { id: 'retail', title: 'Shop Associate', category: 'Retail', description: 'Assist customers and organise local shop stock.', shiftReward: 155, experienceReward: 29, location: 'Market Square' },
  { id: 'maintenance', title: 'City Groundskeeper', category: 'Public Service', description: 'Support routine upkeep of city facilities.', shiftReward: 165, experienceReward: 31, location: 'City Hall' },
];

export const HOMES = [
  { id: 'studio', name: 'Central Studio', district: 'Downtown', weeklyRent: 300, description: 'A compact starter home near the city centre.' },
  { id: 'garden-flat', name: 'Garden Flat', district: 'Parkside', weeklyRent: 460, description: 'A quiet home beside the community park.' },
  { id: 'harbour-home', name: 'Harbour View', district: 'Waterfront', weeklyRent: 620, description: 'A bright apartment near the transit hub.' },
] as const;

export const BUSINESSES = [
  { id: 'corner-cafe', name: 'Corner Cup Cafe', category: 'Hospitality', description: 'A neighbourhood cafe with community tables.' },
  { id: 'city-market', name: 'NEXUS Market', category: 'Retail', description: 'Everyday goods and local market stalls.' },
  { id: 'cycle-care', name: 'Cycle & Vehicle Care', category: 'Services', description: 'Routine vehicle checks and maintenance.' },
  { id: 'parcel-point', name: 'Parcel Point', category: 'Logistics', description: 'A local collection and delivery centre.' },
] as const;

export const ORGANISATIONS = [
  'City Administration', 'Community Council', 'Medical and Wellbeing Service',
  'Fire and Rescue Service', 'Community Safety Office', 'Parks and Recreation',
  'Public Transport', 'Taxi and Mobility Service', 'Vehicle Maintenance',
  'Delivery and Logistics', 'NEXUS University', 'NEXUS News Network',
  'Retail and Markets', 'Restaurants and Hospitality', 'Housing and Property Office',
  'Player Businesses', 'Independent Civilian',
] as const;

export const CITY_EVENTS = [
  { title: 'Community Market', time: 'Saturday · 11:00', place: 'Market Square' },
  { title: 'Park Activities', time: 'Sunday · 15:00', place: 'Community Park' },
  { title: 'Campus Open Day', time: 'Wednesday · 10:00', place: 'NEXUS Campus' },
];

const STORAGE_KEY = 'nexus-rp-life-demo-v1';

export function createProfile(): PlayerProfile {
  return {
    displayName: 'City Resident',
    level: 1,
    experience: 0,
    dollars: 1200,
    careerId: null,
    homeId: null,
    businessId: null,
    completedShifts: 0,
    reputation: 0,
  };
}

export function experienceForNextLevel(level: number): number {
  return 100 + Math.max(0, level - 1) * 60;
}

export function applyShift(profile: PlayerProfile, careerId: string): PlayerProfile {
  const career = CAREERS.find((item) => item.id === careerId);
  if (!career) throw new Error('Unknown career');
  let experience = profile.experience + career.experienceReward;
  let level = profile.level;
  let dollars = profile.dollars + career.shiftReward;
  while (experience >= experienceForNextLevel(level)) {
    experience -= experienceForNextLevel(level);
    level++;
    dollars += 50;
  }
  return {
    ...profile,
    careerId,
    level,
    experience,
    dollars,
    reputation: profile.reputation + 2,
    completedShifts: profile.completedShifts + 1,
  };
}

export function loadProfile(): PlayerProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createProfile();
    const value = JSON.parse(raw) as Partial<PlayerProfile>;
    if (typeof value.displayName !== 'string' || !Number.isInteger(value.level) ||
        !Number.isFinite(value.dollars) || !Number.isFinite(value.experience)) return createProfile();
    return { ...createProfile(), ...value };
  } catch {
    return createProfile();
  }
}

export function saveProfile(profile: PlayerProfile): void {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(profile)); } catch { /* Private browsing may block local storage. */ }
}
