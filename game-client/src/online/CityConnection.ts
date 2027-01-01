export interface CityPlayerState {
  id: string;
  name: string;
  x: number;
  z: number;
  heading: number;
  speed: number;
  mode: 'car' | 'walk' | 'bike' | 'scooter';
  running: boolean;
}

export type CityConnectionStatus = 'offline' | 'connecting' | 'online' | 'error';

export interface CityConnectionCallbacks {
  onStatus: (status: CityConnectionStatus, message?: string) => void;
  onSnapshot: (players: CityPlayerState[], online: number) => void;
  onWelcome: (character: { id: string; name: string; level: number; cash: number }) => void;
}

const API_BASE = 'https://nexus-rp-api.christygijo82.workers.dev';
const SOCKET_URL = 'wss://nexus-rp-api.christygijo82.workers.dev/realtime';

function asPlayer(value: unknown): CityPlayerState | null {
  if (!value || typeof value !== 'object') return null;
  const row = value as Record<string, unknown>;
  const x = Number(row.x);
  const z = Number(row.z);
  const heading = Number(row.heading);
  const speed = Number(row.speed);
  const mode = row.mode;
  if (
    typeof row.id !== 'string' ||
    typeof row.name !== 'string' ||
    ![x, z, heading, speed].every(Number.isFinite) ||
    !['car', 'walk', 'bike', 'scooter'].includes(String(mode))
  ) return null;
  return {
    id: row.id,
    name: row.name.slice(0, 32),
    x,
    z,
    heading,
    speed,
    mode: mode as CityPlayerState['mode'],
    running: row.running === true,
  };
}

export class CityConnection {
  private socket: WebSocket | null = null;
  private token = '';
  private reconnectTimer = 0;
  private reconnectAttempt = 0;
  private manuallyClosed = false;
  private lastPositionAt = 0;

  constructor(private readonly callbacks: CityConnectionCallbacks) {}

  async connect(token: string): Promise<void> {
    const cleanToken = token.trim();
    if (!cleanToken) {
      this.callbacks.onStatus('offline', 'Sign in from the NEXUS launcher to join the online city.');
      return;
    }
    const activeSocket = this.socket;
    if (cleanToken === this.token && activeSocket && activeSocket.readyState <= WebSocket.OPEN) return;

    this.disconnect();
    this.manuallyClosed = false;
    this.token = cleanToken;
    this.callbacks.onStatus('connecting', 'Checking your NEXUS account…');

    try {
      const response = await fetch(`${API_BASE}/api/me`, {
        headers: { authorization: `Bearer ${cleanToken}`, accept: 'application/json' },
        cache: 'no-store',
      });
      const data = await response.json() as {
        error?: string;
        character?: { id?: string; name?: string; level?: number; cash?: number } | null;
      };
      if (!response.ok) throw new Error(data.error || 'Could not validate the NEXUS account.');
      if (!data.character?.id) {
        throw new Error('Create a character in the NEXUS account screen before joining the online city.');
      }
      this.callbacks.onStatus('connecting', 'Connecting to NEXUS City…');
      this.openSocket(cleanToken);
    } catch (error) {
      this.callbacks.onStatus('error', error instanceof Error ? error.message : 'Could not connect to NEXUS City.');
    }
  }

  private openSocket(token: string): void {
    const socket = new WebSocket(SOCKET_URL);
    this.socket = socket;

    socket.addEventListener('open', () => {
      if (this.socket !== socket) return;
      socket.send(JSON.stringify({ type: 'auth', token }));
    });

    socket.addEventListener('message', (event: MessageEvent<string>) => {
      if (this.socket !== socket || typeof event.data !== 'string' || event.data.length > 16000) return;
      let message: Record<string, unknown>;
      try {
        message = JSON.parse(event.data) as Record<string, unknown>;
      } catch {
        return;
      }

      if (message.type === 'welcome') {
        const character = message.character as Record<string, unknown> | undefined;
        if (character) {
          this.callbacks.onWelcome({
            id: String(character.id || ''),
            name: String(character.name || 'NEXUS Resident'),
            level: Number(character.level || 1),
            cash: Number(character.cash || 0),
          });
        }
        this.reconnectAttempt = 0;
        this.callbacks.onStatus('online', 'Connected to NEXUS City.');
      } else if (message.type === 'snapshot') {
        const rawPlayers = Array.isArray(message.players) ? message.players : [];
        const players = rawPlayers.map(asPlayer).filter((player): player is CityPlayerState => player !== null);
        this.callbacks.onSnapshot(players, Math.max(0, Number(message.online || 0)));
      } else if (message.type === 'error') {
        this.callbacks.onStatus('error', String(message.message || 'The NEXUS city session was rejected.'));
      }
    });

    socket.addEventListener('close', (event) => {
      if (this.socket !== socket) return;
      this.socket = null;
      if (this.manuallyClosed) return;
      if ([4001, 4003, 4401].includes(event.code)) {
        this.callbacks.onStatus('error', event.reason || 'The city session ended. Sign in again if needed.');
        return;
      }
      this.callbacks.onStatus('connecting', 'Connection lost · reconnecting…');
      const delay = Math.min(15000, 1000 * (2 ** this.reconnectAttempt));
      this.reconnectAttempt = Math.min(this.reconnectAttempt + 1, 4);
      this.reconnectTimer = window.setTimeout(() => this.openSocket(this.token), delay);
    });

    socket.addEventListener('error', () => {
      if (this.socket === socket) this.callbacks.onStatus('connecting', 'Network connection interrupted…');
    });
  }

  sendPosition(state: Omit<CityPlayerState, 'id' | 'name'>): void {
    const now = performance.now();
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN || now - this.lastPositionAt < 100) return;
    this.lastPositionAt = now;
    this.socket.send(JSON.stringify({ type: 'position', state }));
  }

  sendChat(text: string): void {
    const message = text.trim().slice(0, 160);
    if (!message || !this.socket || this.socket.readyState !== WebSocket.OPEN) return;
    this.socket.send(JSON.stringify({ type: 'chat', text: message }));
  }

  disconnect(): void {
    this.manuallyClosed = true;
    if (this.reconnectTimer) window.clearTimeout(this.reconnectTimer);
    this.reconnectTimer = 0;
    const socket = this.socket;
    this.socket = null;
    if (socket && socket.readyState < WebSocket.CLOSING) socket.close(1000, 'Leaving city');
    this.callbacks.onSnapshot([], 0);
    this.callbacks.onStatus('offline', 'Offline city preview.');
  }
}
