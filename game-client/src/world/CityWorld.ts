import * as THREE from 'three';
import RAPIER, { type World as PhysicsWorld } from '@dimforge/rapier3d-compat';
import { Random } from '../engine/Random';

export interface CityPoint {
  id: string;
  name: string;
  kind: 'career' | 'home' | 'business' | 'transport' | 'community' | 'education';
  x: number;
  z: number;
  color: number;
  description: string;
}

export interface CityBuild {
  points: CityPoint[];
  buildingCount: number;
}

const POINTS: CityPoint[] = [
  { id: 'career-centre', name: 'Career Centre', kind: 'career', x: 5, z: -34, color: 0x65d9ff, description: 'Explore civilian careers and work shifts.' },
  { id: 'city-hall', name: 'City Hall', kind: 'community', x: -8, z: -34, color: 0x8dd6b1, description: 'Community services and city information.' },
  { id: 'property-office', name: 'Property Office', kind: 'home', x: 42, z: 1, color: 0xffc875, description: 'Browse homes and neighbourhoods.' },
  { id: 'market-square', name: 'Market Square', kind: 'business', x: -42, z: 1, color: 0xff9e79, description: 'Local shops and player businesses.' },
  { id: 'transit-hub', name: 'Transit Hub', kind: 'transport', x: 1, z: 43, color: 0x9cb4ff, description: 'Public transport and city routes.' },
  { id: 'community-park', name: 'Community Park', kind: 'community', x: 1, z: -78, color: 0x9fe08d, description: 'Parks, recreation and city events.' },
  { id: 'nexus-campus', name: 'NEXUS Campus', kind: 'education', x: 75, z: -51, color: 0xd7aaff, description: 'Learning, clubs and campus activities.' },
];

function addFixedBox(world: PhysicsWorld, x: number, y: number, z: number, hx: number, hy: number, hz: number): void {
  const body = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(x, y, z));
  world.createCollider(RAPIER.ColliderDesc.cuboid(hx, hy, hz).setFriction(0.9), body);
}

function setInstance(mesh: THREE.InstancedMesh, index: number, x: number, y: number, z: number, sx: number, sy: number, sz: number, color: number, yaw = 0): void {
  const matrix = new THREE.Matrix4();
  const position = new THREE.Vector3(x, y, z);
  const rotation = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0));
  const scale = new THREE.Vector3(sx, sy, sz);
  matrix.compose(position, rotation, scale);
  mesh.setMatrixAt(index, matrix);
  mesh.setColorAt(index, new THREE.Color(color));
}

export function buildCity(scene: THREE.Scene, physics: PhysicsWorld): CityBuild {
  const rng = Random.fromString('nexus-city-block-v1');
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(520, 520),
    new THREE.MeshStandardMaterial({ color: 0x526653, roughness: 1 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.16;
  ground.receiveShadow = false;
  scene.add(ground);
  addFixedBox(physics, 0, -0.4, 0, 260, 0.2, 260);

  // A compact road grid. Instancing keeps the initial scene to a small number of draw calls.
  const roadGeometry = new THREE.BoxGeometry(1, 1, 1);
  const roadMaterial = new THREE.MeshStandardMaterial({ color: 0x27313d, roughness: 0.95 });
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

  const lineMaterial = new THREE.MeshStandardMaterial({ color: 0xe9dba8, roughness: 0.9 });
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

  // Original generated city blocks: low-poly buildings, varied heights and a small material palette.
  const buildingCount = 54;
  const buildingMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86, metalness: 0.04 });
  const buildings = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), buildingMaterial, buildingCount);
  buildings.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  let bi = 0;
  const palette = [0x778a9c, 0x9b8e82, 0x6f879d, 0xa58f79, 0x728f88, 0x8b8298, 0xb0a08b];
  for (let gx = -4; gx <= 4 && bi < buildingCount; gx++) {
    for (let gz = -4; gz <= 4 && bi < buildingCount; gz++) {
      if (Math.abs(gx) < 1 && Math.abs(gz) < 1) continue;
      if (rng.chance(0.18)) continue;
      const x = gx * 44 + rng.range(-13, 13);
      const z = gz * 44 + rng.range(-13, 13);
      if (Math.abs(x) < 18 && Math.abs(z) < 18) continue;
      const width = rng.range(12, 20);
      const depth = rng.range(11, 19);
      const height = rng.range(9, 34);
      const color = rng.pick(palette);
      setInstance(buildings, bi, x, height / 2, z, width, height, depth, color, rng.range(-0.04, 0.04));
      if (bi < 30) addFixedBox(physics, x, height / 2, z, width / 2, height / 2, depth / 2);
      bi++;
    }
  }
  buildings.count = bi;
  buildings.instanceMatrix.needsUpdate = true;
  scene.add(buildings);

  // Park trees are also instanced; they have no per-frame update work.
  const treePositions: Array<[number, number, number]> = [];
  for (let i = 0; i < 24; i++) treePositions.push([rng.range(-21, 21), 0, rng.range(-98, -58)]);
  const trunks = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.55, 0.7, 4, 6),
    new THREE.MeshStandardMaterial({ color: 0x74513d, roughness: 1 }),
    treePositions.length,
  );
  const crowns = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(2.6, 0),
    new THREE.MeshStandardMaterial({ color: 0x3c8e61, roughness: 1 }),
    treePositions.length,
  );
  treePositions.forEach(([x, , z], i) => {
    setInstance(trunks, i, x, 2, z, 1, 1, 1, 0x74513d);
    setInstance(crowns, i, x, 5.1, z, 1, 1, 1, rng.pick([0x3c8e61, 0x4b9b6b, 0x579b60]));
  });
  trunks.instanceMatrix.needsUpdate = true;
  crowns.instanceMatrix.needsUpdate = true;
  scene.add(trunks, crowns);

  // A simple public square and a few benches.
  const plaza = new THREE.Mesh(
    new THREE.BoxGeometry(45, 0.18, 45),
    new THREE.MeshStandardMaterial({ color: 0xbab39a, roughness: 1 }),
  );
  plaza.position.set(0, -0.03, 0);
  scene.add(plaza);
  const benchGeometry = new THREE.BoxGeometry(4, 0.55, 0.8);
  const benchMaterial = new THREE.MeshStandardMaterial({ color: 0x6d5948, roughness: 1 });
  const benches = new THREE.InstancedMesh(benchGeometry, benchMaterial, 8);
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    setInstance(benches, i, Math.cos(angle) * 15, 0.32, Math.sin(angle) * 15, 1, 1, 1, 0x6d5948, angle);
  }
  benches.instanceMatrix.needsUpdate = true;
  scene.add(benches);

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

  return { points, buildingCount: bi };
}
