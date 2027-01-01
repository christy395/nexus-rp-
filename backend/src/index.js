import { createServer } from 'node:http';
import { randomBytes, scrypt as scryptCallback, timingSafeEqual, createHmac } from 'node:crypto';
import { promisify } from 'node:util';
import pg from 'pg';

const { Pool } = pg;
const scrypt = promisify(scryptCallback);
const host = process.env.HOST || '0.0.0.0';
const port = Number(process.env.PORT || 8080);
const tokenSecret = process.env.AUTH_TOKEN_SECRET || '';
const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      max: Number(process.env.DB_POOL_SIZE || 10),
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 8_000,
    })
  : null;

const organisations = [
  { id: 'city-administration', name: 'NEXUS City Administration', category: 'civic' },
  { id: 'community-council', name: 'Community Council', category: 'civic' },
  { id: 'medical-wellbeing', name: 'Medical and Wellbeing Service', category: 'public-service' },
  { id: 'fire-rescue', name: 'Fire and Rescue Service', category: 'public-service' },
  { id: 'community-safety', name: 'Community Safety Office', category: 'community' },
  { id: 'parks-recreation', name: 'Parks and Recreation', category: 'community' },
  { id: 'public-transport', name: 'Public Transport', category: 'transport' },
  { id: 'taxi-mobility', name: 'Taxi and Mobility Service', category: 'transport' },
  { id: 'vehicle-maintenance', name: 'Vehicle Maintenance', category: 'business' },
  { id: 'delivery-logistics', name: 'Delivery and Logistics', category: 'business' },
  { id: 'university', name: 'NEXUS University', category: 'education' },
  { id: 'news-network', name: 'NEXUS News Network', category: 'media' },
  { id: 'retail-markets', name: 'Retail and Markets', category: 'business' },
  { id: 'hospitality', name: 'Restaurants and Hospitality', category: 'business' },
  { id: 'housing-property', name: 'Housing and Property Office', category: 'civic' },
  { id: 'player-businesses', name: 'Player Businesses', category: 'business' },
  { id: 'independent-civilian', name: 'Independent Civilian', category: 'civilian' },
];

class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function sendJson(response, statusCode, body) {
  response.writeHead(statusCode, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'no-referrer',
  });
  response.end(JSON.stringify(body));
}

async function readJsonBody(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 16 * 1024) {
      throw new HttpError(413, 'request_too_large', 'The request is too large.');
    }
    chunks.push(chunk);
  }
  try {
    const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('Invalid object');
    return body;
  } catch {
    throw new HttpError(400, 'invalid_json', 'Send a valid JSON object.');
  }
}

let schemaPromise;
async function ensureDatabase() {
  if (tokenSecret.length < 32) {
    throw new HttpError(503, 'auth_not_configured', 'Account service is not configured yet. The server administrator must set AUTH_TOKEN_SECRET to a random value of at least 32 characters.');
  }
  if (!pool) {
    throw new HttpError(503, 'database_not_configured', 'Account service is not configured yet. The NEXUS server administrator must add DATABASE_URL.');
  }
  if (!schemaPromise) {
    schemaPromise = pool.query(
      'CREATE TABLE IF NOT EXISTS nexus_accounts (' +
      'id BIGSERIAL PRIMARY KEY, ' +
      'username VARCHAR(20) NOT NULL, ' +
      'display_name VARCHAR(32) NOT NULL, ' +
      'email VARCHAR(254) NOT NULL, ' +
      'password_hash TEXT NOT NULL, ' +
      'created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), ' +
      'updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()' +
      '); ' +
      'CREATE UNIQUE INDEX IF NOT EXISTS nexus_accounts_username_lower ON nexus_accounts (LOWER(username)); ' +
      'CREATE UNIQUE INDEX IF NOT EXISTS nexus_accounts_email_lower ON nexus_accounts (LOWER(email));'
    ).catch((error) => {
      schemaPromise = undefined;
      throw error;
    });
  }
  await schemaPromise;
}

function cleanAccount(row) {
  return {
    id: String(row.id),
    username: row.username,
    displayName: row.display_name,
    email: row.email,
    createdAt: row.created_at,
  };
}

function validateRegistration(input) {
  const username = String(input.username || '').trim();
  const displayName = String(input.displayName || '').trim();
  const email = String(input.email || '').trim().toLowerCase();
  const password = String(input.password || '');

  if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) {
    throw new HttpError(400, 'invalid_username', 'Username must be 3–20 characters and use only letters, numbers or underscores.');
  }
  if (displayName.length < 2 || displayName.length > 32) {
    throw new HttpError(400, 'invalid_display_name', 'Display name must be between 2 and 32 characters.');
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new HttpError(400, 'invalid_email', 'Enter a valid email address.');
  }
  if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    throw new HttpError(400, 'invalid_password', 'Password must be at least 8 characters and no more than 72 bytes.');
  }
  return { username, displayName, email, password };
}

async function hashPassword(password) {
  const salt = randomBytes(16);
  const derived = await scrypt(password, salt, 64, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  return salt.toString('hex') + ':' + derived.toString('hex');
}

async function verifyPassword(password, stored) {
  const [saltHex, hashHex] = String(stored || '').split(':');
  if (!/^[a-f0-9]{32}$/i.test(saltHex || '') || !/^[a-f0-9]{128}$/i.test(hashHex || '')) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = await scrypt(password, Buffer.from(saltHex, 'hex'), expected.length, {
    N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024,
  });
  return timingSafeEqual(expected, actual);
}

function base64url(value) {
  return Buffer.from(value).toString('base64url');
}

function issueToken(row) {
  if (tokenSecret.length < 32) {
    throw new HttpError(503, 'auth_not_configured', 'Account service is not configured yet. The server administrator must set AUTH_TOKEN_SECRET to a random value of at least 32 characters.');
  }
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = base64url(JSON.stringify({
    sub: String(row.id),
    username: row.username,
    iat: now,
    exp: now + 60 * 60 * 24 * 30,
  }));
  const unsigned = header + '.' + payload;
  const signature = createHmac('sha256', tokenSecret).update(unsigned).digest('base64url');
  return unsigned + '.' + signature;
}

function authenticate(request) {
  const authorization = String(request.headers.authorization || '');
  const match = authorization.match(/^Bearer ([A-Za-z0-9_.-]+)$/);
  if (!match || tokenSecret.length < 32) {
    throw new HttpError(401, 'unauthorized', 'Sign in to continue.');
  }
  const parts = match[1].split('.');
  if (parts.length !== 3) throw new HttpError(401, 'unauthorized', 'Your session is invalid. Sign in again.');
  const unsigned = parts[0] + '.' + parts[1];
  const expected = createHmac('sha256', tokenSecret).update(unsigned).digest();
  let supplied;
  let payload;
  try {
    supplied = Buffer.from(parts[2], 'base64url');
    payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
  } catch {
    throw new HttpError(401, 'unauthorized', 'Your session is invalid. Sign in again.');
  }
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected) || !payload.sub || payload.exp <= Math.floor(Date.now() / 1000)) {
    throw new HttpError(401, 'unauthorized', 'Your session has expired. Sign in again.');
  }
  return payload;
}

const attempts = new Map();
function enforceRateLimit(request, key) {
  const forwarded = process.env.TRUST_PROXY === 'true'
    ? String(request.headers['x-forwarded-for'] || '').split(',')[0].trim()
    : '';
  const ip = forwarded || request.socket.remoteAddress || 'unknown';
  const mapKey = key + ':' + ip;
  const now = Date.now();
  const current = attempts.get(mapKey) || { count: 0, resetAt: now + 15 * 60 * 1000 };
  if (current.resetAt <= now) {
    current.count = 0;
    current.resetAt = now + 15 * 60 * 1000;
  }
  current.count += 1;
  attempts.set(mapKey, current);
  if (current.count > 10) {
    throw new HttpError(429, 'rate_limited', 'Too many attempts. Please try again later.');
  }
}

async function register(request, response) {
  enforceRateLimit(request, 'register');
  const input = validateRegistration(await readJsonBody(request));
  await ensureDatabase();
  const passwordHash = await hashPassword(input.password);
  try {
    const result = await pool.query(
      'INSERT INTO nexus_accounts (username, display_name, email, password_hash) ' +
      'VALUES ($1, $2, $3, $4) ' +
      'RETURNING id, username, display_name, email, created_at',
      [input.username, input.displayName, input.email, passwordHash],
    );
    const user = cleanAccount(result.rows[0]);
    return sendJson(response, 201, { token: issueToken(result.rows[0]), user });
  } catch (error) {
    if (error.code === '23505') {
      throw new HttpError(409, 'account_conflict', 'That username or email is already registered.');
    }
    throw error;
  }
}

async function login(request, response) {
  enforceRateLimit(request, 'login');
  const input = await readJsonBody(request);
  const identifier = String(input.identifier || '').trim();
  const password = String(input.password || '');
  if (identifier.length < 3 || identifier.length > 254 || password.length < 1 || Buffer.byteLength(password, 'utf8') > 72) {
    throw new HttpError(400, 'invalid_credentials', 'Enter your username or email and password.');
  }
  await ensureDatabase();
  const result = await pool.query(
    'SELECT id, username, display_name, email, password_hash, created_at ' +
    'FROM nexus_accounts WHERE LOWER(username) = LOWER($1) OR LOWER(email) = LOWER($1) LIMIT 1',
    [identifier],
  );
  const row = result.rows[0];
  const valid = row ? await verifyPassword(password, row.password_hash) : false;
  if (!valid) throw new HttpError(401, 'invalid_credentials', 'Username/email or password is incorrect.');
  return sendJson(response, 200, { token: issueToken(row), user: cleanAccount(row) });
}

async function currentAccount(request, response) {
  const session = authenticate(request);
  await ensureDatabase();
  const result = await pool.query(
    'SELECT id, username, display_name, email, created_at FROM nexus_accounts WHERE id = $1',
    [session.sub],
  );
  if (!result.rows[0]) throw new HttpError(401, 'unauthorized', 'This account no longer exists.');
  return sendJson(response, 200, { user: cleanAccount(result.rows[0]) });
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url || '/', 'http://localhost');

  if (request.method === 'OPTIONS') {
    response.writeHead(204, {
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'GET, POST, OPTIONS',
      'access-control-allow-headers': 'Content-Type, Authorization',
    });
    return response.end();
  }

  if (request.method === 'GET' && url.pathname === '/health') {
    return sendJson(response, 200, {
      ok: true,
      service: 'nexus-rp-api',
      version: '1.1.0',
      mode: 'account-api',
      accountsConfigured: Boolean(pool && tokenSecret.length >= 32),
    });
  }

  try {
    if (request.method === 'POST' && url.pathname === '/v1/auth/register') return await register(request, response);
    if (request.method === 'POST' && url.pathname === '/v1/auth/login') return await login(request, response);
    if (request.method === 'GET' && url.pathname === '/v1/auth/me') return await currentAccount(request, response);

    if (request.method === 'GET' && url.pathname === '/v1/organisations') {
      return sendJson(response, 200, {
        items: organisations,
        count: organisations.length,
        status: 'project_catalogue',
        note: 'Planned NEXUS organisations only. This endpoint does not report live membership or prove that game services are deployed.',
      });
    }

    return sendJson(response, 404, { error: 'not_found', message: 'Endpoint not found.' });
  } catch (error) {
    if (error instanceof HttpError) {
      return sendJson(response, error.status, { error: error.code, message: error.message });
    }
    console.error('NEXUS API request failed:', error?.message || error);
    return sendJson(response, 500, { error: 'internal_error', message: 'The server could not complete that request.' });
  }
});

server.listen(port, host, () => {
  console.log('NEXUS RP API listening on http://' + host + ':' + port);
  if (!pool) console.warn('DATABASE_URL is not configured; account endpoints will return 503.');
  if (tokenSecret.length < 32) console.warn('AUTH_TOKEN_SECRET must contain at least 32 characters; sign-in is disabled.');
});

function shutdown() {
  server.close(() => {
    pool?.end().finally(() => process.exit(0));
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
