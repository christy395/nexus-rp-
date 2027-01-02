export interface CityPlayerState {
  id: string; name: string; x: number; z: number; heading: number; speed: number;
  mode: 'car' | 'walk' | 'bike' | 'scooter'; running: boolean;
}
export type CityConnectionStatus = 'offline' | 'connecting' | 'online' | 'error';
export interface CityConnectionCallbacks {
  onStatus: (status: CityConnectionStatus, message?: string) => void;
  onSnapshot: (players: CityPlayerState[], online: number) => void;
  onWelcome: (character: { id: string; name: string; level: number; cash: number }) => void;
}

const API_BASE = 'https://nexus-rp-api.christygijo82.workers.dev';
const SOCKET_URL = 'wss://nexus-rp-api.christygijo82.workers.dev/realtime';
const TIMEOUT_MS = 12000;

function asPlayer(value: unknown): CityPlayerState | null {
  if (!value || typeof value !== 'object') return null;
  const row = value as Record<string, unknown>;
  const [x, z, heading, speed] = [row.x, row.z, row.heading, row.speed].map(Number) as [number, number, number, number];
  if (typeof row.id !== 'string' || typeof row.name !== 'string' ||
      ![x, z, heading, speed].every(Number.isFinite) ||
      !['car', 'walk', 'bike', 'scooter'].includes(String(row.mode))) return null;
  return { id: row.id, name: row.name.slice(0, 32), x, z, heading, speed,
    mode: row.mode as CityPlayerState['mode'], running: row.running === true };
}

export class CityConnection {
  private socket: WebSocket | null = null;
  private token = '';
  private generation = 0;
  private busy = false;
  private paused = false;
  private retryTimer: ReturnType<typeof setTimeout> | undefined;
  private welcomeTimer: ReturnType<typeof setTimeout> | undefined;
  private attempt = 0;
  private lastPositionAt = 0;

  constructor(private readonly callbacks: CityConnectionCallbacks) {}

  async connect(token: string): Promise<void> {
    const clean = token.trim();
    if (!clean) { this.callbacks.onStatus('offline', 'Sign in from the NEXUS launcher.'); return; }
    if (clean === this.token && (this.busy || this.socket || this.retryTimer !== undefined)) return;
    this.stop();
    this.token = clean;
    this.paused = false;
    await this.start();
  }

  pause(): void {
    if (!this.token || this.paused) return;
    this.paused = true;
    this.stop();
    this.callbacks.onSnapshot([], 0);
    this.callbacks.onStatus('offline');
  }

  resume(): void {
    if (!this.paused) return;
    this.paused = false;
    if (this.token) void this.start();
  }

  private stop(): void {
    this.generation++;
    this.busy = false;
    clearTimeout(this.retryTimer);
    clearTimeout(this.welcomeTimer);
    this.retryTimer = undefined;
    this.welcomeTimer = undefined;
    const socket = this.socket;
    this.socket = null;
    socket?.close(1000, 'Leaving city');
  }

  private fail(message: string): void {
    this.stop();
    this.token = '';
    this.callbacks.onSnapshot([], 0);
    this.callbacks.onStatus('error', message);
  }

  private retry(): void {
    this.stop();
    this.callbacks.onSnapshot([], 0);
    this.callbacks.onStatus('connecting', 'Connection lost · reconnecting…');
    const delay = Math.min(15000, 1000 * 2 ** this.attempt);
    this.attempt = Math.min(this.attempt + 1, 4);
    this.retryTimer = setTimeout(() => { this.retryTimer = undefined; void this.start(); }, delay);
  }

  private async start(): Promise<void> {
    if (this.paused || !this.token) return;
    const generation = ++this.generation;
    this.busy = true;
    this.callbacks.onStatus('connecting', 'Checking your NEXUS account…');
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
    try {
      const response = await fetch(`${API_BASE}/api/me`, {
        headers: { authorization: `Bearer ${this.token}`, accept: 'application/json' },
        cache: 'no-store', signal: abort.signal,
      });
      if (generation !== this.generation) return;
      if (response.status === 401 || response.status === 404) { this.fail('Sign in again from the launcher.'); return; }
      if (!response.ok) throw new Error('Server unavailable');
      const data = await response.json() as { character?: { id?: string } | null };
      if (generation !== this.generation) return;
      if (!data.character?.id) { this.fail('Create a character in the account screen first.'); return; }
      this.busy = false;
      this.openSocket();
    } catch {
      if (generation === this.generation) this.retry();
    } finally {
      clearTimeout(timer);
    }
  }

  private openSocket(): void {
    let socket: WebSocket;
    try {
      socket = new WebSocket(SOCKET_URL);
    } catch {
      this.retry();
      return;
    }
    this.socket = socket;
    this.welcomeTimer = setTimeout(() => { if (this.socket === socket) this.retry(); }, TIMEOUT_MS);
    socket.addEventListener('open', () => {
      if (this.socket === socket) socket.send(JSON.stringify({ type: 'auth', token: this.token }));
    });
    socket.addEventListener('message', (event: MessageEvent) => {
      if (this.socket !== socket || typeof event.data !== 'string') return;
      let message: Record<string, unknown>;
      try { message = JSON.parse(event.data) as Record<string, unknown>; } catch { return; }
      if (message.type === 'welcome') {
        clearTimeout(this.welcomeTimer);
        this.welcomeTimer = undefined;
        this.attempt = 0;
        const c = (message.character ?? {}) as Record<string, unknown>;
        this.callbacks.onWelcome({ id: String(c.id ?? ''), name: String(c.name ?? 'Resident'),
          level: Number(c.level ?? 1), cash: Number(c.cash ?? 0) });
        this.callbacks.onStatus('online');
      } else if (message.type === 'snapshot' && Array.isArray(message.players)) {
        const players = message.players.map(asPlayer).filter((p): p is CityPlayerState => p !== null);
        this.callbacks.onSnapshot(players, Math.max(0, Number(message.online ?? 0)));
      } else if (message.type === 'error') {
        this.fail(String(message.message ?? 'The city session was rejected.'));
      }
    });
    socket.addEventListener('close', (event: CloseEvent) => {
      if (this.socket !== socket) return;
      this.socket = null;
      clearTimeout(this.welcomeTimer);
      this.welcomeTimer = undefined;
      if ([4001, 4003, 4401].includes(event.code)) this.fail(event.reason || 'The city session ended.');
      else this.retry();
    });
    socket.addEventListener('error', () => {
      if (this.socket === socket) socket.close();
    });
  }

  sendPosition(state: Omit<CityPlayerState, 'id' | 'name'>): void {
    const now = performance.now();
    if (this.socket?.readyState !== WebSocket.OPEN || now - this.lastPositionAt < 100) return;
    this.lastPositionAt = now;
    this.socket.send(JSON.stringify({ type: 'position', state }));
  }

  sendChat(text: string): void {
    const message = text.trim().slice(0, 160);
    if (message && this.socket?.readyState === WebSocket.OPEN) this.socket.send(JSON.stringify({ type: 'chat', text: message }));
  }

  disconnect(): void {
    this.stop();
    this.token = '';
    this.paused = false;
    this.callbacks.onSnapshot([], 0);
    this.callbacks.onStatus('offline', 'Offline city preview.');
  }
}
