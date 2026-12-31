import { createServer } from 'node:http';

const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT || 8080);

// Planned catalogue only. This endpoint is not live membership or a playable game server.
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
  { id: 'independent-civilian', name: 'Independent Civilian', category: 'civilian' }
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
      version: '1.0.0',
      mode: 'starter'
    });
  }

  if (request.method === 'GET' && url.pathname === '/v1/organisations') {
    return sendJson(response, 200, {
      items: organisations,
      count: organisations.length,
      status: 'project_catalogue',
      note: 'Planned NEXUS organisations only. This endpoint does not report live membership or prove that game services are deployed.'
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
