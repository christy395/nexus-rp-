import * as THREE from 'three';
import type { World as PhysicsWorld } from '@dimforge/rapier3d-compat';
import { Random } from '../engine/Random';

export interface CityPoint {
  id: string;
  name: string;
  kind: 'career' | 'home' | 'business' | 'transport' | 'community' | 'education' | 'family';
  x: number;
  z: number;
  color: number;
  description: string;
}

type RapierApi = typeof import('@dimforge/rapier3d-compat').default;

export interface CityBuild {
  points: CityPoint[];
  buildingCount: number;
}

const POINTS: CityPoint[] = [
  { id: 'career-centre', name: 'Career Centre', kind: 'career', x: 5, z: -34, color: 0x65d9ff, description: 'Explore civilian careers and work shifts.' },
  { id: 'city-hall', name: 'City Hall', kind: 'community', x: -8, z: -34, color: 0x8dd6b1, description: 'Community services and city information.' },
  { id: 'family-registrar', name: 'Government House · Family Registrar', kind: 'family', x: 78.5, z: 61.5, color: 0xf0c878, description: 'Speak to the family registrar to create or manage a family.' },
  { id: 'property-office', name: 'Property Office', kind: 'home', x: 42, z: 1, color: 0xffc875, description: 'Browse homes and neighbourhoods.' },
  { id: 'market-square', name: 'Market Square', kind: 'business', x: -42, z: 1, color: 0xff9e79, description: 'Local shops and player businesses.' },
  { id: 'transit-hub', name: 'Transit Hub', kind: 'transport', x: 1, z: 43, color: 0x9cb4ff, description: 'Public transport and city routes.' },
  { id: 'community-park', name: 'Community Park', kind: 'community', x: 1, z: -78, color: 0x9fe08d, description: 'Parks, recreation and city events.' },
  { id: 'nexus-campus', name: 'NEXUS Campus', kind: 'education', x: 75, z: -51, color: 0xd7aaff, description: 'Learning, clubs and campus activities.' },
];

function addFixedBox(world: PhysicsWorld, rapier: RapierApi, x: number, y: number, z: number, hx: number, hy: number, hz: number): void {
  const body = world.createRigidBody(rapier.RigidBodyDesc.fixed().setTranslation(x, y, z));
  world.createCollider(rapier.ColliderDesc.cuboid(hx, hy, hz).setFriction(0.9), body);
}

const instanceMatrix = new THREE.Matrix4();
const instancePosition = new THREE.Vector3();
const instanceRotation = new THREE.Quaternion();
const instanceEuler = new THREE.Euler();
const instanceScale = new THREE.Vector3();
const instanceColor = new THREE.Color();

function nextCityFrame(): Promise<void> {
  // Yield to let progress text paint even when WebView throttles requestAnimationFrame.
  return new Promise((resolve) => window.setTimeout(resolve, 0));
}

function setInstance(mesh: THREE.InstancedMesh, index: number, x: number, y: number, z: number, sx: number, sy: number, sz: number, color: number, yaw = 0): void {
  instanceMatrix.compose(
    instancePosition.set(x, y, z),
    instanceRotation.setFromEuler(instanceEuler.set(0, yaw, 0)),
    instanceScale.set(sx, sy, sz),
  );
  mesh.setMatrixAt(index, instanceMatrix);
  mesh.setColorAt(index, instanceColor.set(color));
}

export async function buildCity(
  scene: THREE.Scene,
  physics: PhysicsWorld,
  rapier: RapierApi,
  options: { mobile?: boolean; onProgress?: (stage: string) => void } = {},
): Promise<CityBuild> {
  const mobile = options.mobile === true;
  const rng = Random.fromString('nexus-city-block-v1');
  options.onProgress?.('Preparing the city ground and road grid');
  await nextCityFrame();
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(520, 520),
    new THREE.MeshStandardMaterial({ color: 0x526653, roughness: 1 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.16;
  ground.receiveShadow = false;
  scene.add(ground);
  addFixedBox(physics, rapier, 0, -0.4, 0, 260, 0.2, 260);

  // A compact road grid. Instancing keeps the initial scene to a small number of draw calls.
  const roadGeometry = new THREE.BoxGeometry(1, 1, 1);
  const roadMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
  const roadCount = 22;
  const roads = new THREE.InstancedMesh(roadGeometry, roadMaterial, roadCount);
  roads.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  let ri = 0;
  for (let i = -5; i <= 5; i++) {
    const offset = i * 44;
    setInstance(roads, ri++, offset, -0.08, 0, 12, 0.12, 520, 0x27313d);
    setInstance(roads, ri++, 0, -0.08, offset, 520, 0.12, 12, 0x27313d);
  }
  roads.count = ri;
  roads.instanceMatrix.needsUpdate = true;
  scene.add(roads);

  const lineMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
  const lines = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), lineMaterial, 242);
  let li = 0;
  for (let i = -5; i <= 5; i++) {
    const offset = i * 44;
    for (let j = -5; j <= 5; j++) {
      const segment = j * 44;
      setInstance(lines, li++, segment, 0.0, offset, 5, 0.025, 0.22, 0xe9dba8);
      if (li < 242) setInstance(lines, li++, offset, 0.0, segment, 0.22, 0.025, 5, 0xe9dba8);
    }
  }
  lines.count = li;
  lines.instanceMatrix.needsUpdate = true;
  scene.add(lines);

  // Raised sidewalks make road edges readable while staying in two inexpensive instanced batches.
  const sidewalks = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.98 }),
    44,
  );
  let si = 0;
  for (let i = -5; i <= 5; i++) {
    const offset = i * 44;
    for (const side of [-1, 1]) {
      setInstance(sidewalks, si++, 0, 0.015, offset + side * 7.4, 520, 0.18, 2.5, 0x7b858c);
      setInstance(sidewalks, si++, offset + side * 7.4, 0.015, 0, 2.5, 0.18, 520, 0x7b858c);
    }
  }
  sidewalks.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  sidewalks.instanceMatrix.needsUpdate = true;
  scene.add(sidewalks);
  options.onProgress?.('Roads and neighbourhood streets ready');
  await nextCityFrame();

  // Decorative streetlights mark the main junctions. Emissive heads avoid costly real-time point lights.
  const lampPositions: Array<[number, number]> = [];
  const lampGridStep = mobile ? 4 : 2;
  for (let gx = -4; gx <= 4; gx += lampGridStep) {
    for (let gz = -4; gz <= 4; gz += lampGridStep) lampPositions.push([gx * 44 + 8.6, gz * 44 + 8.6]);
  }
  const lampPosts = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.09, 0.15, 5.4, 6),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, metalness: 0.5 }),
    lampPositions.length,
  );
  const lampHeads = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.62, 0.25, 0.48),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffbd69, emissiveIntensity: 0.32, roughness: 0.4 }),
    lampPositions.length,
  );
  lampPositions.forEach(([x, z], index) => {
    setInstance(lampPosts, index, x, 2.7, z, 1, 1, 1, 0x3d4852);
    setInstance(lampHeads, index, x, 5.38, z, 1, 1, 1, 0xffdca1);
  });
  lampPosts.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  lampHeads.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  lampPosts.instanceMatrix.needsUpdate = true;
  lampHeads.instanceMatrix.needsUpdate = true;
  scene.add(lampPosts, lampHeads);
  options.onProgress?.('Street lighting ready · generating buildings');
  await nextCityFrame();

  // Original generated city blocks: low-poly buildings, varied heights and a small material palette.
  const buildingCount = mobile ? 28 : 54;
  const buildingMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86, metalness: 0.04 });
  const buildings = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), buildingMaterial, buildingCount);
  buildings.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  let bi = 0;
  const palette = [0x778a9c, 0x9b8e82, 0x6f879d, 0xa58f79, 0x728f88, 0x8b8298, 0xb0a08b];
  const buildingRecords: Array<{ x: number; z: number; width: number; depth: number; height: number; yaw: number }> = [];
  for (let gx = -4; gx <= 4 && bi < buildingCount; gx++) {
    for (let gz = -4; gz <= 4 && bi < buildingCount; gz++) {
      if (Math.abs(gx) < 1 && Math.abs(gz) < 1) continue;
      if (rng.chance(0.18)) continue;
      const x = gx * 44 + 22 + rng.range(-3, 3);
      const z = gz * 44 + 22 + rng.range(-3, 3);
      if (Math.hypot(x - 78.5, z - 80) < 26) continue;
      if (Math.abs(x) < 18 && Math.abs(z) < 18) continue;
      const width = rng.range(12, 20);
      const depth = rng.range(11, 19);
      const height = rng.range(9, 34);
      const color = rng.pick(palette);
      const yaw = rng.range(-0.04, 0.04);
      setInstance(buildings, bi, x, height / 2, z, width, height, depth, color, yaw);
      buildingRecords.push({ x, z, width, depth, height, yaw });
      addFixedBox(physics, rapier, x, height / 2, z, width / 2, height / 2, depth / 2);
      bi++;
      if (mobile && bi % 5 === 0) {
        options.onProgress?.(`Placing buildings · ${bi}/${buildingCount}`);
        await nextCityFrame();
      }
    }
  }
  buildings.count = bi;
  buildings.instanceMatrix.needsUpdate = true;
  scene.add(buildings);

  options.onProgress?.(`${bi} building shells ready · preparing windows`);
  await nextCityFrame();

  // One instanced window batch adds facade depth without creating thousands of scene objects.
  const windowSpecs: Array<{ x: number; y: number; z: number; yaw: number; color: number }> = [];
  const addWindow = (building: typeof buildingRecords[number], localX: number, localZ: number, y: number, yaw: number): void => {
    if (windowSpecs.length >= (mobile ? 720 : 2600)) return;
    const c = Math.cos(building.yaw);
    const s = Math.sin(building.yaw);
    windowSpecs.push({
      x: building.x + c * localX + s * localZ,
      y,
      z: building.z - s * localX + c * localZ,
      yaw,
      color: rng.pick([0x8ab7ca, 0x5e8399, 0xb7c7ca, 0xe7c18a]),
    });
  };
  for (let buildingIndex = 0; buildingIndex < buildingRecords.length; buildingIndex++) {
    const building = buildingRecords[buildingIndex];
    if (!building) continue;
    const rows = Math.min(4, Math.max(2, Math.floor(building.height / 6)));
    const frontColumns = Math.min(4, Math.max(2, Math.floor(building.width / 5)));
    const sideColumns = Math.min(3, Math.max(2, Math.floor(building.depth / 6)));
    for (let row = 0; row < rows; row++) {
      const y = 2.1 + row * 4.8;
      if (y > building.height - 1.2) continue;
      for (let column = 0; column < frontColumns; column++) {
        const localX = -building.width / 2 + ((column + 1) * building.width) / (frontColumns + 1);
        addWindow(building, localX, -building.depth / 2 - 0.08, y, building.yaw);
        addWindow(building, localX, building.depth / 2 + 0.08, y, building.yaw);
      }
      for (let column = 0; column < sideColumns; column++) {
        const localZ = -building.depth / 2 + ((column + 1) * building.depth) / (sideColumns + 1);
        addWindow(building, -building.width / 2 - 0.08, localZ, y, building.yaw + Math.PI / 2);
        addWindow(building, building.width / 2 + 0.08, localZ, y, building.yaw + Math.PI / 2);
      }
    }
    if (mobile && (buildingIndex + 1) % 4 === 0) {
      options.onProgress?.(`Adding building windows · ${buildingIndex + 1}/${buildingRecords.length}`);
      await nextCityFrame();
    }
  }
  const windows = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 1, 0.12),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.28, metalness: 0.16, emissive: 0x142431, emissiveIntensity: 0.12 }),
    windowSpecs.length,
  );
  windowSpecs.forEach((spec, index) => setInstance(windows, index, spec.x, spec.y, spec.z, 1.45, 1.65, 1, spec.color, spec.yaw));
  windows.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  windows.instanceMatrix.needsUpdate = true;
  scene.add(windows);

  const roofCaps = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.94 }),
    buildingRecords.length,
  );
  buildingRecords.forEach((building, index) => {
    setInstance(roofCaps, index, building.x, building.height + 0.32, building.z, building.width + 0.7, 0.65, building.depth + 0.7, 0x48545e, building.yaw);
  });
  roofCaps.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  roofCaps.instanceMatrix.needsUpdate = true;
  scene.add(roofCaps);
  options.onProgress?.(`${bi} buildings and ${windowSpecs.length} windows ready · adding city details`);
  await nextCityFrame();

  options.onProgress?.('Adding parks and greenery');
  // Park trees are also instanced; they have no per-frame update work.
  const treePositions: Array<[number, number, number]> = [];
  for (let i = 0; i < (mobile ? 12 : 24); i++) treePositions.push([rng.range(-21, 21), 0, rng.range(-98, -58)]);
  const trunks = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.55, 0.7, 4, 6),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }),
    treePositions.length,
  );
  const crowns = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(2.6, 0),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }),
    treePositions.length,
  );
  treePositions.forEach(([x, , z], i) => {
    setInstance(trunks, i, x, 2, z, 1, 1, 1, 0x74513d);
    setInstance(crowns, i, x, 5.1, z, 1, 1, 1, rng.pick([0x3c8e61, 0x4b9b6b, 0x579b60]));
  });
  trunks.instanceMatrix.needsUpdate = true;
  crowns.instanceMatrix.needsUpdate = true;
  scene.add(trunks, crowns);
  options.onProgress?.('Parks and green spaces ready');
  await nextCityFrame();

  // A simple public square and a few benches.
  const plaza = new THREE.Mesh(
    new THREE.BoxGeometry(45, 0.18, 45),
    new THREE.MeshStandardMaterial({ color: 0xbab39a, roughness: 1 }),
  );
  plaza.position.set(0, -0.03, 0);
  scene.add(plaza);

  const fountainBase = new THREE.Mesh(
    new THREE.CylinderGeometry(3.9, 4.2, 0.48, 24),
    new THREE.MeshStandardMaterial({ color: 0x697d8c, roughness: 0.62, metalness: 0.22 }),
  );
  fountainBase.position.set(0, 0.31, 0);
  const fountainWater = new THREE.Mesh(
    new THREE.CylinderGeometry(3.25, 3.25, 0.08, 24),
    new THREE.MeshStandardMaterial({ color: 0x3c9cb2, roughness: 0.2, metalness: 0.35, emissive: 0x123a4a, emissiveIntensity: 0.2 }),
  );
  fountainWater.position.set(0, 0.59, 0);
  const fountainColumn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25, 0.42, 1.0, 10),
    new THREE.MeshStandardMaterial({ color: 0xc5cbd0, roughness: 0.42, metalness: 0.3 }),
  );
  fountainColumn.position.set(0, 0.98, 0);
  scene.add(fountainBase, fountainWater, fountainColumn);

  const benchGeometry = new THREE.BoxGeometry(4, 0.55, 0.8);
  const benchMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
  const benches = new THREE.InstancedMesh(benchGeometry, benchMaterial, 8);
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    setInstance(benches, i, Math.cos(angle) * 15, 0.32, Math.sin(angle) * 15, 1, 1, 1, 0x6d5948, angle);
  }
  benches.instanceMatrix.needsUpdate = true;
  scene.add(benches);


  // Original Government House landmark and family registrar approach.
  const governmentHouse = new THREE.Group();
  const governmentBody = new THREE.Mesh(
    new THREE.BoxGeometry(30, 15, 18),
    new THREE.MeshStandardMaterial({ color: 0xb6bec4, roughness: 0.82 }),
  );
  governmentBody.position.set(78.5, 7.5, 80);
  const governmentRoof = new THREE.Mesh(
    new THREE.BoxGeometry(32, 1, 20),
    new THREE.MeshStandardMaterial({ color: 0x445361, roughness: 0.68, metalness: 0.12 }),
  );
  governmentRoof.position.set(78.5, 15.5, 80);
  governmentHouse.add(governmentBody, governmentRoof);
  const governmentPillarGeometry = new THREE.CylinderGeometry(0.42, 0.5, 8, 8);
  const governmentPillarMaterial = new THREE.MeshStandardMaterial({ color: 0xd8d7cb, roughness: 0.75 });
  for (const x of [68, 73, 78, 83, 88]) {
    const pillar = new THREE.Mesh(governmentPillarGeometry, governmentPillarMaterial);
    pillar.position.set(x, 4, 70.8);
    governmentHouse.add(pillar);
  }
  scene.add(governmentHouse);
  addFixedBox(physics, rapier, 78.5, 7.5, 80, 15, 7.5, 9);
  addFixedBox(physics, rapier, 78.5, 0.3, 68, 5.5, 0.3, 2.5);
  addFixedBox(physics, rapier, 78.5, 0.16, 65.2, 5.5, 0.16, 1.5);

  const registrarNpc = new THREE.Group();
  const registrarTorso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.34, 0.78, 3, 7),
    new THREE.MeshStandardMaterial({ color: 0x315d78, roughness: 0.9 }),
  );
  registrarTorso.position.y = 1.0;
  const registrarHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.23, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xc99b78, roughness: 0.95 }),
  );
  registrarHead.position.y = 1.7;
  registrarNpc.add(registrarTorso, registrarHead);
  registrarNpc.position.set(78.5, 0, 63.8);
  scene.add(registrarNpc);

  // Public service and business markers.
  const markerGeometry = new THREE.CylinderGeometry(0.65, 0.9, 0.35, 8);
  const markerTopGeometry = new THREE.TorusGeometry(0.9, 0.08, 5, 18);
  const points = POINTS.map((point) => {
    const marker = new THREE.Mesh(markerGeometry, new THREE.MeshStandardMaterial({ color: point.color, emissive: point.color, emissiveIntensity: 0.18 }));
    marker.position.set(point.x, 0.3, point.z);
    const ring = new THREE.Mesh(markerTopGeometry, new THREE.MeshStandardMaterial({ color: point.color, emissive: point.color, emissiveIntensity: 0.22 }));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(point.x, 0.56, point.z);
    scene.add(marker, ring);
    return point;
  });

  options.onProgress?.('City services and landmarks ready');
  await nextCityFrame();
  return { points, buildingCount: bi };
}
