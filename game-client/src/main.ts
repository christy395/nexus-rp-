declare global {
  interface Window {
    __NEXUS_AUTH_TOKEN?: string;
    __NEXUS_ONLINE_MODE?: boolean;
    __NEXUS_INITIAL_PANEL?: string;
  }
}

import * as THREE from 'three';
import { buildCity, type CityPoint } from './world/CityWorld';
import { PlayerInput } from './engine/PlayerInput';
import { PerformanceCounters } from './engine/PerformanceCounters';
import { CityConnection, type CityPlayerState, type CityConnectionStatus } from './online/CityConnection';
import {
  applyShift,
  BUSINESSES,
  COMMUNITY_CIRCLES,
  CAREERS,
  CITY_EVENTS,
  createProfile,
  experienceForNextLevel,
  HOMES,
  loadProfile,
  ORGANISATIONS,
  purchaseVehicle,
  equipResidentCosmetic,
  RESIDENT_COSMETICS,
  joinCommunityCircle,
  VEHICLES,
  saveProfile,
  type PlayerProfile,
} from './life/LifeSimulation';
import './style.css';

const canvas = document.querySelector<HTMLCanvasElement>('#game');
const loading = document.querySelector<HTMLElement>('#loading');
const panel = document.querySelector<HTMLElement>('#panel');
const panelTitle = document.querySelector<HTMLElement>('#panel-title');
const panelEyebrow = document.querySelector<HTMLElement>('#panel-eyebrow');
const panelContent = document.querySelector<HTMLElement>('#panel-content');
const interactionHint = document.querySelector<HTMLElement>('#interaction-hint');
const perfElement = document.querySelector<HTMLElement>('#perf');
const toastElement = document.querySelector<HTMLElement>('#toast');
const joystick = document.querySelector<HTMLElement>('#joystick');
const onlineStatusElement = document.querySelector<HTMLElement>('#online-status');
const loadingMessage = loading?.querySelector<HTMLElement>('span');

if (!canvas || !loading || !loadingMessage || !panel || !panelTitle || !panelEyebrow || !panelContent || !interactionHint || !perfElement || !toastElement || !joystick || !onlineStatusElement) {
  throw new Error('NEXUS RP game client is missing required page elements.');
}

performance.mark('nexus:module-start');
let startupFinished = false;
let startupFailed = false;
function showStartupFailure(message: string): void {
  if (startupFinished || startupFailed) return;
  startupFailed = true;
  loading!.classList.remove('loaded');
  loading!.style.pointerEvents = 'auto';
  loading!.querySelector('.loader-ring')?.remove();
  const heading = loading!.querySelector('strong');
  if (heading) heading.textContent = 'CITY STARTUP FAILED';
  loadingMessage!.textContent = message + ' · Check device support and retry.';
  let retry = loading!.querySelector<HTMLButtonElement>('[data-startup-retry]');
  if (!retry) {
    retry = document.createElement('button');
    retry.type = 'button';
    retry.dataset.startupRetry = 'true';
    retry.textContent = 'RETRY CITY';
    Object.assign(retry.style, {
      pointerEvents: 'auto', padding: '12px 20px', borderRadius: '10px',
      border: '1px solid #79d9e6', background: '#1b5268', color: '#ffffff',
      fontWeight: '800', letterSpacing: '0.08em',
    });
    retry.addEventListener('click', () => window.location.reload());
    loading!.append(retry);
  }
}
const startupWatchdog = window.setTimeout(
  () => showStartupFailure('NEXUS City did not become playable within 30 seconds'),
  30000,
);
window.addEventListener('error', (event) => {
  showStartupFailure(event.message || 'An unexpected startup error occurred');
});
window.addEventListener('unhandledrejection', (event) => {
  const reason = event.reason;
  showStartupFailure(reason instanceof Error ? reason.message : 'A startup task failed');
});

const profile: PlayerProfile = loadProfile();
const counters = new PerformanceCounters();
const isMobile = matchMedia('(pointer: coarse)').matches;
const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
const cpuCores = navigator.hardwareConcurrency ?? 4;
const maxQualityScale = isMobile
  ? (deviceMemory <= 4 || cpuCores <= 4 ? 0.95 : 1.15)
  : 1.5;
const FIXED_DT = 1 / 60;
let elapsed = 0;
let accumulator = 0;
let lastTime = performance.now();
let qualityScale = Math.min(window.devicePixelRatio || 1, maxQualityScale);
let lowFpsSeconds = 0;
let highFpsSeconds = 0;
let toastTimer = 0;
let nearestPoint: CityPoint | null = null;
let activePanel = '';
let lastHudUpdate = 0;
let fpsVisible = false;
let remoteOnlineCount = 0;
let onlineCharacter: { level: number; cash: number } | null = null;
let rafId = 0;

function nextFrame(): Promise<void> {
  // Startup must not depend on WebView's animation-frame scheduler being active.
  return new Promise((resolve) => window.setTimeout(resolve, 16));
}

function toast(message: string): void {
  toastElement!.textContent = message;
  toastElement!.classList.add('visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastElement!.classList.remove('visible'), 2400);
}

function updateHud(): void {
  document.querySelector('#level')!.textContent = `LEVEL ${onlineCharacter?.level ?? profile.level}`;
  document.querySelector('#cash')!.textContent = `${(onlineCharacter?.cash ?? profile.dollars).toLocaleString('en-US')}`;
}

function openPanel(kind: string): void {
  activePanel = kind;
  panel!.classList.remove('hidden');
  panelEyebrow!.textContent = 'NEXUS CITY · CITY LIFE';
  const title = kind[0]?.toUpperCase() + kind.slice(1);
  panelTitle!.textContent = title === 'More' ? 'City services' : title;
  renderPanel();
}

function closePanel(): void {
  panel!.classList.add('hidden');
  activePanel = '';
}


async function onlineApiRequest(path: string, method: 'GET' | 'POST' = 'GET', body?: Record<string, string>): Promise<Record<string, unknown>> {
  const token = window.__NEXUS_AUTH_TOKEN;
  if (!token) throw new Error('Sign in through the NEXUS launcher to use online city services.');
  const response = await fetch('https://nexus-rp-api.christygijo82.workers.dev' + path, {
    method,
    headers: { authorization: 'Bearer ' + token, accept: 'application/json', ...(body ? {'content-type':'application/json'} : {}) },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
    signal: AbortSignal.timeout(12000),
  });
  const data = await response.json() as Record<string, unknown>;
  if (!response.ok) throw new Error(String(data.error || 'The online request failed.'));
  return data;
}

function escapePanelText(value: unknown): string {
  const entities: Record<string, string> = {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
  return String(value ?? '').replace(/[&<>"']/g, (character) => entities[character] || character);
}

async function loadServerFactions(): Promise<void> {
  if (!window.__NEXUS_AUTH_TOKEN || activePanel !== 'organisations') return;
  panelContent!.innerHTML = '<p class="panel-copy">Loading live NEXUS organisations…</p>';
  try {
    const data = await onlineApiRequest('/api/factions');
    if (activePanel !== 'organisations') return;
    const factions = (data.factions as Array<{slug:string;name:string;category:string;description:string;requirements:string;min_level:number;recruiting:number;application_status?:string|null}> | undefined) || [];
    const membership = data.membership as {slug:string;name:string;rank_name:string} | null;
    const level = Number(data.level) || 1;
    panelContent!.innerHTML =
      '<div class="profile-strip"><div><small>ONLINE ORGANISATION SERVICE</small><strong>' +
      (membership ? escapePanelText(membership.name) + ' · ' + escapePanelText(membership.rank_name) : 'Choose a city organisation') +
      '</strong></div><span class="tag">SERVER SAVED</span></div>' +
      '<p class="panel-copy">Applications, level requirements and membership are checked and stored by the NEXUS server. Your character: Level ' + level + '.</p>' +
      (membership ? '<p class="muted-note">Your character already belongs to an organisation. Leave it before applying elsewhere.</p>' : '') +
      '<div class="card-list">' + factions.map((faction) => {
        const status = String(faction.application_status || '');
        const canApply = !membership && Number(faction.recruiting) === 1 && level >= Number(faction.min_level || 1) && status !== 'pending' && status !== 'approved';
        const statusText = membership && membership.slug === faction.slug ? 'MEMBER' :
          status === 'pending' ? 'APPLICATION PENDING' :
          status === 'approved' ? 'APPROVED' :
          Number(faction.recruiting) !== 1 ? 'NOT RECRUITING' :
          level < Number(faction.min_level || 1) ? 'LEVEL ' + Number(faction.min_level || 1) + ' REQUIRED' : 'OPEN';
        return '<article class="data-card"><div class="card-top"><div><small>' + escapePanelText(faction.category) + '</small><h3>' + escapePanelText(faction.name) + '</h3></div><span class="tag">' + escapePanelText(statusText) + '</span></div>' +
          '<p>' + escapePanelText(faction.description) + '</p><p class="muted-note">Requirements: ' + escapePanelText(faction.requirements) + ' · Minimum level ' + Number(faction.min_level || 1) + '</p>' +
          (canApply ? '<input class="field-input" data-faction-note maxlength="280" placeholder="Introduce your character (8–280 characters)"><div class="card-bottom"><span>Online application</span><button data-action="apply-faction" data-id="' + escapePanelText(faction.slug) + '" class="small-button">APPLY</button></div>' : '<div class="card-bottom"><span>Server-managed organisation</span><span class="tag">' + escapePanelText(statusText) + '</span></div>') +
          '</article>';
      }).join('') + '</div>' +
      '<p class="muted-note">Applications are reviewed by authorised staff. No organisation membership is granted by the client alone.</p>';
  } catch (error) {
    if (activePanel !== 'organisations') return;
    panelContent!.innerHTML = '<p class="panel-copy">' + escapePanelText(error instanceof Error ? error.message : 'Organisations are unavailable.') + '</p><button class="wide-button" data-action="retry-online-factions">RETRY ORGANISATIONS</button>';
  }
}

async function loadServerFamilies(): Promise<void> {
  if (!window.__NEXUS_AUTH_TOKEN || activePanel !== "families") return;
  panelContent!.innerHTML = "<p class=\"panel-copy\">Loading family directory…</p>";
  try {
    const data = await onlineApiRequest("/api/families");
    if (activePanel !== "families") return;
    const families = (data.families as Array<{id:string;name:string;tag:string;description:string;owner_name:string;member_count:number;my_application_status?:string|null}> | undefined) || [];
    const membership = data.membership as {id:string;name:string;tag:string;role:string} | null;
    const members = (data.members as Array<{name:string;role:string}> | undefined) || [];
    const applications = (data.applications as Array<{id:string;note:string;character_name:string}> | undefined) || [];
    const memberHtml = membership
      ? "<article class=\"data-card\"><div class=\"card-top\"><div><small>YOUR FAMILY · " + escapePanelText(membership.tag) + "</small><h3>" + escapePanelText(membership.name) + "</h3></div><span class=\"tag\">" + escapePanelText(membership.role) + "</span></div>" +
        "<div class=\"simple-list\">" + members.map(member => "<div><span>" + escapePanelText(member.name) + "</span><span class=\"tag\">" + escapePanelText(member.role) + "</span></div>").join("") + "</div>" +
        (membership.role === "Owner" ? "<h3>Pending applications</h3>" + applications.map(app => "<div class=\"data-card\"><strong>" + escapePanelText(app.character_name) + "</strong><p>" + escapePanelText(app.note) + "</p><div class=\"card-bottom\"><button class=\"small-button\" data-action=\"review-family-application\" data-family-id=\"" + escapePanelText(membership.id) + "\" data-application-id=\"" + escapePanelText(app.id) + "\" data-decision=\"approve\">APPROVE</button><button class=\"small-button\" data-action=\"review-family-application\" data-family-id=\"" + escapePanelText(membership.id) + "\" data-application-id=\"" + escapePanelText(app.id) + "\" data-decision=\"reject\">REJECT</button></div></div>").join("") : "") +
        "<button class=\"wide-button\" data-action=\"leave-family\">LEAVE FAMILY</button></article>"
      : "";
    const familyHtml = families.map(family => {
      const status = String(family.my_application_status || "");
      const canApply = !membership && status !== "pending" && status !== "approved";
      return "<article class=\"data-card\"><div class=\"card-top\"><div><small>FAMILY · " + escapePanelText(family.tag) + "</small><h3>" + escapePanelText(family.name) + "</h3></div><span class=\"tag\">" + Number(family.member_count || 0) + " MEMBERS</span></div>" +
        "<p>" + escapePanelText(family.description || "A player-created NEXUS family.") + "</p><p class=\"muted-note\">Owner: " + escapePanelText(family.owner_name) + "</p>" +
        (canApply ? "<input class=\"field-input\" data-family-note maxlength=\"180\" placeholder=\"Introduce your character (8–180 characters)\"><div class=\"card-bottom\"><span>Online application</span><button class=\"small-button\" data-action=\"apply-family\" data-id=\"" + escapePanelText(family.id) + "\">APPLY</button></div>" : "<div class=\"card-bottom\"><span>Family directory</span><span class=\"tag\">" + escapePanelText(status || (membership ? "MEMBER OF ANOTHER FAMILY" : "REQUEST SENT")) + "</span></div>") +
        "</article>";
    }).join("");
    panelContent!.innerHTML =
      "<div class=\"profile-strip\"><div><small>ONLINE FAMILY SERVICE</small><strong>" + (membership ? escapePanelText(membership.name) : "Find your people in NEXUS City") + "</strong></div><span class=\"tag\">SERVER SAVED</span></div>" +
      "<p class=\"panel-copy\">Family membership and applications are stored by the NEXUS server.</p>" +
      memberHtml +
      (!membership ? "<article class=\"data-card\"><h3>Create a family</h3><p>Visit the Family Registrar at Government House on foot. The server checks the required 5,000,000 in-game Dollar fee.</p><input class=\"field-input\" data-new-family-name maxlength=\"24\" placeholder=\"Family name (3–24 characters)\"><input class=\"field-input\" data-new-family-tag maxlength=\"5\" placeholder=\"Family tag (2–5 letters or numbers)\"><input class=\"field-input\" data-new-family-description maxlength=\"180\" placeholder=\"Short description (optional)\"><button class=\"wide-button primary\" data-action=\"create-family\">CREATE FAMILY AT REGISTRAR</button></article>" : "") +
      "<h3>Family directory</h3>" + (familyHtml || "<p class=\"muted-note\">No families have been created yet.</p>");
  } catch (error) {
    if (activePanel !== "families") return;
    panelContent!.innerHTML = "<p class=\"panel-copy\">" + escapePanelText(error instanceof Error ? error.message : "Families are unavailable.") + "</p><button class=\"wide-button\" data-action=\"retry-online-families\">RETRY FAMILY DIRECTORY</button>";
  }
}

async function loadServerJobs(): Promise<void> {
  const token = window.__NEXUS_AUTH_TOKEN;
  if (!token || activePanel !== 'jobs') return;
  panelContent!.innerHTML = '<p class="panel-copy">Loading your online career catalogue…</p>';
  try {
    const response = await fetch('https://nexus-rp-api.christygijo82.workers.dev/api/jobs', {
      headers: { authorization: `Bearer ${token}`, accept: 'application/json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(12000),
    });
    const data = await response.json() as {
      error?: string;
      jobs?: Array<{key:string;label:string;description:string;reward:number;xp:number;minSeconds:number}>;
      activeJob?: {id:string;key:string;label:string;startedAt:string;minSeconds:number} | null;
    };
    if (!response.ok) throw new Error(data.error || 'Could not load online careers.');
    if (activePanel !== 'jobs') return;
    const active = data.activeJob;
    panelContent!.innerHTML = `
      <div class="profile-strip"><div><small>ONLINE CAREER SERVICE</small><strong>${active ? active.label + ' · shift active' : 'Choose a civilian career'}</strong></div><span class="tag">SERVER SAVED</span></div>
      <p class="panel-copy">Career shifts, eligibility time and rewards are verified by the NEXUS server.</p>
      ${active ? `<article class="data-card"><h3>${active.label}</h3><p>Your shift is running. The server will allow completion after ${active.minSeconds} seconds.</p><div class="card-bottom"><span>Server timer</span><button class="small-button" data-action="online-complete-shift">COMPLETE SHIFT</button></div><button class="small-button" data-action="online-cancel-shift">CANCEL SHIFT</button></article>` : ''}
      <div class="card-list">${(data.jobs || []).map(job => `
        <article class="data-card"><div class="card-top"><div><small>CIVILIAN CAREER</small><h3>${job.label}</h3></div><span class="reward">+$${Number(job.reward).toLocaleString('en-US')}</span></div>
          <p>${job.description}</p><div class="card-bottom"><span>+${job.xp} XP · ${job.minSeconds}s minimum</span><button class="small-button" data-action="online-start-job" data-id="${job.key}" ${active ? 'disabled' : ''}>START SHIFT</button></div>
        </article>`).join('')}</div>
      <p class="muted-note">Your cash and XP are updated by the server after a valid completed shift.</p>`;
  } catch (error) {
    if (activePanel !== 'jobs') return;
    panelContent!.innerHTML = `<p class="panel-copy">${error instanceof Error ? error.message : 'Online careers are unavailable.'}</p><button class="wide-button" data-action="retry-online-jobs">RETRY ONLINE CAREERS</button><p class="muted-note">Offline preview careers remain available when you are not signed in.</p>`;
  }
}

async function onlineJobAction(path: string, body?: Record<string, string>): Promise<Record<string, unknown>> {
  const token = window.__NEXUS_AUTH_TOKEN;
  if (!token) throw new Error('Sign in through the NEXUS launcher to use online careers.');
  const response = await fetch('https://nexus-rp-api.christygijo82.workers.dev' + path, {
    method: body ? 'POST' : 'GET',
    headers: { authorization: `Bearer ${token}`, accept: 'application/json', ...(body ? {'content-type':'application/json'} : {}) },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
    signal: AbortSignal.timeout(12000),
  });
  const data = await response.json() as Record<string, unknown>;
  if (!response.ok) throw new Error(String(data.error || 'The online career request failed.'));
  return data;
}

function renderPanel(): void {
  const currentCareer = CAREERS.find((job) => job.id === profile.careerId);
  const currentHome = HOMES.find((home) => home.id === profile.homeId);
  const progress = Math.min(100, (profile.experience / experienceForNextLevel(profile.level)) * 100);

  if (activePanel === 'jobs') {
    panelTitle!.textContent = 'Careers & jobs';
    panelContent!.innerHTML = `
      <div class="profile-strip"><div><small>CURRENT CAREER</small><strong>${currentCareer?.title ?? 'Independent Resident'}</strong></div><span class="tag">${profile.completedShifts} shifts</span></div>
      <p class="panel-copy">Choose a civilian career and complete a sample shift in this local prototype.</p>
      <div class="card-list">${CAREERS.map((job) => `
        <article class="data-card">
          <div class="card-top"><div><small>${job.category}</small><h3>${job.title}</h3></div><span class="reward">+$${job.shiftReward}</span></div>
          <p>${job.description}</p>
          <div class="card-bottom"><span>+ ${job.experienceReward} XP · ${job.location}</span><button data-action="apply-job" data-id="${job.id}" class="small-button">${profile.careerId === job.id ? 'SELECTED' : 'SELECT JOB'}</button></div>
        </article>`).join('')}</div>
      ${currentCareer ? '<button class="wide-button primary" data-action="complete-shift">Complete sample shift · earn career rewards</button>' : '<p class="muted-note">Select a career to unlock its sample shift.</p>'}
      <p class="muted-note">Offline preview only. Sign in through the NEXUS launcher to use server-backed careers.</p>`;
    if (window.__NEXUS_AUTH_TOKEN) void loadServerJobs();
  } else if (activePanel === 'homes') {
    panelTitle!.textContent = 'Homes & properties';
    panelContent!.innerHTML = `
      <div class="profile-strip"><div><small>YOUR HOME</small><strong>${currentHome?.name ?? 'No home selected'}</strong></div><span class="tag">Property</span></div>
      <p class="panel-copy">Browse original NEXUS neighbourhood homes. This demo lets you save one starter home locally.</p>
      <div class="card-list">${HOMES.map((home) => `
        <article class="data-card">
          <div class="card-top"><div><small>${home.district}</small><h3>${home.name}</h3></div><span class="reward">$${home.weeklyRent}/wk</span></div>
          <p>${home.description}</p>
          <div class="card-bottom"><span>${profile.homeId === home.id ? 'CURRENT HOME' : 'Weekly rent in demo'}</span><button data-action="rent-home" data-id="${home.id}" class="small-button">${profile.homeId === home.id ? 'SELECTED' : 'CHOOSE HOME'}</button></div>
        </article>`).join('')}</div>
      <p class="muted-note">No recurring rent is charged by this prototype. Real property contracts and persistence need backend services.</p>`;
  } else if (activePanel === 'businesses') {
    panelTitle!.textContent = 'Businesses & shops';
    panelContent!.innerHTML = `
      <p class="panel-copy">Discover original city businesses and future player-owned venues.</p>
      <div class="card-list">${BUSINESSES.map((business) => `
        <article class="data-card">
          <div class="card-top"><div><small>${business.category}</small><h3>${business.name}</h3></div><span class="tag">CITY</span></div>
          <p>${business.description}</p>
          <div class="card-bottom"><span>Business directory</span><button data-action="view-business" data-id="${business.id}" class="small-button">VIEW</button></div>
        </article>`).join('')}</div>
      <p class="muted-note">Player ownership, stock, staff rosters and business accounts are planned backend systems.</p>`;
  } else if (activePanel === 'vehicles') {
    panelTitle!.textContent = 'Vehicle catalogue';
    panelContent!.innerHTML = `
      <p class="panel-copy">Browse original NEXUS vehicles. Purchases in this prototype are saved only in this browser profile; driving and garage systems are planned.</p>
      <div class="card-list">${VEHICLES.map((vehicle) => {
        const owned = profile.ownedVehicleIds.includes(vehicle.id);
        return `
          <article class="data-card">
            <div class="card-top"><div><small>${vehicle.category}</small><h3>${vehicle.name}</h3></div><span class="reward">$ ${vehicle.price.toLocaleString('en-US')}</span></div>
            <p>${vehicle.description}</p>
            <div class="card-bottom"><span>${owned ? 'OWNED IN LOCAL DEMO' : 'LOCAL DEMO PURCHASE'}</span><button data-action="buy-vehicle" data-id="${vehicle.id}" class="small-button" ${owned ? 'disabled' : ''}>${owned ? 'OWNED' : 'BUY'}</button></div>
          </article>`;
      }).join('')}</div>
      <p class="muted-note">This does not spawn or drive a 3D vehicle yet. Online ownership, dealerships, garages and driving are separate milestones.</p>`;
  } else if (activePanel === 'style') {
    panelTitle!.textContent = 'Resident style shop';
    const ownedCosmetics = new Set(profile.ownedCosmeticIds ?? ['nexus-classic']);
    panelContent!.innerHTML = `
      <div class="profile-strip"><div><small>FREE COSMETIC COLLECTION</small><strong>${ownedCosmetics.size} / ${RESIDENT_COSMETICS.length} styles unlocked</strong></div><span class="tag">NO PAYMENTS</span></div>
      <p class="panel-copy">Unlock original resident outfits by completing civilian career shifts. Styles are free, saved to this local game profile and never use real money or virtual dollars.</p>
      <div class="card-list">${RESIDENT_COSMETICS.map((cosmetic) => {
        const owned = ownedCosmetics.has(cosmetic.id);
        const equipped = profile.equippedCosmeticId === cosmetic.id;
        const swatch = `#${cosmetic.jacketColor.toString(16).padStart(6, '0')}`;
        const secondSwatch = `#${cosmetic.trouserColor.toString(16).padStart(6, '0')}`;
        return `<article class="data-card">
          <div class="card-top"><div><small>RESIDENT OUTFIT</small><h3>${cosmetic.name}</h3></div><span class="tag">${equipped ? 'EQUIPPED' : owned ? 'UNLOCKED' : `${cosmetic.unlockShifts} SHIFTS`}</span></div>
          <div style="display:flex;align-items:center;gap:9px;margin:10px 0"><span style="display:inline-block;width:26px;height:26px;border-radius:50%;background:${swatch};border:2px solid #ffffff55"></span><span style="display:inline-block;width:26px;height:26px;border-radius:50%;background:${secondSwatch};border:2px solid #ffffff55"></span><span class="muted-note">Jacket · Trousers</span></div>
          <p>${cosmetic.description}</p>
          <div class="card-bottom"><span>${owned ? 'FREE · OWNED' : `Complete ${cosmetic.unlockShifts} shifts`}</span><button data-action="equip-cosmetic" data-id="${cosmetic.id}" class="small-button" ${!owned || equipped ? 'disabled' : ''}>${equipped ? 'EQUIPPED' : owned ? 'EQUIP' : 'LOCKED'}</button></div>
        </article>`;
      }).join('')}</div>
      <p class="muted-note">Progress unlocks are saved on this device. Online account-wide wardrobe sync is not enabled yet.</p>`;
  } else if (activePanel === 'profile') {
    panelTitle!.textContent = 'Player profile';
    panelContent!.innerHTML = `
      <div class="profile-hero"><div class="avatar">N</div><div><small>NEXUS RESIDENT</small><h3>${profile.displayName}</h3><span class="tag">LEVEL ${profile.level}</span></div></div>
      <div class="progress-label"><span>Experience</span><strong>${profile.experience} / ${experienceForNextLevel(profile.level)} XP</strong></div>
      <div class="progress-track"><i style="width:${progress}%"></i></div>
      <div class="stat-grid"><div><small>VIRTUAL DOLLARS</small><strong>$${profile.dollars.toLocaleString('en-US')}</strong></div><div><small>REPUTATION</small><strong>${profile.reputation}</strong></div><div><small>CAREER SHIFTS</small><strong>${profile.completedShifts}</strong></div><div><small>PLATFORM</small><strong>LOCAL DEMO</strong></div></div>
      <p class="muted-note">This is a local prototype profile, not a registered online account.</p>`;
  } else if (activePanel === 'map') {
    panelTitle!.textContent = 'City map & places';
    panelContent!.innerHTML = `
      <div class="map-preview"><div class="map-road road-h"></div><div class="map-road road-v"></div><div class="map-park"></div><span class="map-pin pin-a">CITY HALL</span><span class="map-pin pin-b">CAREERS</span><span class="map-pin pin-c">MARKET</span><span class="map-pin pin-d">TRANSIT</span><span class="map-pin pin-e">PARK</span></div>
      <div class="place-list">${CITY_POINTS.map((point) => `<div><i style="background:#${point.color.toString(16).padStart(6,'0')}"></i><span><strong>${point.name}</strong><small>${point.description}</small></span></div>`).join('')}</div>`;
  } else if (activePanel === 'organisations') {
    panelTitle!.textContent = 'Organisations & departments';
    if (window.__NEXUS_AUTH_TOKEN) {
      void loadServerFactions();
    } else {
      panelContent!.innerHTML = '<p class="panel-copy">Sign in through the NEXUS launcher to browse live city organisations and submit applications.</p><div class="simple-list">' + ORGANISATIONS.map((name) => '<div><span>' + escapePanelText(name) + '</span><span class="tag">ONLINE LOGIN REQUIRED</span></div>').join('') + '</div>';
    }
  } else if (activePanel === 'families') {
    panelTitle!.textContent = 'Families';
    if (window.__NEXUS_AUTH_TOKEN) {
      void loadServerFamilies();
    } else {
      panelContent!.innerHTML = '<p class="panel-copy">Sign in and create a character in the NEXUS launcher to use the online family directory.</p><p class="muted-note">Family creation, membership and applications are server-managed.</p>';
    }
  } else if (activePanel === 'events') {
    panelTitle!.textContent = 'City events';
    panelContent!.innerHTML = `
      <div class="card-list">${CITY_EVENTS.map((event) => `
        <article class="data-card"><small>COMMUNITY CALENDAR</small><h3>${event.title}</h3><p>${event.place}</p><div class="card-bottom"><span>${event.time}</span><span class="tag">SCHEDULE IDEA</span></div></article>`).join('')}</div>
      <p class="muted-note">The event calendar is sample data. Live scheduling and shared attendance are planned.</p>`;
  } else if (activePanel === 'more') {
    panelTitle!.textContent = 'City services';
    panelContent!.innerHTML = `
      <div class="menu-grid">
        <button data-action="open" data-id="organisations"><strong>Community groups</strong><small>Public services and clubs</small></button>
        <button data-action="open" data-id="families"><strong>Families</strong><small>Family directory and applications</small></button>
        <button data-action="open" data-id="events"><strong>Events calendar</strong><small>City activities and meetups</small></button>
        <button data-action="open" data-id="vehicles"><strong>Vehicle catalogue</strong><small>Browse local demo vehicles</small></button>
        <button data-action="open" data-id="style"><strong>Resident style shop</strong><small>Free outfits unlocked by career progress</small></button>
        <button data-action="open" data-id="community"><strong>Community circles</strong><small>Join an interest group</small></button>
        <button data-action="open" data-id="profile"><strong>My profile</strong><small>Progression and player stats</small></button>
        <button data-action="show-social"><strong>Friends & messages</strong><small>Social features preview</small></button>
        <button data-action="show-transport"><strong>Transport</strong><small>City routes and travel</small></button>
        <button data-action="show-settings"><strong>Settings</strong><small>Performance and controls</small></button>
      </div>`;
  } else if (activePanel === 'social') {
    panelTitle!.textContent = 'Friends & messages';
    panelContent!.innerHTML = `
      <p class="panel-copy">Social features are planned for the online version. These example contacts are not real players.</p>
      <div class="simple-list"><div><span>Alex Morgan · City resident</span><span class="tag">SAMPLE</span></div><div><span>Sam Lee · Campus club</span><span class="tag">SAMPLE</span></div><div><span>Jordan Patel · Courier</span><span class="tag">SAMPLE</span></div></div>
      <button class="wide-button" data-action="open" data-id="community">Explore community circles</button>
      <p class="muted-note">Friends, private messages, chat moderation and privacy controls must be connected to secure online accounts.</p>`;
  } else if (activePanel === 'community') {
    panelTitle!.textContent = 'Community circles';
    panelContent!.innerHTML = `
      <div class="profile-strip"><div><small>YOUR COMMUNITY</small><strong>${COMMUNITY_CIRCLES.find((circle) => circle.id === profile.communityCircleId)?.name ?? 'Not joined'}</strong></div><span class="tag">LOCAL DEMO</span></div>
      <p class="panel-copy">Join a friendly interest group for neighbourhood, campus, business, mobility or cultural activities.</p>
      <div class="card-list">${COMMUNITY_CIRCLES.map((circle) => `
        <article class="data-card"><div class="card-top"><div><small>COMMUNITY GROUP</small><h3>${circle.name}</h3></div><span class="tag">${profile.communityCircleId === circle.id ? 'JOINED' : 'OPEN'}</span></div><p>${circle.description}</p><div class="card-bottom"><span>Local profile only</span><button data-action="join-circle" data-id="${circle.id}" class="small-button">${profile.communityCircleId === circle.id ? 'JOINED' : 'JOIN'}</button></div></article>`).join('')}</div>
      <p class="muted-note">Online memberships, invitations, chat and group permissions require the multiplayer backend.</p>`;
  } else if (activePanel === 'transport') {
    panelTitle!.textContent = 'City transport';
    panelContent!.innerHTML = `
      <div class="card-list">
        <article class="data-card"><small>PUBLIC TRANSPORT</small><h3>Central Loop</h3><p>City Hall · Market Square · Transit Hub · Campus</p><div class="card-bottom"><span>Sample route</span><span class="tag">PLANNED</span></div></article>
        <article class="data-card"><small>MOBILITY SERVICE</small><h3>Taxi & accessible travel</h3><p>Request local travel and accessible pickup points.</p><div class="card-bottom"><span>Service directory</span><span class="tag">PLANNED</span></div></article>
      </div>`;
  } else if (activePanel === 'settings') {
    panelTitle!.textContent = 'Performance settings';
    panelContent!.innerHTML = `
      <div class="data-card"><h3>Adaptive graphics</h3><p>The prototype adjusts render resolution when frame time stays high or low for several seconds.</p><div class="card-bottom"><span>Current scale: ${qualityScale.toFixed(2)}×</span><span class="tag">AUTO</span></div></div>
      <div class="data-card"><h3>Controls</h3><p>PC: WASD or arrow keys, drag to look, E to interact. Android: virtual joystick, drag to look and on-screen action buttons.</p></div>
      <button class="wide-button" data-action="reset-quality">Restore graphics auto</button>`;
  }
}

const CITY_POINTS: CityPoint[] = [
  { id: 'city-hall', name: 'City Hall', kind: 'community', x: -8, z: -34, color: 0x8dd6b1, description: 'Community services' },
  { id: 'family-registrar', name: 'Government House · Family Registrar', kind: 'family', x: 78.5, z: 61.5, color: 0xf0c878, description: 'Family registration and applications' },
  { id: 'career-centre', name: 'Career Centre', kind: 'career', x: 5, z: -34, color: 0x65d9ff, description: 'Civilian careers' },
  { id: 'property-office', name: 'Property Office', kind: 'home', x: 42, z: 1, color: 0xffc875, description: 'Homes and rentals' },
  { id: 'market-square', name: 'Market Square', kind: 'business', x: -42, z: 1, color: 0xff9e79, description: 'Shops and businesses' },
  { id: 'transit-hub', name: 'Transit Hub', kind: 'transport', x: 1, z: 43, color: 0x9cb4ff, description: 'Public travel' },
  { id: 'community-park', name: 'Community Park', kind: 'community', x: 1, z: -78, color: 0x9fe08d, description: 'Parks and events' },
  { id: 'nexus-campus', name: 'NEXUS Campus', kind: 'education', x: 75, z: -51, color: 0xd7aaff, description: 'Education and clubs' },
];

function changeProfile(update: PlayerProfile): void {
  Object.assign(profile, update);
  saveProfile(profile);
  updateHud();
  renderPanel();
}

function handlePanelAction(event: Event): void {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;
  const button = target.closest<HTMLButtonElement>('button[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  const id = button.dataset.id;
  if (action === 'apply-faction' && id) {
    const note = button.closest<HTMLElement>('.data-card')?.querySelector<HTMLInputElement>('[data-faction-note]')?.value.trim() || '';
    if (note.length < 8) { toast('Write at least 8 characters to introduce your character.'); return; }
    void onlineApiRequest('/api/factions/' + encodeURIComponent(id) + '/apply', 'POST', {note}).then(() => {
      toast('Organisation application submitted.');
      void loadServerFactions();
    }).catch(error => toast(error instanceof Error ? error.message : 'Could not submit application.'));
  } else if (action === 'retry-online-factions') {
    void loadServerFactions();
  } else if (action === 'apply-family' && id) {
    const note = button.closest<HTMLElement>('.data-card')?.querySelector<HTMLInputElement>('[data-family-note]')?.value.trim() || '';
    if (note.length < 8) { toast('Write at least 8 characters to introduce your character.'); return; }
    void onlineApiRequest('/api/families/' + encodeURIComponent(id) + '/apply', 'POST', {note}).then(() => {
      toast('Family application submitted.');
      void loadServerFamilies();
    }).catch(error => toast(error instanceof Error ? error.message : 'Could not submit family application.'));
  } else if (action === 'retry-online-families') {
    void loadServerFamilies();
  } else if (action === 'review-family-application') {
    const familyId = button.dataset.familyId;
    const applicationId = button.dataset.applicationId;
    const decision = button.dataset.decision;
    if (!familyId || !applicationId || (decision !== 'approve' && decision !== 'reject')) return;
    void onlineApiRequest('/api/families/' + encodeURIComponent(familyId) + '/applications/' + encodeURIComponent(applicationId) + '/review', 'POST', {decision}).then(() => {
      toast(decision === 'approve' ? 'Family application approved.' : 'Family application rejected.');
      void loadServerFamilies();
    }).catch(error => toast(error instanceof Error ? error.message : 'Could not review application.'));
  } else if (action === 'leave-family') {
    void onlineApiRequest('/api/families/leave', 'POST', {}).then(() => {
      toast('Family membership updated.');
      void loadServerFamilies();
    }).catch(error => toast(error instanceof Error ? error.message : 'Could not leave family.'));
  } else if (action === 'create-family') {
    const name = panelContent!.querySelector<HTMLInputElement>('[data-new-family-name]')?.value.trim() || '';
    const tag = panelContent!.querySelector<HTMLInputElement>('[data-new-family-tag]')?.value.trim() || '';
    const description = panelContent!.querySelector<HTMLInputElement>('[data-new-family-description]')?.value.trim() || '';
    if (!name || !tag) { toast('Enter a family name and tag first.'); return; }
    button.disabled = true;
    void onlineApiRequest('/api/families/create', 'POST', {name,tag,description}).then(() => {
      toast('Family created successfully.');
      void loadServerFamilies();
    }).catch(error => {
      toast(error instanceof Error ? error.message : 'Could not create family.');
      button.disabled = false;
    });
  } else if (action === 'online-start-job' && id) {
    void onlineJobAction('/api/jobs/start', {jobKey:id}).then(() => loadServerJobs()).catch(error => toast(error instanceof Error ? error.message : 'Could not start shift.'));
  } else if (action === 'online-complete-shift') {
    void onlineJobAction('/api/jobs/complete', {}).then((data) => {
      const c = (data.profile as { character?: { cash?: number; level?: number } } | undefined)?.character;
      if (c) {
        const cash = Number(c.cash);
        const level = Number(c.level);
        if (Number.isFinite(cash) && Number.isFinite(level)) {
          onlineCharacter = { cash, level };
          updateHud();
        }
      }
      toast('Shift paid · $' + Number(data.payout || 0).toLocaleString('en-US') + ' · +' + (Number(data.xp) || 0) + ' XP');
      void loadServerJobs();
    }).catch((error) => toast(error instanceof Error ? error.message : 'Could not complete shift.'));
  } else if (action === 'online-cancel-shift') {
    void onlineJobAction('/api/jobs/cancel', {}).then(() => { toast('Shift cancelled.'); void loadServerJobs(); }).catch(error => toast(error instanceof Error ? error.message : 'Could not cancel shift.'));
  } else if (action === 'retry-online-jobs') {
    void loadServerJobs();
  } else if (action === 'apply-job' && id) {
    const job = CAREERS.find((item) => item.id === id);
    if (job) {
      changeProfile({ ...profile, careerId: job.id });
      toast(`Career selected: ${job.title}`);
    }
  } else if (action === 'complete-shift' && profile.careerId) {
    const previousDollars = profile.dollars;
    const updated = applyShift(profile, profile.careerId);
    const earned = updated.dollars - previousDollars;
    changeProfile(updated);
    toast(`Sample shift complete · +${earned} · Level ${updated.level}`);
  } else if (action === 'rent-home' && id) {
    const home = HOMES.find((item) => item.id === id);
    if (!home) return;
    if (profile.dollars < home.weeklyRent) {
      toast('Not enough demo dollars for this home.');
      return;
    }
    changeProfile({ ...profile, homeId: home.id, dollars: profile.dollars - home.weeklyRent });
    toast(`${home.name} saved as your demo home.`);
  } else if (action === 'buy-vehicle' && id) {
    try {
      const updated = purchaseVehicle(profile, id);
      if (updated !== profile) {
        changeProfile(updated);
        const vehicle = VEHICLES.find((item) => item.id === id);
        toast(vehicle ? vehicle.name + ' added to your local demo garage.' : 'Vehicle saved.');
      }
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Vehicle purchase failed.');
    }
  } else if (action === 'equip-cosmetic' && id) {
    try {
      const updated = equipResidentCosmetic(profile, id);
      changeProfile(updated);
      applyResidentStyle(updated.equippedCosmeticId);
      const item = RESIDENT_COSMETICS.find((cosmetic) => cosmetic.id === id);
      toast(item ? `${item.name} equipped.` : 'Resident style equipped.');
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Could not equip resident style.');
    }
  } else if (action === 'join-circle' && id) {
    try {
      const updated = joinCommunityCircle(profile, id);
      changeProfile(updated);
      const circle = COMMUNITY_CIRCLES.find((item) => item.id === id);
      toast(circle ? 'Joined ' + circle.name + ' in the local demo.' : 'Community circle updated.');
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Could not join community circle.');
    }
  } else if (action === 'view-business' && id) {
    const business = BUSINESSES.find((item) => item.id === id);
    if (business) toast(`${business.name}: directory preview.`);
  } else if (action === 'open' && id) {
    openPanel(id);
  } else if (action === 'show-social') {
    openPanel('social');
  } else if (action === 'show-transport') {
    openPanel('transport');
  } else if (action === 'show-settings') {
    openPanel('settings');
  } else if (action === 'reset-quality') {
    qualityScale = Math.min(window.devicePixelRatio || 1, maxQualityScale);
    renderer.setPixelRatio(qualityScale);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    toast('Adaptive graphics restored.');
    renderPanel();
  }
}

panelContent!.addEventListener('click', handlePanelAction);
document.querySelectorAll<HTMLButtonElement>('[data-panel]').forEach((button) => {
  button.addEventListener('click', () => openPanel(button.dataset.panel ?? 'more'));
});
document.querySelector('#profile-button')!.addEventListener('click', () => openPanel('profile'));
document.querySelector('#close-panel')!.addEventListener('click', closePanel);
document.querySelector('#jump-button')!.addEventListener('click', () => input.requestJump());
document.querySelector('#interact-button')!.addEventListener('click', () => input.requestInteract());

const input = new PlayerInput(canvas, joystick);
loadingMessage.textContent = 'Preparing physics engine…';
await nextFrame();
await nextFrame();
performance.mark('nexus:loading-painted');
loadingMessage.textContent = 'Loading physics module…';
await nextFrame();
const { default: RAPIER } = await import('@dimforge/rapier3d-compat');
performance.mark('nexus:physics-module-loaded');
loadingMessage.textContent = 'Starting physics engine…';
await RAPIER.init();
performance.mark('nexus:physics-ready');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91b6c8);
scene.fog = new THREE.Fog(0x91b6c8, 90, 245);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: !isMobile,
  powerPreference: 'high-performance',
  alpha: false,
});
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = false;
renderer.setPixelRatio(qualityScale);
renderer.setSize(window.innerWidth, window.innerHeight, false);
performance.mark('nexus:webgl-ready');

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 340);
camera.position.set(0, 4.2, 7);

const hemisphere = new THREE.HemisphereLight(0xe4f1ff, 0x405341, 1.55);
const sunlight = new THREE.DirectionalLight(0xffe1b4, 1.55);
sunlight.position.set(-70, 110, 55);
scene.add(hemisphere, sunlight);

const physics = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
physics.timestep = FIXED_DT;
loadingMessage.textContent = 'Preparing the first neighbourhood…';
await nextFrame();
const city = await buildCity(scene, physics, RAPIER, {
  mobile: isMobile,
  onProgress: (stage) => {
    loadingMessage.textContent = stage;
    renderer.render(scene, camera);
  },
});
performance.mark('nexus:city-ready');

const playerBody = physics.createRigidBody(
  RAPIER.RigidBodyDesc.dynamic()
    .setTranslation(0, 1.35, 22)
    .setLinearDamping(6)
    .setAngularDamping(8)
    .lockRotations()
);
physics.createCollider(RAPIER.ColliderDesc.capsule(0.62, 0.32).setFriction(0.15), playerBody);

const player = new THREE.Group();
const jacketMaterial = new THREE.MeshStandardMaterial({ color: 0x284d75, roughness: 0.82 });
const trouserMaterial = new THREE.MeshStandardMaterial({ color: 0x26313d, roughness: 0.92 });
const skinMaterial = new THREE.MeshStandardMaterial({ color: 0xd7ae8b, roughness: 0.95 });
const shoeMaterial = new THREE.MeshStandardMaterial({ color: 0x17202b, roughness: 0.8 });

function applyResidentStyle(cosmeticId = profile.equippedCosmeticId): void {
  const style = RESIDENT_COSMETICS.find((item) => item.id === cosmeticId) ?? RESIDENT_COSMETICS[0];
  if (!style) return;
  jacketMaterial.color.setHex(style.jacketColor);
  trouserMaterial.color.setHex(style.trouserColor);
  shoeMaterial.color.setHex(style.shoeColor);
}
const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.82, 4, 8), jacketMaterial);
torso.position.y = 0.12;
const collar = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.32), new THREE.MeshStandardMaterial({ color: 0x8bc4d6, roughness: 0.7 }));
collar.position.set(0, 0.62, -0.02);
const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), skinMaterial);
head.position.y = 0.9;
const hair = new THREE.Mesh(new THREE.SphereGeometry(0.245, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.46), new THREE.MeshStandardMaterial({ color: 0x29313b, roughness: 0.98 }));
hair.position.set(0, 0.98, 0.015);
const eyeGeometry = new THREE.SphereGeometry(0.027, 6, 5);
const eyeMaterial = new THREE.MeshStandardMaterial({ color: 0x18212a, roughness: 0.8 });
const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
leftEye.position.set(-0.085, 0.91, -0.218);
rightEye.position.set(0.085, 0.91, -0.218);
const armGeometry = new THREE.CapsuleGeometry(0.13, 0.5, 3, 6);
const leftArm = new THREE.Mesh(armGeometry, jacketMaterial);
const rightArm = new THREE.Mesh(armGeometry, jacketMaterial);
leftArm.position.set(-0.39, 0.08, 0);
rightArm.position.set(0.39, 0.08, 0);
const legGeometry = new THREE.CapsuleGeometry(0.145, 0.48, 3, 6);
const leftLeg = new THREE.Mesh(legGeometry, trouserMaterial);
const rightLeg = new THREE.Mesh(legGeometry, trouserMaterial);
leftLeg.position.set(-0.17, -0.55, 0);
rightLeg.position.set(0.17, -0.55, 0);
const leftShoe = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.42), shoeMaterial);
const rightShoe = leftShoe.clone();
leftShoe.position.set(-0.17, -0.88, -0.07);
rightShoe.position.set(0.17, -0.88, -0.07);
const characterShadow = new THREE.Mesh(
  new THREE.CircleGeometry(0.58, 16),
  new THREE.MeshBasicMaterial({ color: 0x0a1118, transparent: true, opacity: 0.2, depthWrite: false }),
);
characterShadow.rotation.x = -Math.PI / 2;
characterShadow.position.y = -0.89;
player.add(torso, collar, head, hair, leftEye, rightEye, leftArm, rightArm, leftLeg, rightLeg, leftShoe, rightShoe, characterShadow);
scene.add(player);
applyResidentStyle();

const cameraTarget = new THREE.Vector3();
const desiredCamera = new THREE.Vector3();
const tempDirection = new THREE.Vector3();
const rightDirection = new THREE.Vector3();
let cameraYaw = 0;
let cameraPitch = 0.2;
let jumpCooldown = 0;
let dayPhase = 0.34;
let interactionDistance = Infinity;

function nearestCityPoint(position: { x: number; z: number }): CityPoint | null {
  let best: CityPoint | null = null;
  let bestDistance = Infinity;
  for (const point of city.points) {
    const distance = Math.hypot(point.x - position.x, point.z - position.z);
    if (distance < bestDistance) { best = point; bestDistance = distance; }
  }
  interactionDistance = bestDistance;
  return bestDistance < 13 ? best : null;
}

function interactWithPoint(point: CityPoint | null): void {
  if (!point) { toast('Move closer to a city marker to interact.'); return; }
  if (point.kind === 'family') openPanel('families');
  else if (point.kind === 'career') openPanel('jobs');
  else if (point.kind === 'home') openPanel('homes');
  else if (point.kind === 'business') openPanel('businesses');
  else if (point.kind === 'transport') openPanel('transport');
  else if (point.kind === 'education') openPanel('organisations');
  else openPanel('more');
}

type RemotePlayerVisual = {
  group: THREE.Group;
  target: THREE.Vector3;
  targetHeading: number;
};

const remotePlayers = new Map<string, RemotePlayerVisual>();
const remoteBodyGeometry = new THREE.CapsuleGeometry(0.34, 0.82, 4, 8);
const remoteHeadGeometry = new THREE.SphereGeometry(0.24, 10, 8);
const remoteBodyMaterial = new THREE.MeshStandardMaterial({ color: 0x4a78a8, roughness: 0.88 });
const remoteHeadMaterial = new THREE.MeshStandardMaterial({ color: 0xd3aa86, roughness: 0.95 });

function setOnlineStatus(status: CityConnectionStatus, message?: string): void {
  if (status === 'online') {
    onlineStatusElement!.textContent = `ONLINE · ${remoteOnlineCount}`;
    onlineStatusElement!.dataset.state = 'online';
  } else if (status === 'connecting') {
    onlineStatusElement!.textContent = 'CONNECTING';
    onlineStatusElement!.dataset.state = 'connecting';
  } else if (status === 'error') {
    onlineStatusElement!.textContent = 'ONLINE UNAVAILABLE';
    onlineStatusElement!.dataset.state = 'error';
    if (message) toast(message);
  } else {
    onlineStatusElement!.textContent = 'OFFLINE DEMO';
    onlineStatusElement!.dataset.state = 'offline';
  }
}

function updateRemotePlayers(players: CityPlayerState[], online: number): void {
  remoteOnlineCount = online;
  if (onlineStatusElement!.dataset.state === 'online') {
    onlineStatusElement!.textContent = `ONLINE · ${online}`;
  }
  const seen = new Set<string>();
  for (const state of players) {
    if (!Number.isFinite(state.x) || !Number.isFinite(state.z)) continue;
    seen.add(state.id);
    let remote = remotePlayers.get(state.id);
    if (!remote) {
      const group = new THREE.Group();
      const body = new THREE.Mesh(remoteBodyGeometry, remoteBodyMaterial);
      body.position.y = 0.12;
      const head = new THREE.Mesh(remoteHeadGeometry, remoteHeadMaterial);
      head.position.y = 0.9;
      group.add(body, head);
      scene.add(group);
      remote = {
        group,
        target: new THREE.Vector3(state.x, 0.63, state.z),
        targetHeading: state.heading,
      };
      remotePlayers.set(state.id, remote);
    }
    remote.target.set(state.x, 0.63, state.z);
    remote.targetHeading = state.heading;
  }
  for (const [id, remote] of remotePlayers) {
    if (seen.has(id)) continue;
    scene.remove(remote.group);
    remotePlayers.delete(id);
  }
}

const cityConnection = new CityConnection({
  onStatus: setOnlineStatus,
  onSnapshot: updateRemotePlayers,
  onWelcome: (character) => {
    onlineCharacter = { level: character.level, cash: character.cash };
    updateHud();
    toast('Welcome to NEXUS City, ' + character.name + '.');
  },
});

function connectFromAndroidBridge(): void {
  if (window.__NEXUS_INITIAL_PANEL === 'style') {
    window.__NEXUS_INITIAL_PANEL = undefined;
    openPanel('style');
  }
  if (!window.__NEXUS_ONLINE_MODE) {
    cityConnection.disconnect();
    return;
  }
  const token = window.__NEXUS_AUTH_TOKEN;
  if (token) void cityConnection.connect(token);
  else setOnlineStatus('error', 'Sign in and create a character to join NEXUS Online.');
}

window.addEventListener('nexus-auth-ready', connectFromAndroidBridge);

function updateQuality(realDt: number): void {
  if (counters.fps > 0 && counters.fps < 45) {
    lowFpsSeconds += realDt;
    highFpsSeconds = 0;
  } else if (counters.fps > 58) {
    highFpsSeconds += realDt;
    lowFpsSeconds = 0;
  } else {
    lowFpsSeconds = Math.max(0, lowFpsSeconds - realDt * 0.5);
    highFpsSeconds = 0;
  }
  if (lowFpsSeconds > 4 && qualityScale > 0.75) {
    qualityScale = Math.max(0.75, qualityScale - 0.1);
    renderer.setPixelRatio(qualityScale);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    lowFpsSeconds = 0;
  } else if (highFpsSeconds > 10 && qualityScale < maxQualityScale) {
    qualityScale = Math.min(isMobile ? 1.25 : 1.5, qualityScale + 0.05);
    renderer.setPixelRatio(qualityScale);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    highFpsSeconds = 0;
  }
}

function frame(now: number): void {
  rafId = requestAnimationFrame(frame);
  const frameStart = performance.now();
  const realDt = Math.min(0.1, Math.max(0, (now - lastTime) / 1000));
  lastTime = now;
  elapsed += realDt;
  accumulator += realDt;

  const look = input.drainLook();
  cameraYaw -= look.x * 0.004;
  cameraPitch = THREE.MathUtils.clamp(cameraPitch + look.y * 0.003, -0.12, 0.8);

  const movement = input.read();
  jumpCooldown = Math.max(0, jumpCooldown - realDt);

  let steps = 0;
  while (accumulator >= FIXED_DT && steps < 3) {
    const forward = tempDirection.set(-Math.sin(cameraYaw), 0, -Math.cos(cameraYaw));
    const right = rightDirection.set(Math.cos(cameraYaw), 0, -Math.sin(cameraYaw));
    const moveX = right.x * movement.x + forward.x * -movement.z;
    const moveZ = right.z * movement.x + forward.z * -movement.z;
    const length = Math.hypot(moveX, moveZ);
    const speed = length > 0.001 ? 4.5 : 0;
    const velocity = playerBody.linvel();
    playerBody.setLinvel({
      x: length > 0.001 ? (moveX / Math.max(1, length)) * speed : 0,
      y: velocity.y,
      z: length > 0.001 ? (moveZ / Math.max(1, length)) * speed : 0,
    }, true);
    if (input.consumeJump() && jumpCooldown <= 0 && playerBody.translation().y < 0.8) {
      playerBody.applyImpulse({ x: 0, y: 4.8, z: 0 }, true);
      jumpCooldown = 0.55;
    }
    physics.step();
    accumulator -= FIXED_DT;
    steps++;
  }
  if (accumulator > FIXED_DT) accumulator = FIXED_DT;

  const p = playerBody.translation();
  if (Math.abs(p.x) > 250 || Math.abs(p.z) > 250) {
    playerBody.setTranslation({
      x: THREE.MathUtils.clamp(p.x, -250, 250),
      y: p.y,
      z: THREE.MathUtils.clamp(p.z, -250, 250),
    }, true);
  }
  const bodyPosition = playerBody.translation();
  player.position.set(bodyPosition.x, bodyPosition.y + 0.22, bodyPosition.z);
  if (movement.x !== 0 || movement.z !== 0) player.rotation.y = cameraYaw;
  const walkingAmount = Math.min(1, Math.hypot(movement.x, movement.z));
  const walkCycle = Math.sin(elapsed * 10.5) * 0.34 * walkingAmount;
  leftLeg.rotation.x = walkCycle;
  rightLeg.rotation.x = -walkCycle;
  leftArm.rotation.x = -walkCycle * 0.6;
  rightArm.rotation.x = walkCycle * 0.6;
  nearestPoint = nearestCityPoint(bodyPosition);
  const playerVelocity = playerBody.linvel();
  cityConnection.sendPosition({
    x: bodyPosition.x,
    z: bodyPosition.z,
    heading: cameraYaw,
    speed: Math.hypot(playerVelocity.x, playerVelocity.z),
    mode: 'walk',
    running: movement.x !== 0 || movement.z !== 0,
  });
  for (const remote of remotePlayers.values()) {
    remote.group.position.lerp(remote.target, 1 - Math.exp(-10 * realDt));
    remote.group.rotation.y = remote.targetHeading;
  }
  if (nearestPoint) {
    interactionHint!.textContent = `${nearestPoint.name.toUpperCase()} · TAP INTERACT`;
    interactionHint!.classList.add('visible');
  } else {
    interactionHint!.classList.remove('visible');
  }

  if (input.consumeInteract()) interactWithPoint(nearestPoint);

  cameraTarget.set(bodyPosition.x, bodyPosition.y + 0.5, bodyPosition.z);
  const cameraDistance = 7;
  desiredCamera.set(
    bodyPosition.x + Math.sin(cameraYaw) * cameraDistance,
    bodyPosition.y + 2.4 + cameraPitch * 4,
    bodyPosition.z + Math.cos(cameraYaw) * cameraDistance,
  );
  camera.position.lerp(desiredCamera, 1 - Math.exp(-8 * realDt));
  camera.lookAt(cameraTarget);

  dayPhase = (dayPhase + realDt / (24 * 60)) % 1;
  const daylight = 0.35 + 0.65 * Math.max(0, Math.sin(dayPhase * Math.PI * 2 - Math.PI / 2));
  sunlight.intensity = 0.45 + daylight * 1.15;
  hemisphere.intensity = 0.55 + daylight * 0.85;
  const sky = scene.background as THREE.Color;
  sky.setHSL(0.56, 0.25 + daylight * 0.12, 0.19 + daylight * 0.47);
  (scene.fog as THREE.Fog).color.copy(sky);

  renderer.render(scene, camera);
  counters.drawCalls = renderer.info.render.calls;
  counters.triangles = renderer.info.render.triangles;
  counters.sample(realDt, performance.now() - frameStart);
  updateQuality(realDt);

  if (now - lastHudUpdate > 500) {
    const current = nearestPoint?.name ?? 'NEXUS CITY';
    document.querySelector('#location')!.textContent = current.toUpperCase();
    document.querySelector('#weather')!.textContent = daylight > 0.65 ? 'CLEAR · DAY' : 'CITY LIGHTS · EVENING';
    perfElement!.textContent = `${Math.round(counters.fps)} FPS · ${counters.frameMs.toFixed(1)} MS · ${counters.drawCalls} DRAWS · ${qualityScale.toFixed(2)}×`;
    lastHudUpdate = now;
  }
  if (fpsVisible) perfElement!.classList.add('visible'); else perfElement!.classList.remove('visible');
}

document.addEventListener('keydown', (event) => {
  if (event.code === 'F3') { fpsVisible = !fpsVisible; }
});
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight, false);
});
if (!startupFailed) {
  startupFinished = true;
  window.clearTimeout(startupWatchdog);
  performance.mark('nexus:playable');
  const startupMeasures: Array<[string, string, string]> = [
    ['html-to-module', 'nexus:html-ready', 'nexus:module-start'],
    ['module-to-loading-paint', 'nexus:module-start', 'nexus:loading-painted'],
    ['loading-to-physics-module', 'nexus:loading-painted', 'nexus:physics-module-loaded'],
    ['physics-module-init', 'nexus:physics-module-loaded', 'nexus:physics-ready'],
    ['physics-to-webgl', 'nexus:physics-ready', 'nexus:webgl-ready'],
    ['city-build', 'nexus:webgl-ready', 'nexus:city-ready'],
    ['total-to-playable', 'nexus:module-start', 'nexus:playable'],
  ];
  for (const [name, start, end] of startupMeasures) {
    try { performance.measure('nexus:' + name, start, end); } catch { /* browser timing API unavailable */ }
  }
  console.info('[NEXUS RP startup ms]', performance.getEntriesByType('measure')
    .filter((entry) => entry.name.startsWith('nexus:'))
    .map((entry) => ({ stage: entry.name, ms: Math.round(entry.duration) })));
  updateHud();
  connectFromAndroidBridge();
  const requestedPanel = window.__NEXUS_INITIAL_PANEL;
  if (requestedPanel === 'style') openPanel('style');
  loadingMessage.textContent = 'Ready · entering NEXUS City';
  loading.classList.add('loaded');
  toast(`NEXUS City ready · ${city.buildingCount} original buildings generated`);
  rafId = requestAnimationFrame(frame);
}

if (!startupFailed) document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    window.cancelAnimationFrame(rafId);
    rafId = 0;
    saveProfile(profile);
    cityConnection.pause();
  } else if (rafId === 0) {
    lastTime = performance.now();
    cityConnection.resume();
    rafId = requestAnimationFrame(frame);
  }
});

window.addEventListener('beforeunload', () => {
  cityConnection.disconnect();
  saveProfile(profile);
  physics.free();
  renderer.dispose();
});
 + cash.toLocaleString('en-US') + '.</p>' +
      membersMarkup + applicationMarkup +
      (!membership ? '<article class="data-card"><h3>Create a family</h3><p>Creation is only available on foot at the Family Registrar in Government House and costs 5,000,000 in-game Dollar. This is virtual game currency, not real money.</p><input class="field-input" data-new-family-name maxlength="24" placeholder="Family name (3–24 characters)"><input class="field-input" data-new-family-tag maxlength="5" placeholder="Family tag (2–5 letters or numbers)"><input class="field-input" data-new-family-description maxlength="180" placeholder="Short family description (optional)"><button class="wide-button primary" data-action="create-family">CREATE FAMILY AT REGISTRAR</button></article>' : '') +
      '<h3>Family directory</h3>' + (familyCards || '<p class="muted-note">No families have been created yet. Visit Government House to register one.</p>') +
      '<p class="muted-note">Only family owners can review applications. The server enforces membership, location and wallet requirements.</p>';
  } catch (error) {
    if (activePanel !== 'families') return;
    panelContent!.innerHTML = '<p class="panel-copy">' + escapePanelText(error instanceof Error ? error.message : 'Families are unavailable.') + '</p><button class="wide-button" data-action="retry-online-families">RETRY FAMILY DIRECTORY</button>';
  }
}

async function loadServerJobs(): Promise<void> {
  const token = window.__NEXUS_AUTH_TOKEN;
  if (!token || activePanel !== 'jobs') return;
  panelContent!.innerHTML = '<p class="panel-copy">Loading your online career catalogue…</p>';
  try {
    const response = await fetch('https://nexus-rp-api.christygijo82.workers.dev/api/jobs', {
      headers: { authorization: `Bearer ${token}`, accept: 'application/json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(12000),
    });
    const data = await response.json() as {
      error?: string;
      jobs?: Array<{key:string;label:string;description:string;reward:number;xp:number;minSeconds:number}>;
      activeJob?: {id:string;key:string;label:string;startedAt:string;minSeconds:number} | null;
    };
    if (!response.ok) throw new Error(data.error || 'Could not load online careers.');
    if (activePanel !== 'jobs') return;
    const active = data.activeJob;
    panelContent!.innerHTML = `
      <div class="profile-strip"><div><small>ONLINE CAREER SERVICE</small><strong>${active ? active.label + ' · shift active' : 'Choose a civilian career'}</strong></div><span class="tag">SERVER SAVED</span></div>
      <p class="panel-copy">Career shifts, eligibility time and rewards are verified by the NEXUS server.</p>
      ${active ? `<article class="data-card"><h3>${active.label}</h3><p>Your shift is running. The server will allow completion after ${active.minSeconds} seconds.</p><div class="card-bottom"><span>Server timer</span><button class="small-button" data-action="online-complete-shift">COMPLETE SHIFT</button></div><button class="small-button" data-action="online-cancel-shift">CANCEL SHIFT</button></article>` : ''}
      <div class="card-list">${(data.jobs || []).map(job => `
        <article class="data-card"><div class="card-top"><div><small>CIVILIAN CAREER</small><h3>${job.label}</h3></div><span class="reward">+$${Number(job.reward).toLocaleString('en-US')}</span></div>
          <p>${job.description}</p><div class="card-bottom"><span>+${job.xp} XP · ${job.minSeconds}s minimum</span><button class="small-button" data-action="online-start-job" data-id="${job.key}" ${active ? 'disabled' : ''}>START SHIFT</button></div>
        </article>`).join('')}</div>
      <p class="muted-note">Your cash and XP are updated by the server after a valid completed shift.</p>`;
  } catch (error) {
    if (activePanel !== 'jobs') return;
    panelContent!.innerHTML = `<p class="panel-copy">${error instanceof Error ? error.message : 'Online careers are unavailable.'}</p><button class="wide-button" data-action="retry-online-jobs">RETRY ONLINE CAREERS</button><p class="muted-note">Offline preview careers remain available when you are not signed in.</p>`;
  }
}

async function onlineJobAction(path: string, body?: Record<string, string>): Promise<Record<string, unknown>> {
  const token = window.__NEXUS_AUTH_TOKEN;
  if (!token) throw new Error('Sign in through the NEXUS launcher to use online careers.');
  const response = await fetch('https://nexus-rp-api.christygijo82.workers.dev' + path, {
    method: body ? 'POST' : 'GET',
    headers: { authorization: `Bearer ${token}`, accept: 'application/json', ...(body ? {'content-type':'application/json'} : {}) },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
    signal: AbortSignal.timeout(12000),
  });
  const data = await response.json() as Record<string, unknown>;
  if (!response.ok) throw new Error(String(data.error || 'The online career request failed.'));
  return data;
}

function renderPanel(): void {
  const currentCareer = CAREERS.find((job) => job.id === profile.careerId);
  const currentHome = HOMES.find((home) => home.id === profile.homeId);
  const progress = Math.min(100, (profile.experience / experienceForNextLevel(profile.level)) * 100);

  if (activePanel === 'jobs') {
    panelTitle!.textContent = 'Careers & jobs';
    panelContent!.innerHTML = `
      <div class="profile-strip"><div><small>CURRENT CAREER</small><strong>${currentCareer?.title ?? 'Independent Resident'}</strong></div><span class="tag">${profile.completedShifts} shifts</span></div>
      <p class="panel-copy">Choose a civilian career and complete a sample shift in this local prototype.</p>
      <div class="card-list">${CAREERS.map((job) => `
        <article class="data-card">
          <div class="card-top"><div><small>${job.category}</small><h3>${job.title}</h3></div><span class="reward">+$${job.shiftReward}</span></div>
          <p>${job.description}</p>
          <div class="card-bottom"><span>+ ${job.experienceReward} XP · ${job.location}</span><button data-action="apply-job" data-id="${job.id}" class="small-button">${profile.careerId === job.id ? 'SELECTED' : 'SELECT JOB'}</button></div>
        </article>`).join('')}</div>
      ${currentCareer ? '<button class="wide-button primary" data-action="complete-shift">Complete sample shift · earn career rewards</button>' : '<p class="muted-note">Select a career to unlock its sample shift.</p>'}
      <p class="muted-note">Offline preview only. Sign in through the NEXUS launcher to use server-backed careers.</p>`;
    if (window.__NEXUS_AUTH_TOKEN) void loadServerJobs();
  } else if (activePanel === 'homes') {
    panelTitle!.textContent = 'Homes & properties';
    panelContent!.innerHTML = `
      <div class="profile-strip"><div><small>YOUR HOME</small><strong>${currentHome?.name ?? 'No home selected'}</strong></div><span class="tag">Property</span></div>
      <p class="panel-copy">Browse original NEXUS neighbourhood homes. This demo lets you save one starter home locally.</p>
      <div class="card-list">${HOMES.map((home) => `
        <article class="data-card">
          <div class="card-top"><div><small>${home.district}</small><h3>${home.name}</h3></div><span class="reward">$${home.weeklyRent}/wk</span></div>
          <p>${home.description}</p>
          <div class="card-bottom"><span>${profile.homeId === home.id ? 'CURRENT HOME' : 'Weekly rent in demo'}</span><button data-action="rent-home" data-id="${home.id}" class="small-button">${profile.homeId === home.id ? 'SELECTED' : 'CHOOSE HOME'}</button></div>
        </article>`).join('')}</div>
      <p class="muted-note">No recurring rent is charged by this prototype. Real property contracts and persistence need backend services.</p>`;
  } else if (activePanel === 'businesses') {
    panelTitle!.textContent = 'Businesses & shops';
    panelContent!.innerHTML = `
      <p class="panel-copy">Discover original city businesses and future player-owned venues.</p>
      <div class="card-list">${BUSINESSES.map((business) => `
        <article class="data-card">
          <div class="card-top"><div><small>${business.category}</small><h3>${business.name}</h3></div><span class="tag">CITY</span></div>
          <p>${business.description}</p>
          <div class="card-bottom"><span>Business directory</span><button data-action="view-business" data-id="${business.id}" class="small-button">VIEW</button></div>
        </article>`).join('')}</div>
      <p class="muted-note">Player ownership, stock, staff rosters and business accounts are planned backend systems.</p>`;
  } else if (activePanel === 'vehicles') {
    panelTitle!.textContent = 'Vehicle catalogue';
    panelContent!.innerHTML = `
      <p class="panel-copy">Browse original NEXUS vehicles. Purchases in this prototype are saved only in this browser profile; driving and garage systems are planned.</p>
      <div class="card-list">${VEHICLES.map((vehicle) => {
        const owned = profile.ownedVehicleIds.includes(vehicle.id);
        return `
          <article class="data-card">
            <div class="card-top"><div><small>${vehicle.category}</small><h3>${vehicle.name}</h3></div><span class="reward">$ ${vehicle.price.toLocaleString('en-US')}</span></div>
            <p>${vehicle.description}</p>
            <div class="card-bottom"><span>${owned ? 'OWNED IN LOCAL DEMO' : 'LOCAL DEMO PURCHASE'}</span><button data-action="buy-vehicle" data-id="${vehicle.id}" class="small-button" ${owned ? 'disabled' : ''}>${owned ? 'OWNED' : 'BUY'}</button></div>
          </article>`;
      }).join('')}</div>
      <p class="muted-note">This does not spawn or drive a 3D vehicle yet. Online ownership, dealerships, garages and driving are separate milestones.</p>`;
  } else if (activePanel === 'style') {
    panelTitle!.textContent = 'Resident style shop';
    const ownedCosmetics = new Set(profile.ownedCosmeticIds ?? ['nexus-classic']);
    panelContent!.innerHTML = `
      <div class="profile-strip"><div><small>FREE COSMETIC COLLECTION</small><strong>${ownedCosmetics.size} / ${RESIDENT_COSMETICS.length} styles unlocked</strong></div><span class="tag">NO PAYMENTS</span></div>
      <p class="panel-copy">Unlock original resident outfits by completing civilian career shifts. Styles are free, saved to this local game profile and never use real money or virtual dollars.</p>
      <div class="card-list">${RESIDENT_COSMETICS.map((cosmetic) => {
        const owned = ownedCosmetics.has(cosmetic.id);
        const equipped = profile.equippedCosmeticId === cosmetic.id;
        const swatch = `#${cosmetic.jacketColor.toString(16).padStart(6, '0')}`;
        const secondSwatch = `#${cosmetic.trouserColor.toString(16).padStart(6, '0')}`;
        return `<article class="data-card">
          <div class="card-top"><div><small>RESIDENT OUTFIT</small><h3>${cosmetic.name}</h3></div><span class="tag">${equipped ? 'EQUIPPED' : owned ? 'UNLOCKED' : `${cosmetic.unlockShifts} SHIFTS`}</span></div>
          <div style="display:flex;align-items:center;gap:9px;margin:10px 0"><span style="display:inline-block;width:26px;height:26px;border-radius:50%;background:${swatch};border:2px solid #ffffff55"></span><span style="display:inline-block;width:26px;height:26px;border-radius:50%;background:${secondSwatch};border:2px solid #ffffff55"></span><span class="muted-note">Jacket · Trousers</span></div>
          <p>${cosmetic.description}</p>
          <div class="card-bottom"><span>${owned ? 'FREE · OWNED' : `Complete ${cosmetic.unlockShifts} shifts`}</span><button data-action="equip-cosmetic" data-id="${cosmetic.id}" class="small-button" ${!owned || equipped ? 'disabled' : ''}>${equipped ? 'EQUIPPED' : owned ? 'EQUIP' : 'LOCKED'}</button></div>
        </article>`;
      }).join('')}</div>
      <p class="muted-note">Progress unlocks are saved on this device. Online account-wide wardrobe sync is not enabled yet.</p>`;
  } else if (activePanel === 'profile') {
    panelTitle!.textContent = 'Player profile';
    panelContent!.innerHTML = `
      <div class="profile-hero"><div class="avatar">N</div><div><small>NEXUS RESIDENT</small><h3>${profile.displayName}</h3><span class="tag">LEVEL ${profile.level}</span></div></div>
      <div class="progress-label"><span>Experience</span><strong>${profile.experience} / ${experienceForNextLevel(profile.level)} XP</strong></div>
      <div class="progress-track"><i style="width:${progress}%"></i></div>
      <div class="stat-grid"><div><small>VIRTUAL DOLLARS</small><strong>$${profile.dollars.toLocaleString('en-US')}</strong></div><div><small>REPUTATION</small><strong>${profile.reputation}</strong></div><div><small>CAREER SHIFTS</small><strong>${profile.completedShifts}</strong></div><div><small>PLATFORM</small><strong>LOCAL DEMO</strong></div></div>
      <p class="muted-note">This is a local prototype profile, not a registered online account.</p>`;
  } else if (activePanel === 'map') {
    panelTitle!.textContent = 'City map & places';
    panelContent!.innerHTML = `
      <div class="map-preview"><div class="map-road road-h"></div><div class="map-road road-v"></div><div class="map-park"></div><span class="map-pin pin-a">CITY HALL</span><span class="map-pin pin-b">CAREERS</span><span class="map-pin pin-c">MARKET</span><span class="map-pin pin-d">TRANSIT</span><span class="map-pin pin-e">PARK</span></div>
      <div class="place-list">${CITY_POINTS.map((point) => `<div><i style="background:#${point.color.toString(16).padStart(6,'0')}"></i><span><strong>${point.name}</strong><small>${point.description}</small></span></div>`).join('')}</div>`;
  } else if (activePanel === 'organisations') {
    panelTitle!.textContent = 'Community organisations';
    panelContent!.innerHTML = `
      <p class="panel-copy">Planned NEXUS public-service, career and community groups.</p>
      <div class="simple-list">${ORGANISATIONS.map((name) => `<div><span>${name}</span><span class="tag">PLANNED</span></div>`).join('')}</div>
      <p class="muted-note">Applications, permissions, staff rosters and department management need online services before they become live.</p>`;
  } else if (activePanel === 'events') {
    panelTitle!.textContent = 'City events';
    panelContent!.innerHTML = `
      <div class="card-list">${CITY_EVENTS.map((event) => `
        <article class="data-card"><small>COMMUNITY CALENDAR</small><h3>${event.title}</h3><p>${event.place}</p><div class="card-bottom"><span>${event.time}</span><span class="tag">SCHEDULE IDEA</span></div></article>`).join('')}</div>
      <p class="muted-note">The event calendar is sample data. Live scheduling and shared attendance are planned.</p>`;
  } else if (activePanel === 'more') {
    panelTitle!.textContent = 'City services';
    panelContent!.innerHTML = `
      <div class="menu-grid">
        <button data-action="open" data-id="organisations"><strong>Community groups</strong><small>Public services and clubs</small></button>
        <button data-action="open" data-id="events"><strong>Events calendar</strong><small>City activities and meetups</small></button>
        <button data-action="open" data-id="vehicles"><strong>Vehicle catalogue</strong><small>Browse local demo vehicles</small></button>
        <button data-action="open" data-id="style"><strong>Resident style shop</strong><small>Free outfits unlocked by career progress</small></button>
        <button data-action="open" data-id="community"><strong>Community circles</strong><small>Join an interest group</small></button>
        <button data-action="open" data-id="profile"><strong>My profile</strong><small>Progression and player stats</small></button>
        <button data-action="show-social"><strong>Friends & messages</strong><small>Social features preview</small></button>
        <button data-action="show-transport"><strong>Transport</strong><small>City routes and travel</small></button>
        <button data-action="show-settings"><strong>Settings</strong><small>Performance and controls</small></button>
      </div>`;
  } else if (activePanel === 'social') {
    panelTitle!.textContent = 'Friends & messages';
    panelContent!.innerHTML = `
      <p class="panel-copy">Social features are planned for the online version. These example contacts are not real players.</p>
      <div class="simple-list"><div><span>Alex Morgan · City resident</span><span class="tag">SAMPLE</span></div><div><span>Sam Lee · Campus club</span><span class="tag">SAMPLE</span></div><div><span>Jordan Patel · Courier</span><span class="tag">SAMPLE</span></div></div>
      <button class="wide-button" data-action="open" data-id="community">Explore community circles</button>
      <p class="muted-note">Friends, private messages, chat moderation and privacy controls must be connected to secure online accounts.</p>`;
  } else if (activePanel === 'community') {
    panelTitle!.textContent = 'Community circles';
    panelContent!.innerHTML = `
      <div class="profile-strip"><div><small>YOUR COMMUNITY</small><strong>${COMMUNITY_CIRCLES.find((circle) => circle.id === profile.communityCircleId)?.name ?? 'Not joined'}</strong></div><span class="tag">LOCAL DEMO</span></div>
      <p class="panel-copy">Join a friendly interest group for neighbourhood, campus, business, mobility or cultural activities.</p>
      <div class="card-list">${COMMUNITY_CIRCLES.map((circle) => `
        <article class="data-card"><div class="card-top"><div><small>COMMUNITY GROUP</small><h3>${circle.name}</h3></div><span class="tag">${profile.communityCircleId === circle.id ? 'JOINED' : 'OPEN'}</span></div><p>${circle.description}</p><div class="card-bottom"><span>Local profile only</span><button data-action="join-circle" data-id="${circle.id}" class="small-button">${profile.communityCircleId === circle.id ? 'JOINED' : 'JOIN'}</button></div></article>`).join('')}</div>
      <p class="muted-note">Online memberships, invitations, chat and group permissions require the multiplayer backend.</p>`;
  } else if (activePanel === 'transport') {
    panelTitle!.textContent = 'City transport';
    panelContent!.innerHTML = `
      <div class="card-list">
        <article class="data-card"><small>PUBLIC TRANSPORT</small><h3>Central Loop</h3><p>City Hall · Market Square · Transit Hub · Campus</p><div class="card-bottom"><span>Sample route</span><span class="tag">PLANNED</span></div></article>
        <article class="data-card"><small>MOBILITY SERVICE</small><h3>Taxi & accessible travel</h3><p>Request local travel and accessible pickup points.</p><div class="card-bottom"><span>Service directory</span><span class="tag">PLANNED</span></div></article>
      </div>`;
  } else if (activePanel === 'settings') {
    panelTitle!.textContent = 'Performance settings';
    panelContent!.innerHTML = `
      <div class="data-card"><h3>Adaptive graphics</h3><p>The prototype adjusts render resolution when frame time stays high or low for several seconds.</p><div class="card-bottom"><span>Current scale: ${qualityScale.toFixed(2)}×</span><span class="tag">AUTO</span></div></div>
      <div class="data-card"><h3>Controls</h3><p>PC: WASD or arrow keys, drag to look, E to interact. Android: virtual joystick, drag to look and on-screen action buttons.</p></div>
      <button class="wide-button" data-action="reset-quality">Restore graphics auto</button>`;
  }
}

const CITY_POINTS: CityPoint[] = [
  { id: 'city-hall', name: 'City Hall', kind: 'community', x: -8, z: -34, color: 0x8dd6b1, description: 'Community services' },
  { id: 'career-centre', name: 'Career Centre', kind: 'career', x: 5, z: -34, color: 0x65d9ff, description: 'Civilian careers' },
  { id: 'property-office', name: 'Property Office', kind: 'home', x: 42, z: 1, color: 0xffc875, description: 'Homes and rentals' },
  { id: 'market-square', name: 'Market Square', kind: 'business', x: -42, z: 1, color: 0xff9e79, description: 'Shops and businesses' },
  { id: 'transit-hub', name: 'Transit Hub', kind: 'transport', x: 1, z: 43, color: 0x9cb4ff, description: 'Public travel' },
  { id: 'community-park', name: 'Community Park', kind: 'community', x: 1, z: -78, color: 0x9fe08d, description: 'Parks and events' },
  { id: 'nexus-campus', name: 'NEXUS Campus', kind: 'education', x: 75, z: -51, color: 0xd7aaff, description: 'Education and clubs' },
];

function changeProfile(update: PlayerProfile): void {
  Object.assign(profile, update);
  saveProfile(profile);
  updateHud();
  renderPanel();
}

function handlePanelAction(event: Event): void {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;
  const button = target.closest<HTMLButtonElement>('button[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  const id = button.dataset.id;
  if (action === 'online-start-job' && id) {
    void onlineJobAction('/api/jobs/start', {jobKey:id}).then(() => loadServerJobs()).catch(error => toast(error instanceof Error ? error.message : 'Could not start shift.'));
  } else if (action === 'online-complete-shift') {
    void onlineJobAction('/api/jobs/complete', {}).then((data) => {
      const c = (data.profile as { character?: { cash?: number; level?: number } } | undefined)?.character;
      if (c) {
        const cash = Number(c.cash);
        const level = Number(c.level);
        if (Number.isFinite(cash) && Number.isFinite(level)) {
          onlineCharacter = { cash, level };
          updateHud();
        }
      }
      toast('Shift paid · $' + Number(data.payout || 0).toLocaleString('en-US') + ' · +' + (Number(data.xp) || 0) + ' XP');
      void loadServerJobs();
    }).catch((error) => toast(error instanceof Error ? error.message : 'Could not complete shift.'));
  } else if (action === 'online-cancel-shift') {
    void onlineJobAction('/api/jobs/cancel', {}).then(() => { toast('Shift cancelled.'); void loadServerJobs(); }).catch(error => toast(error instanceof Error ? error.message : 'Could not cancel shift.'));
  } else if (action === 'retry-online-jobs') {
    void loadServerJobs();
  } else if (action === 'apply-job' && id) {
    const job = CAREERS.find((item) => item.id === id);
    if (job) {
      changeProfile({ ...profile, careerId: job.id });
      toast(`Career selected: ${job.title}`);
    }
  } else if (action === 'complete-shift' && profile.careerId) {
    const previousDollars = profile.dollars;
    const updated = applyShift(profile, profile.careerId);
    const earned = updated.dollars - previousDollars;
    changeProfile(updated);
    toast(`Sample shift complete · +${earned} · Level ${updated.level}`);
  } else if (action === 'rent-home' && id) {
    const home = HOMES.find((item) => item.id === id);
    if (!home) return;
    if (profile.dollars < home.weeklyRent) {
      toast('Not enough demo dollars for this home.');
      return;
    }
    changeProfile({ ...profile, homeId: home.id, dollars: profile.dollars - home.weeklyRent });
    toast(`${home.name} saved as your demo home.`);
  } else if (action === 'buy-vehicle' && id) {
    try {
      const updated = purchaseVehicle(profile, id);
      if (updated !== profile) {
        changeProfile(updated);
        const vehicle = VEHICLES.find((item) => item.id === id);
        toast(vehicle ? vehicle.name + ' added to your local demo garage.' : 'Vehicle saved.');
      }
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Vehicle purchase failed.');
    }
  } else if (action === 'equip-cosmetic' && id) {
    try {
      const updated = equipResidentCosmetic(profile, id);
      changeProfile(updated);
      applyResidentStyle(updated.equippedCosmeticId);
      const item = RESIDENT_COSMETICS.find((cosmetic) => cosmetic.id === id);
      toast(item ? `${item.name} equipped.` : 'Resident style equipped.');
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Could not equip resident style.');
    }
  } else if (action === 'join-circle' && id) {
    try {
      const updated = joinCommunityCircle(profile, id);
      changeProfile(updated);
      const circle = COMMUNITY_CIRCLES.find((item) => item.id === id);
      toast(circle ? 'Joined ' + circle.name + ' in the local demo.' : 'Community circle updated.');
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Could not join community circle.');
    }
  } else if (action === 'view-business' && id) {
    const business = BUSINESSES.find((item) => item.id === id);
    if (business) toast(`${business.name}: directory preview.`);
  } else if (action === 'open' && id) {
    openPanel(id);
  } else if (action === 'show-social') {
    openPanel('social');
  } else if (action === 'show-transport') {
    openPanel('transport');
  } else if (action === 'show-settings') {
    openPanel('settings');
  } else if (action === 'reset-quality') {
    qualityScale = Math.min(window.devicePixelRatio || 1, maxQualityScale);
    renderer.setPixelRatio(qualityScale);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    toast('Adaptive graphics restored.');
    renderPanel();
  }
}

panelContent!.addEventListener('click', handlePanelAction);
document.querySelectorAll<HTMLButtonElement>('[data-panel]').forEach((button) => {
  button.addEventListener('click', () => openPanel(button.dataset.panel ?? 'more'));
});
document.querySelector('#profile-button')!.addEventListener('click', () => openPanel('profile'));
document.querySelector('#close-panel')!.addEventListener('click', closePanel);
document.querySelector('#jump-button')!.addEventListener('click', () => input.requestJump());
document.querySelector('#interact-button')!.addEventListener('click', () => input.requestInteract());

const input = new PlayerInput(canvas, joystick);
loadingMessage.textContent = 'Preparing physics engine…';
await nextFrame();
await nextFrame();
performance.mark('nexus:loading-painted');
loadingMessage.textContent = 'Loading physics module…';
await nextFrame();
const { default: RAPIER } = await import('@dimforge/rapier3d-compat');
performance.mark('nexus:physics-module-loaded');
loadingMessage.textContent = 'Starting physics engine…';
await RAPIER.init();
performance.mark('nexus:physics-ready');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91b6c8);
scene.fog = new THREE.Fog(0x91b6c8, 90, 245);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: !isMobile,
  powerPreference: 'high-performance',
  alpha: false,
});
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = false;
renderer.setPixelRatio(qualityScale);
renderer.setSize(window.innerWidth, window.innerHeight, false);
performance.mark('nexus:webgl-ready');

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 340);
camera.position.set(0, 4.2, 7);

const hemisphere = new THREE.HemisphereLight(0xe4f1ff, 0x405341, 1.55);
const sunlight = new THREE.DirectionalLight(0xffe1b4, 1.55);
sunlight.position.set(-70, 110, 55);
scene.add(hemisphere, sunlight);

const physics = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
physics.timestep = FIXED_DT;
loadingMessage.textContent = 'Preparing the first neighbourhood…';
await nextFrame();
const city = await buildCity(scene, physics, RAPIER, {
  mobile: isMobile,
  onProgress: (stage) => {
    loadingMessage.textContent = stage;
    renderer.render(scene, camera);
  },
});
performance.mark('nexus:city-ready');

const playerBody = physics.createRigidBody(
  RAPIER.RigidBodyDesc.dynamic()
    .setTranslation(0, 1.35, 22)
    .setLinearDamping(6)
    .setAngularDamping(8)
    .lockRotations()
);
physics.createCollider(RAPIER.ColliderDesc.capsule(0.62, 0.32).setFriction(0.15), playerBody);

const player = new THREE.Group();
const jacketMaterial = new THREE.MeshStandardMaterial({ color: 0x284d75, roughness: 0.82 });
const trouserMaterial = new THREE.MeshStandardMaterial({ color: 0x26313d, roughness: 0.92 });
const skinMaterial = new THREE.MeshStandardMaterial({ color: 0xd7ae8b, roughness: 0.95 });
const shoeMaterial = new THREE.MeshStandardMaterial({ color: 0x17202b, roughness: 0.8 });

function applyResidentStyle(cosmeticId = profile.equippedCosmeticId): void {
  const style = RESIDENT_COSMETICS.find((item) => item.id === cosmeticId) ?? RESIDENT_COSMETICS[0];
  if (!style) return;
  jacketMaterial.color.setHex(style.jacketColor);
  trouserMaterial.color.setHex(style.trouserColor);
  shoeMaterial.color.setHex(style.shoeColor);
}
const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.82, 4, 8), jacketMaterial);
torso.position.y = 0.12;
const collar = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.32), new THREE.MeshStandardMaterial({ color: 0x8bc4d6, roughness: 0.7 }));
collar.position.set(0, 0.62, -0.02);
const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), skinMaterial);
head.position.y = 0.9;
const hair = new THREE.Mesh(new THREE.SphereGeometry(0.245, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.46), new THREE.MeshStandardMaterial({ color: 0x29313b, roughness: 0.98 }));
hair.position.set(0, 0.98, 0.015);
const eyeGeometry = new THREE.SphereGeometry(0.027, 6, 5);
const eyeMaterial = new THREE.MeshStandardMaterial({ color: 0x18212a, roughness: 0.8 });
const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
leftEye.position.set(-0.085, 0.91, -0.218);
rightEye.position.set(0.085, 0.91, -0.218);
const armGeometry = new THREE.CapsuleGeometry(0.13, 0.5, 3, 6);
const leftArm = new THREE.Mesh(armGeometry, jacketMaterial);
const rightArm = new THREE.Mesh(armGeometry, jacketMaterial);
leftArm.position.set(-0.39, 0.08, 0);
rightArm.position.set(0.39, 0.08, 0);
const legGeometry = new THREE.CapsuleGeometry(0.145, 0.48, 3, 6);
const leftLeg = new THREE.Mesh(legGeometry, trouserMaterial);
const rightLeg = new THREE.Mesh(legGeometry, trouserMaterial);
leftLeg.position.set(-0.17, -0.55, 0);
rightLeg.position.set(0.17, -0.55, 0);
const leftShoe = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.42), shoeMaterial);
const rightShoe = leftShoe.clone();
leftShoe.position.set(-0.17, -0.88, -0.07);
rightShoe.position.set(0.17, -0.88, -0.07);
const characterShadow = new THREE.Mesh(
  new THREE.CircleGeometry(0.58, 16),
  new THREE.MeshBasicMaterial({ color: 0x0a1118, transparent: true, opacity: 0.2, depthWrite: false }),
);
characterShadow.rotation.x = -Math.PI / 2;
characterShadow.position.y = -0.89;
player.add(torso, collar, head, hair, leftEye, rightEye, leftArm, rightArm, leftLeg, rightLeg, leftShoe, rightShoe, characterShadow);
scene.add(player);
applyResidentStyle();

const cameraTarget = new THREE.Vector3();
const desiredCamera = new THREE.Vector3();
const tempDirection = new THREE.Vector3();
const rightDirection = new THREE.Vector3();
let cameraYaw = 0;
let cameraPitch = 0.2;
let jumpCooldown = 0;
let dayPhase = 0.34;
let interactionDistance = Infinity;

function nearestCityPoint(position: { x: number; z: number }): CityPoint | null {
  let best: CityPoint | null = null;
  let bestDistance = Infinity;
  for (const point of city.points) {
    const distance = Math.hypot(point.x - position.x, point.z - position.z);
    if (distance < bestDistance) { best = point; bestDistance = distance; }
  }
  interactionDistance = bestDistance;
  return bestDistance < 13 ? best : null;
}

function interactWithPoint(point: CityPoint | null): void {
  if (!point) { toast('Move closer to a city marker to interact.'); return; }
  if (point.kind === 'career') openPanel('jobs');
  else if (point.kind === 'home') openPanel('homes');
  else if (point.kind === 'business') openPanel('businesses');
  else if (point.kind === 'transport') openPanel('transport');
  else if (point.kind === 'education') openPanel('organisations');
  else openPanel('more');
}

type RemotePlayerVisual = {
  group: THREE.Group;
  target: THREE.Vector3;
  targetHeading: number;
};

const remotePlayers = new Map<string, RemotePlayerVisual>();
const remoteBodyGeometry = new THREE.CapsuleGeometry(0.34, 0.82, 4, 8);
const remoteHeadGeometry = new THREE.SphereGeometry(0.24, 10, 8);
const remoteBodyMaterial = new THREE.MeshStandardMaterial({ color: 0x4a78a8, roughness: 0.88 });
const remoteHeadMaterial = new THREE.MeshStandardMaterial({ color: 0xd3aa86, roughness: 0.95 });

function setOnlineStatus(status: CityConnectionStatus, message?: string): void {
  if (status === 'online') {
    onlineStatusElement!.textContent = `ONLINE · ${remoteOnlineCount}`;
    onlineStatusElement!.dataset.state = 'online';
  } else if (status === 'connecting') {
    onlineStatusElement!.textContent = 'CONNECTING';
    onlineStatusElement!.dataset.state = 'connecting';
  } else if (status === 'error') {
    onlineStatusElement!.textContent = 'ONLINE UNAVAILABLE';
    onlineStatusElement!.dataset.state = 'error';
    if (message) toast(message);
  } else {
    onlineStatusElement!.textContent = 'OFFLINE DEMO';
    onlineStatusElement!.dataset.state = 'offline';
  }
}

function updateRemotePlayers(players: CityPlayerState[], online: number): void {
  remoteOnlineCount = online;
  if (onlineStatusElement!.dataset.state === 'online') {
    onlineStatusElement!.textContent = `ONLINE · ${online}`;
  }
  const seen = new Set<string>();
  for (const state of players) {
    if (!Number.isFinite(state.x) || !Number.isFinite(state.z)) continue;
    seen.add(state.id);
    let remote = remotePlayers.get(state.id);
    if (!remote) {
      const group = new THREE.Group();
      const body = new THREE.Mesh(remoteBodyGeometry, remoteBodyMaterial);
      body.position.y = 0.12;
      const head = new THREE.Mesh(remoteHeadGeometry, remoteHeadMaterial);
      head.position.y = 0.9;
      group.add(body, head);
      scene.add(group);
      remote = {
        group,
        target: new THREE.Vector3(state.x, 0.63, state.z),
        targetHeading: state.heading,
      };
      remotePlayers.set(state.id, remote);
    }
    remote.target.set(state.x, 0.63, state.z);
    remote.targetHeading = state.heading;
  }
  for (const [id, remote] of remotePlayers) {
    if (seen.has(id)) continue;
    scene.remove(remote.group);
    remotePlayers.delete(id);
  }
}

const cityConnection = new CityConnection({
  onStatus: setOnlineStatus,
  onSnapshot: updateRemotePlayers,
  onWelcome: (character) => {
    onlineCharacter = { level: character.level, cash: character.cash };
    updateHud();
    toast('Welcome to NEXUS City, ' + character.name + '.');
  },
});

function connectFromAndroidBridge(): void {
  if (window.__NEXUS_INITIAL_PANEL === 'style') {
    window.__NEXUS_INITIAL_PANEL = undefined;
    openPanel('style');
  }
  if (!window.__NEXUS_ONLINE_MODE) {
    cityConnection.disconnect();
    return;
  }
  const token = window.__NEXUS_AUTH_TOKEN;
  if (token) void cityConnection.connect(token);
  else setOnlineStatus('error', 'Sign in and create a character to join NEXUS Online.');
}

window.addEventListener('nexus-auth-ready', connectFromAndroidBridge);

function updateQuality(realDt: number): void {
  if (counters.fps > 0 && counters.fps < 45) {
    lowFpsSeconds += realDt;
    highFpsSeconds = 0;
  } else if (counters.fps > 58) {
    highFpsSeconds += realDt;
    lowFpsSeconds = 0;
  } else {
    lowFpsSeconds = Math.max(0, lowFpsSeconds - realDt * 0.5);
    highFpsSeconds = 0;
  }
  if (lowFpsSeconds > 4 && qualityScale > 0.75) {
    qualityScale = Math.max(0.75, qualityScale - 0.1);
    renderer.setPixelRatio(qualityScale);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    lowFpsSeconds = 0;
  } else if (highFpsSeconds > 10 && qualityScale < maxQualityScale) {
    qualityScale = Math.min(isMobile ? 1.25 : 1.5, qualityScale + 0.05);
    renderer.setPixelRatio(qualityScale);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    highFpsSeconds = 0;
  }
}

function frame(now: number): void {
  rafId = requestAnimationFrame(frame);
  const frameStart = performance.now();
  const realDt = Math.min(0.1, Math.max(0, (now - lastTime) / 1000));
  lastTime = now;
  elapsed += realDt;
  accumulator += realDt;

  const look = input.drainLook();
  cameraYaw -= look.x * 0.004;
  cameraPitch = THREE.MathUtils.clamp(cameraPitch + look.y * 0.003, -0.12, 0.8);

  const movement = input.read();
  jumpCooldown = Math.max(0, jumpCooldown - realDt);

  let steps = 0;
  while (accumulator >= FIXED_DT && steps < 3) {
    const forward = tempDirection.set(-Math.sin(cameraYaw), 0, -Math.cos(cameraYaw));
    const right = rightDirection.set(Math.cos(cameraYaw), 0, -Math.sin(cameraYaw));
    const moveX = right.x * movement.x + forward.x * -movement.z;
    const moveZ = right.z * movement.x + forward.z * -movement.z;
    const length = Math.hypot(moveX, moveZ);
    const speed = length > 0.001 ? 4.5 : 0;
    const velocity = playerBody.linvel();
    playerBody.setLinvel({
      x: length > 0.001 ? (moveX / Math.max(1, length)) * speed : 0,
      y: velocity.y,
      z: length > 0.001 ? (moveZ / Math.max(1, length)) * speed : 0,
    }, true);
    if (input.consumeJump() && jumpCooldown <= 0 && playerBody.translation().y < 0.8) {
      playerBody.applyImpulse({ x: 0, y: 4.8, z: 0 }, true);
      jumpCooldown = 0.55;
    }
    physics.step();
    accumulator -= FIXED_DT;
    steps++;
  }
  if (accumulator > FIXED_DT) accumulator = FIXED_DT;

  const p = playerBody.translation();
  if (Math.abs(p.x) > 250 || Math.abs(p.z) > 250) {
    playerBody.setTranslation({
      x: THREE.MathUtils.clamp(p.x, -250, 250),
      y: p.y,
      z: THREE.MathUtils.clamp(p.z, -250, 250),
    }, true);
  }
  const bodyPosition = playerBody.translation();
  player.position.set(bodyPosition.x, bodyPosition.y + 0.22, bodyPosition.z);
  if (movement.x !== 0 || movement.z !== 0) player.rotation.y = cameraYaw;
  const walkingAmount = Math.min(1, Math.hypot(movement.x, movement.z));
  const walkCycle = Math.sin(elapsed * 10.5) * 0.34 * walkingAmount;
  leftLeg.rotation.x = walkCycle;
  rightLeg.rotation.x = -walkCycle;
  leftArm.rotation.x = -walkCycle * 0.6;
  rightArm.rotation.x = walkCycle * 0.6;
  nearestPoint = nearestCityPoint(bodyPosition);
  const playerVelocity = playerBody.linvel();
  cityConnection.sendPosition({
    x: bodyPosition.x,
    z: bodyPosition.z,
    heading: cameraYaw,
    speed: Math.hypot(playerVelocity.x, playerVelocity.z),
    mode: 'walk',
    running: movement.x !== 0 || movement.z !== 0,
  });
  for (const remote of remotePlayers.values()) {
    remote.group.position.lerp(remote.target, 1 - Math.exp(-10 * realDt));
    remote.group.rotation.y = remote.targetHeading;
  }
  if (nearestPoint) {
    interactionHint!.textContent = `${nearestPoint.name.toUpperCase()} · TAP INTERACT`;
    interactionHint!.classList.add('visible');
  } else {
    interactionHint!.classList.remove('visible');
  }

  if (input.consumeInteract()) interactWithPoint(nearestPoint);

  cameraTarget.set(bodyPosition.x, bodyPosition.y + 0.5, bodyPosition.z);
  const cameraDistance = 7;
  desiredCamera.set(
    bodyPosition.x + Math.sin(cameraYaw) * cameraDistance,
    bodyPosition.y + 2.4 + cameraPitch * 4,
    bodyPosition.z + Math.cos(cameraYaw) * cameraDistance,
  );
  camera.position.lerp(desiredCamera, 1 - Math.exp(-8 * realDt));
  camera.lookAt(cameraTarget);

  dayPhase = (dayPhase + realDt / (24 * 60)) % 1;
  const daylight = 0.35 + 0.65 * Math.max(0, Math.sin(dayPhase * Math.PI * 2 - Math.PI / 2));
  sunlight.intensity = 0.45 + daylight * 1.15;
  hemisphere.intensity = 0.55 + daylight * 0.85;
  const sky = scene.background as THREE.Color;
  sky.setHSL(0.56, 0.25 + daylight * 0.12, 0.19 + daylight * 0.47);
  (scene.fog as THREE.Fog).color.copy(sky);

  renderer.render(scene, camera);
  counters.drawCalls = renderer.info.render.calls;
  counters.triangles = renderer.info.render.triangles;
  counters.sample(realDt, performance.now() - frameStart);
  updateQuality(realDt);

  if (now - lastHudUpdate > 500) {
    const current = nearestPoint?.name ?? 'NEXUS CITY';
    document.querySelector('#location')!.textContent = current.toUpperCase();
    document.querySelector('#weather')!.textContent = daylight > 0.65 ? 'CLEAR · DAY' : 'CITY LIGHTS · EVENING';
    perfElement!.textContent = `${Math.round(counters.fps)} FPS · ${counters.frameMs.toFixed(1)} MS · ${counters.drawCalls} DRAWS · ${qualityScale.toFixed(2)}×`;
    lastHudUpdate = now;
  }
  if (fpsVisible) perfElement!.classList.add('visible'); else perfElement!.classList.remove('visible');
}

document.addEventListener('keydown', (event) => {
  if (event.code === 'F3') { fpsVisible = !fpsVisible; }
});
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight, false);
});
if (!startupFailed) {
  startupFinished = true;
  window.clearTimeout(startupWatchdog);
  performance.mark('nexus:playable');
  const startupMeasures: Array<[string, string, string]> = [
    ['html-to-module', 'nexus:html-ready', 'nexus:module-start'],
    ['module-to-loading-paint', 'nexus:module-start', 'nexus:loading-painted'],
    ['loading-to-physics-module', 'nexus:loading-painted', 'nexus:physics-module-loaded'],
    ['physics-module-init', 'nexus:physics-module-loaded', 'nexus:physics-ready'],
    ['physics-to-webgl', 'nexus:physics-ready', 'nexus:webgl-ready'],
    ['city-build', 'nexus:webgl-ready', 'nexus:city-ready'],
    ['total-to-playable', 'nexus:module-start', 'nexus:playable'],
  ];
  for (const [name, start, end] of startupMeasures) {
    try { performance.measure('nexus:' + name, start, end); } catch { /* browser timing API unavailable */ }
  }
  console.info('[NEXUS RP startup ms]', performance.getEntriesByType('measure')
    .filter((entry) => entry.name.startsWith('nexus:'))
    .map((entry) => ({ stage: entry.name, ms: Math.round(entry.duration) })));
  updateHud();
  connectFromAndroidBridge();
  const requestedPanel = window.__NEXUS_INITIAL_PANEL;
  if (requestedPanel === 'style') openPanel('style');
  loadingMessage.textContent = 'Ready · entering NEXUS City';
  loading.classList.add('loaded');
  toast(`NEXUS City ready · ${city.buildingCount} original buildings generated`);
  rafId = requestAnimationFrame(frame);
}

if (!startupFailed) document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    window.cancelAnimationFrame(rafId);
    rafId = 0;
    saveProfile(profile);
    cityConnection.pause();
  } else if (rafId === 0) {
    lastTime = performance.now();
    cityConnection.resume();
    rafId = requestAnimationFrame(frame);
  }
});

window.addEventListener('beforeunload', () => {
  cityConnection.disconnect();
  saveProfile(profile);
  physics.free();
  renderer.dispose();
});
