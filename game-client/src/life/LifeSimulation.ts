export interface Career {
  id: string;
  title: string;
  category: string;
  description: string;
  shiftReward: number;
  experienceReward: number;
  location: string;
}

export interface ResidentCosmetic {
  id: string;
  name: string;
  description: string;
  unlockShifts: number;
  jacketColor: number;
  trouserColor: number;
  shoeColor: number;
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
  ownedVehicleIds: string[];
  ownedCosmeticIds: string[];
  equippedCosmeticId: string;
  communityCircleId: string | null;
}

export const CAREERS: readonly Career[] = [
  { id: 'courier', title: 'City Courier', category: 'Logistics', description: 'Deliver parcels between local businesses and homes.', shiftReward: 180, experienceReward: 35, location: 'Career Centre' },
  { id: 'cafe', title: 'Cafe Assistant', category: 'Hospitality', description: 'Help serve residents at a neighbourhood cafe.', shiftReward: 160, experienceReward: 30, location: 'Market Square' },
  { id: 'parks', title: 'Park Attendant', category: 'Community', description: 'Help keep public spaces welcoming and organised.', shiftReward: 145, experienceReward: 28, location: 'Community Park' },
  { id: 'transit', title: 'Transit Assistant', category: 'Transport', description: 'Help commuters find routes and travel information.', shiftReward: 170, experienceReward: 32, location: 'Transit Hub' },
  { id: 'retail', title: 'Shop Associate', category: 'Retail', description: 'Assist customers and organise local shop stock.', shiftReward: 155, experienceReward: 29, location: 'Market Square' },
  { id: 'maintenance', title: 'City Groundskeeper', category: 'Public Service', description: 'Support routine upkeep of city facilities.', shiftReward: 165, experienceReward: 31, location: 'City Hall' },
  { id: 'bus-operator', title: 'Bus Operator', category: 'Transport', description: 'Help residents travel between neighbourhood stops.', shiftReward: 190, experienceReward: 36, location: 'Transit Hub' },
  { id: 'taxi-driver', title: 'Taxi Driver', category: 'Transport', description: 'Provide friendly passenger trips around the city.', shiftReward: 185, experienceReward: 35, location: 'Transit Hub' },
  { id: 'mechanic', title: 'Vehicle Service Assistant', category: 'Services', description: 'Help with routine inspections and vehicle care.', shiftReward: 180, experienceReward: 34, location: 'Vehicle Care Centre' },
  { id: 'clinic', title: 'Clinic Receptionist', category: 'Public Service', description: 'Welcome visitors and organise clinic appointments.', shiftReward: 175, experienceReward: 33, location: 'Community Clinic' },
  { id: 'fire-safety', title: 'Fire Safety Educator', category: 'Public Service', description: 'Share prevention information at community events.', shiftReward: 175, experienceReward: 33, location: 'Civic Centre' },
  { id: 'city-clerk', title: 'City Services Clerk', category: 'Civic', description: 'Help residents find permits and public information.', shiftReward: 170, experienceReward: 32, location: 'City Hall' },
  { id: 'tutor', title: 'Campus Tutor', category: 'Education', description: 'Support learning sessions and campus activities.', shiftReward: 165, experienceReward: 31, location: 'NEXUS Campus' },
  { id: 'reporter', title: 'Community Reporter', category: 'Media', description: 'Cover local events and publish community notices.', shiftReward: 170, experienceReward: 32, location: 'News Office' },
  { id: 'hotel', title: 'Hotel Receptionist', category: 'Hospitality', description: 'Welcome guests and help manage room bookings.', shiftReward: 165, experienceReward: 31, location: 'Harbour Hotel' },
  { id: 'restaurant', title: 'Restaurant Server', category: 'Hospitality', description: 'Help serve meals at a neighbourhood restaurant.', shiftReward: 160, experienceReward: 30, location: 'Market Square' },
  { id: 'market', title: 'Market Vendor', category: 'Retail', description: 'Help local makers sell goods at the city market.', shiftReward: 155, experienceReward: 29, location: 'Market Square' },
  { id: 'events', title: 'Events Coordinator', category: 'Community', description: 'Prepare public spaces for community activities.', shiftReward: 170, experienceReward: 32, location: 'Community Centre' },
  { id: 'library', title: 'Library Assistant', category: 'Education', description: 'Help visitors find books and learning resources.', shiftReward: 155, experienceReward: 29, location: 'NEXUS Library' },
  { id: 'sorter', title: 'Parcel Sorter', category: 'Logistics', description: 'Organise parcels for safe and timely delivery.', shiftReward: 165, experienceReward: 31, location: 'Parcel Depot' },
];

export const HOMES = [
  { id: 'studio', name: 'Central Studio', district: 'Downtown', weeklyRent: 300, description: 'A compact starter home near the city centre.' },
  { id: 'garden-flat', name: 'Garden Flat', district: 'Parkside', weeklyRent: 460, description: 'A quiet home beside the community park.' },
  { id: 'harbour-home', name: 'Harbour View', district: 'Waterfront', weeklyRent: 620, description: 'A bright apartment near the transit hub.' },
  { id: 'campus-room', name: 'Campus Residence', district: 'University Quarter', weeklyRent: 280, description: 'A practical room close to the university.' },
  { id: 'market-loft', name: 'Market Loft', district: 'Market Quarter', weeklyRent: 540, description: 'An open-plan loft above the local market.' },
  { id: 'park-townhouse', name: 'Parkside Townhouse', district: 'Parkside', weeklyRent: 780, description: 'A multi-room home beside the greenway.' },
  { id: 'civic-apartment', name: 'Civic Heights', district: 'Civic Centre', weeklyRent: 690, description: 'A modern apartment near public services.' },
  { id: 'garden-house', name: 'Garden House', district: 'Garden District', weeklyRent: 920, description: 'A larger home with a private garden.' },
] as const;

export const BUSINESSES = [
  { id: 'corner-cafe', name: 'Corner Cup Cafe', category: 'Hospitality', description: 'A neighbourhood cafe with community tables.' },
  { id: 'city-market', name: 'NEXUS Market', category: 'Retail', description: 'Everyday goods and local market stalls.' },
  { id: 'cycle-care', name: 'Cycle & Vehicle Care', category: 'Services', description: 'Routine vehicle checks and maintenance.' },
  { id: 'parcel-point', name: 'Parcel Point', category: 'Logistics', description: 'A local collection and delivery centre.' },
  { id: 'harbour-hotel', name: 'Harbour House Hotel', category: 'Hospitality', description: 'Guest accommodation and reception services.' },
  { id: 'nexus-clinic', name: 'NEXUS Community Clinic', category: 'Public Service', description: 'Appointments and wellbeing information.' },
  { id: 'city-library', name: 'NEXUS Public Library', category: 'Education', description: 'Books, study areas and learning sessions.' },
  { id: 'market-bakery', name: 'Morning Crust Bakery', category: 'Hospitality', description: 'Fresh bread and neighbourhood treats.' },
  { id: 'greenway-garden', name: 'Greenway Garden Centre', category: 'Retail', description: 'Plants, garden supplies and workshops.' },
  { id: 'city-motors', name: 'City Motors Service', category: 'Services', description: 'Routine checks and vehicle maintenance.' },
] as const;

export const VEHICLES = [
  { id: 'compact', name: 'Nexus Compact', category: 'City car', price: 950, description: 'A small, practical car for everyday city trips.' },
  { id: 'sedan', name: 'Nexus Executive', category: 'Sedan', price: 4500, description: 'A comfortable four-door car for longer journeys.' },
  { id: 'taxi', name: 'Nexus Cab', category: 'Service vehicle', price: 3500, description: 'A passenger-ready vehicle for mobility work.' },
  { id: 'minibus', name: 'Nexus Shuttle', category: 'Passenger transport', price: 12500, description: 'A multi-seat shuttle for community routes.' },
  { id: 'van', name: 'Nexus Courier', category: 'Delivery van', price: 9000, description: 'A practical vehicle for parcel and supply work.' },
  { id: 'utility', name: 'Nexus Utility', category: 'Service vehicle', price: 8000, description: 'A versatile vehicle for city maintenance teams.' },
] as const;

export const RESIDENT_COSMETICS: readonly ResidentCosmetic[] = [
  { id: 'nexus-classic', name: 'NEXUS Classic', description: 'The original blue resident jacket and charcoal trousers.', unlockShifts: 0, jacketColor: 0x284d75, trouserColor: 0x26313d, shoeColor: 0x17202b },
  { id: 'sunset-runner', name: 'Sunset Runner', description: 'Warm amber jacket with dark slate trousers.', unlockShifts: 2, jacketColor: 0xd77b3e, trouserColor: 0x343746, shoeColor: 0x1a1d27 },
  { id: 'coastal-blue', name: 'Coastal Blue', description: 'Cool ocean-blue jacket with deep navy trousers.', unlockShifts: 4, jacketColor: 0x2497b6, trouserColor: 0x202f4a, shoeColor: 0x131d2b },
  { id: 'emerald-district', name: 'Emerald District', description: 'A green city jacket with understated charcoal details.', unlockShifts: 6, jacketColor: 0x328b68, trouserColor: 0x273b36, shoeColor: 0x182720 },
  { id: 'violet-night', name: 'Violet Night', description: 'A violet jacket and midnight trousers for evening events.', unlockShifts: 8, jacketColor: 0x8655bf, trouserColor: 0x2c2944, shoeColor: 0x171526 },
] as const;

export const COMMUNITY_CIRCLES = [
  { id: 'residents', name: 'Residents Circle', description: 'Neighbourhood meetups and resident announcements.' },
  { id: 'campus', name: 'Campus Club', description: 'Study groups, campus activities and student events.' },
  { id: 'market', name: 'Market Makers', description: 'Local vendors, shops and small-business meetups.' },
  { id: 'greenway', name: 'Greenway Volunteers', description: 'Park activities and community gardening.' },
  { id: 'mobility', name: 'City Mobility Group', description: 'Public transport and accessible travel ideas.' },
  { id: 'arts', name: 'Arts and Culture Club', description: 'Exhibitions, music workshops and creative events.' },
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
  { title: 'Neighbourhood Clean-up', time: 'Friday · 09:30', place: 'Greenway Park' },
  { title: 'Local Business Fair', time: 'Sunday · 12:00', place: 'Market Square' },
  { title: 'City Cycling Day', time: 'Saturday · 08:00', place: 'Transit Hub' },
  { title: 'Community Arts Evening', time: 'Thursday · 18:00', place: 'Civic Centre' },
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
    ownedVehicleIds: [],
    ownedCosmeticIds: ['nexus-classic'],
    equippedCosmeticId: 'nexus-classic',
    communityCircleId: null,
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
  const updated: PlayerProfile = {
    ...profile,
    careerId,
    level,
    experience,
    dollars,
    reputation: profile.reputation + 2,
    completedShifts: profile.completedShifts + 1,
  };
  return unlockProgressCosmetics(updated);
}

export function unlockProgressCosmetics(profile: PlayerProfile): PlayerProfile {
  const owned = new Set(profile.ownedCosmeticIds ?? ['nexus-classic']);
  for (const cosmetic of RESIDENT_COSMETICS) {
    if (profile.completedShifts >= cosmetic.unlockShifts) owned.add(cosmetic.id);
  }
  return { ...profile, ownedCosmeticIds: [...owned] };
}

export function equipResidentCosmetic(profile: PlayerProfile, cosmeticId: string): PlayerProfile {
  const cosmetic = RESIDENT_COSMETICS.find((item) => item.id === cosmeticId);
  if (!cosmetic) throw new Error('Unknown resident style');
  if (!(profile.ownedCosmeticIds ?? []).includes(cosmeticId)) {
    throw new Error('Complete more career shifts to unlock this style');
  }
  return { ...profile, equippedCosmeticId: cosmeticId };
}

export function loadProfile(): PlayerProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createProfile();
    const value = JSON.parse(raw) as Partial<PlayerProfile>;
    if (typeof value.displayName !== 'string' || !Number.isInteger(value.level) ||
        !Number.isFinite(value.dollars) || !Number.isFinite(value.experience)) return createProfile();
    const profile = { ...createProfile(), ...value };
    profile.ownedCosmeticIds = Array.isArray(value.ownedCosmeticIds)
      ? value.ownedCosmeticIds.filter((id): id is string => typeof id === 'string')
      : ['nexus-classic'];
    profile.equippedCosmeticId = typeof value.equippedCosmeticId === 'string'
      ? value.equippedCosmeticId
      : 'nexus-classic';
    return unlockProgressCosmetics(profile);
  } catch {
    return createProfile();
  }
}

export function saveProfile(profile: PlayerProfile): void {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(profile)); } catch { /* Private browsing may block local storage. */ }
}

export function purchaseVehicle(profile: PlayerProfile, vehicleId: string): PlayerProfile {
  const vehicle = VEHICLES.find((item) => item.id === vehicleId);
  if (!vehicle) throw new Error('Unknown vehicle');
  if (profile.ownedVehicleIds.includes(vehicleId)) return profile;
  if (profile.dollars < vehicle.price) throw new Error('Not enough demo dollars');
  return {
    ...profile,
    dollars: profile.dollars - vehicle.price,
    ownedVehicleIds: [...profile.ownedVehicleIds, vehicleId],
  };
}

export function joinCommunityCircle(profile: PlayerProfile, circleId: string): PlayerProfile {
  if (!COMMUNITY_CIRCLES.some((item) => item.id === circleId)) throw new Error('Unknown community circle');
  return { ...profile, communityCircleId: circleId };
}
