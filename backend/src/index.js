import { createServer } from 'node:http';

const host = process.env.HOST || '0.0.0.0';
const port = Number(process.env.PORT || 8080);

// Public project directory only. Membership and permissions are not connected.
const organisations = [
  { id: 'government', name: 'NEXUS Government', category: 'government', type: 'job', qbxJobs: ['government'], setup: 'supplemental_qbox_job' },
  { id: 'doj', name: 'Department of Justice', category: 'government', type: 'job', qbxJobs: ['lawyer', 'judge'], setup: 'existing_qbox_jobs_require_customisation' },
  { id: 'fib', name: 'Federal Investigation Bureau', category: 'public_service', type: 'job', qbxJobs: ['fib'], setup: 'supplemental_qbox_job' },
  { id: 'lspd', name: 'Los Santos Police Department', category: 'public_service', type: 'job', qbxJobs: ['police'], setup: 'existing_qbox_job_requires_nexus_configuration' },
  { id: 'ems', name: 'Emergency Medical Services', category: 'public_service', type: 'job', qbxJobs: ['ambulance'], setup: 'existing_qbox_job_requires_nexus_configuration' },
  { id: 'army', name: 'NEXUS Defence Service', category: 'public_service', type: 'job', qbxJobs: ['army'], setup: 'supplemental_qbox_job' },
  { id: 'mechanic', name: 'Mechanic Service', category: 'business', type: 'job', qbxJobs: ['mechanic'], setup: 'existing_qbox_job_requires_nexus_configuration' },
  { id: 'taxi', name: 'Taxi Service', category: 'business', type: 'job', qbxJobs: ['taxi'], setup: 'existing_qbox_job_requires_nexus_configuration' },
  { id: 'news', name: 'NEXUS News Network', category: 'business', type: 'job', qbxJobs: ['reporter'], setup: 'existing_qbox_job_requires_nexus_configuration' },
  { id: 'real_estate', name: 'Real Estate Agency', category: 'business', type: 'job', qbxJobs: ['realestate'], setup: 'existing_qbox_job_requires_nexus_configuration' },
  { id: 'dealership', name: 'Vehicle Dealership', category: 'business', type: 'job', qbxJobs: ['cardealer'], setup: 'existing_qbox_job_requires_nexus_configuration' },
  { id: 'bank', name: 'NEXUS City Bank', category: 'business', type: 'job', qbxJobs: ['bank'], setup: 'supplemental_qbox_job' },
  { id: 'restaurants', name: 'NEXUS Restaurants', category: 'business', type: 'job', qbxJobs: ['restaurant'], setup: 'supplemental_qbox_job' },
  { id: 'mafia_family', name: 'NEXUS Family', category: 'fictional_crew', type: 'gang', qbxGangs: ['nexus_mafia'], setup: 'supplemental_qbox_gang' },
  { id: 'street_crew', name: 'NEXUS Street Crew', category: 'fictional_crew', type: 'gang', qbxGangs: ['nexus_streetcrew'], setup: 'supplemental_qbox_gang' },
  { id: 'racing_club', name: 'NEXUS Racing Club', category: 'fictional_crew', type: 'gang', qbxGangs: ['nexus_racingclub'], setup: 'supplemental_qbox_gang' },
  { id: 'civilian', name: 'Civilian', category: 'civilian', type: 'job', qbxJobs: ['unemployed'], setup: 'existing_qbox_default' }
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
      version: '0.2.0',
      mode: 'starter'
    });
  }


  if (request.method === 'GET' && url.pathname === '/v1/remote-play/status') {
    return sendJson(response, 200, {
      service: 'nexus-remote-play',
      ready: false,
      phase: 'foundation',
      world: 'shared-fivem-qbox',
      mobileMode: 'remote-play-client',
      blockers: [
        'Authenticated account and entitlement service',
        'Windows GPU host pool and isolated session agent',
        'Session broker and short-lived pairing tokens',
        'Low-latency WebRTC video/audio transport',
        'Secure touch/controller input bridge',
        'End-to-end session cleanup and monitoring'
      ],
      message: 'The NEXUS app can check service status, but live gameplay sessions are not available yet.'
    });
  }

  if (request.method === 'GET' && url.pathname === '/v1/organisations') {
    return sendJson(response, 200, {
      items: organisations,
      count: organisations.length,
      status: 'project_catalogue',
      note: 'These are planned NEXUS organisations and Qbox mappings. This endpoint does not report live membership or prove that a Qbox server is deployed.'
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
