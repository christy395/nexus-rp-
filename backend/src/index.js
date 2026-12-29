import { createServer } from 'node:http';

const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT || 8080);

const organisations = [
  { id: 'government', name: 'Government', category: 'government', platform: ['pc', 'mobile'] },
  { id: 'doj', name: 'Department of Justice', category: 'government', platform: ['pc', 'mobile'] },
  { id: 'fib', name: 'Federal Investigation Bureau', category: 'public_service', platform: ['pc', 'mobile'] },
  { id: 'lspd', name: 'Los Santos Police Department', category: 'public_service', platform: ['pc', 'mobile'] },
  { id: 'ems', name: 'Emergency Medical Services', category: 'public_service', platform: ['pc', 'mobile'] },
  { id: 'army', name: 'Army', category: 'public_service', platform: ['pc', 'mobile'] },
  { id: 'mechanic', name: 'Mechanic Service', category: 'business', platform: ['pc', 'mobile'] },
  { id: 'taxi', name: 'Taxi Service', category: 'business', platform: ['pc', 'mobile'] },
  { id: 'news', name: 'News Organisation', category: 'business', platform: ['pc', 'mobile'] },
  { id: 'real_estate', name: 'Real Estate Agency', category: 'business', platform: ['pc', 'mobile'] },
  { id: 'dealership', name: 'Vehicle Dealership', category: 'business', platform: ['pc', 'mobile'] },
  { id: 'bank', name: 'Bank', category: 'business', platform: ['pc', 'mobile'] },
  { id: 'restaurants', name: 'Restaurant Group', category: 'business', platform: ['pc', 'mobile'] },
  { id: 'mafia_family', name: 'Mafia Family', category: 'fictional_crew', platform: ['pc', 'mobile'] },
  { id: 'street_crew', name: 'Street Crew', category: 'fictional_crew', platform: ['pc', 'mobile'] },
  { id: 'racing_club', name: 'Racing Club', category: 'fictional_crew', platform: ['pc', 'mobile'] },
  { id: 'civilian', name: 'Civilian', category: 'civilian', platform: ['pc', 'mobile'] }
];

function sendJson(response, statusCode, body) {
  response.writeHead(statusCode, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff'
  });
  response.end(JSON.stringify(body));
}

const server = createServer((request, response) => {
  const url = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`);

  if (request.method === 'GET' && url.pathname === '/health') {
    return sendJson(response, 200, {
      ok: true,
      service: 'nexus-rp-api',
      version: '0.1.0',
      mode: 'starter'
    });
  }

  if (request.method === 'GET' && url.pathname === '/v1/organisations') {
    return sendJson(response, 200, {
      items: organisations,
      count: organisations.length,
      note: 'Public starter directory; no live Qbox membership data is connected.'
    });
  }

  return sendJson(response, 404, { error: 'not_found' });
});

server.listen(port, host, () => {
  console.log(`NEXUS RP API listening on http://${host}:${port}`);
});

function shutdown() {
  server.close(() => process.exit(0));
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
