import { BODY_MAP, SURFACE_POINTS } from '@/data/planets';
import { fbm, hashString } from '@/utils/math';
import type { BodyId, Quality } from '@/types';

export interface Crater { x: number; z: number; radius: number }
export interface Rock { x: number; z: number; scale: number; rotation: number }

interface TerrainProfile {
  amplitude: number;
  roughness: number;
  craters: number;
  craterMin: number;
  craterMax: number;
  canyon?: boolean;
  volcano?: boolean;
  dunes?: boolean;
  rifts?: boolean;
  ice?: boolean;
}

const PROFILES: Record<BodyId, TerrainProfile> = {
  mercury: { amplitude: 7.2, roughness: 1.16, craters: 24, craterMin: 5, craterMax: 18 },
  venus: { amplitude: 5.4, roughness: 0.9, craters: 7, craterMin: 6, craterMax: 15, volcano: true },
  earth: { amplitude: 7.2, roughness: 0.78, craters: 2, craterMin: 5, craterMax: 10 },
  moon: { amplitude: 5.6, roughness: 1.02, craters: 22, craterMin: 4, craterMax: 15 },
  mars: { amplitude: 7.6, roughness: 1.1, craters: 16, craterMin: 5, craterMax: 17, canyon: true, volcano: true },
  phobos: { amplitude: 3.8, roughness: 1.18, craters: 18, craterMin: 2.5, craterMax: 9 },
  deimos: { amplitude: 3.2, roughness: 1.1, craters: 15, craterMin: 2, craterMax: 7 },
  jupiter: { amplitude: 4, roughness: 1, craters: 8, craterMin: 4, craterMax: 10 },
  europa: { amplitude: 3.2, roughness: 0.5, craters: 4, craterMin: 3, craterMax: 8, rifts: true, ice: true },
  ganymede: { amplitude: 5.4, roughness: 0.9, craters: 16, craterMin: 4, craterMax: 13, rifts: true },
  callisto: { amplitude: 5.8, roughness: 1, craters: 28, craterMin: 4, craterMax: 16 },
  saturn: { amplitude: 4, roughness: 1, craters: 8, craterMin: 4, craterMax: 10 },
  titan: { amplitude: 4.6, roughness: 1.06, craters: 4, craterMin: 4, craterMax: 10, dunes: true },
  enceladus: { amplitude: 3, roughness: 0.6, craters: 9, craterMin: 2.5, craterMax: 7, rifts: true, ice: true },
  uranus: { amplitude: 4, roughness: 1, craters: 8, craterMin: 4, craterMax: 10 },
  neptune: { amplitude: 4, roughness: 1, craters: 8, craterMin: 4, craterMax: 10 },
  ceres: { amplitude: 5.4, roughness: 1, craters: 20, craterMin: 4, craterMax: 14 },
  pluto: { amplitude: 4.2, roughness: 0.66, craters: 8, craterMin: 4, craterMax: 12, ice: true },
};

const craterCache = new Map<BodyId, Crater[]>();
const heightCache = new Map<string, number>();
const rockCache = new Map<string, Rock[]>();

export function rockCountForQuality(quality: Quality): number {
  return quality === 'LOW' ? 90 : quality === 'MEDIUM' ? 180 : quality === 'HIGH' ? 300 : 420;
}

export function cratersFor(planet: BodyId): Crater[] {
  const cached = craterCache.get(planet);
  if (cached) return cached;
  const profile = PROFILES[planet] ?? PROFILES.mars;
  const craters = Array.from({ length: profile.craters }, (_, i) => {
    const angle = hashString(`${planet}-crater-a-${i}`) * Math.PI * 2;
    const distance = 18 + hashString(`${planet}-crater-d-${i}`) * 112;
    return {
      x: Math.cos(angle) * distance,
      z: Math.sin(angle) * distance,
      radius: profile.craterMin + hashString(`${planet}-crater-r-${i}`) * (profile.craterMax - profile.craterMin),
    };
  });
  craterCache.set(planet, craters);
  return craters;
}

/** Deterministic terrain approximation shared by the mesh and the controller. */
export function terrainHeight(x: number, z: number, planet: BodyId): number {
  const key = `${planet}:${x.toFixed(2)}:${z.toFixed(2)}`;
  const cached = heightCache.get(key);
  if (cached !== undefined) return cached;

  const profile = PROFILES[planet] ?? PROFILES.mars;
  const broad = fbm(x * 0.012 + 12, z * 0.012 - 5, 5) * profile.amplitude;
  const detail = fbm(x * 0.065, z * 0.065, 3) * 0.9;
  let height = (broad + detail) * profile.roughness - 2.6;

  // Distinct landforms: Mars has Valles Marineris and a broadcast volcanic dome,
  // Venus has volcanic plains, Titan has dunes, icy moons have fracture systems.
  if (profile.canyon) {
    const centerZ = 10 + x * 0.16;
    const distance = (z - centerZ) / 8.5;
    height -= Math.exp(-distance * distance) * 7.2;
  }
  if (profile.volcano) {
    const centers: [number, number, number][] = planet === 'mars'
      ? [[62, -52, 10], [-48, 40, 6]]
      : [[34, -30, 9], [-38, 22, 7]];
    for (const [cx, cz, radius] of centers) {
      const distance = Math.hypot(x - cx, z - cz) / radius;
      height += Math.exp(-distance * distance) * 8.5;
      height -= Math.exp(-Math.pow(distance / 0.22, 2)) * 2.4;
    }
  }
  if (profile.dunes) {
    const warp = fbm(x * 0.02, z * 0.02, 2) * 3;
    height += Math.sin(x * 0.12 + warp) * 0.85;
  }
  if (profile.rifts) {
    const line = Math.sin(x * 0.055) * 13;
    const distance = (z - line) / 1.9;
    height -= Math.exp(-distance * distance) * 2.4;
  }
  if (profile.ice) {
    // Smooth the roughest peaks into frozen plains while keeping crater rims.
    height = height * 0.72 + fbm(x * 0.018, z * 0.018, 3) * 1.4;
  }

  for (const crater of cratersFor(planet)) {
    const distance = Math.hypot(x - crater.x, z - crater.z);
    if (distance < crater.radius * 1.35) {
      const depth = Math.cos((distance / (crater.radius * 1.35)) * Math.PI * 0.5);
      const rim = Math.exp(-Math.pow((distance - crater.radius) / (crater.radius * 0.18), 2)) * 1.1;
      height -= depth * crater.radius * 0.24;
      height += rim;
    }
  }

  heightCache.set(key, height);
  return height;
}

/** Surface normal expressed as X/Z Euler angles, used to align landed geometry. */
export function terrainTilt(x: number, z: number, planet: BodyId): [number, number] {
  const step = 0.75;
  const slopeX = (terrainHeight(x + step, z, planet) - terrainHeight(x - step, z, planet)) / (2 * step);
  const slopeZ = (terrainHeight(x, z + step, planet) - terrainHeight(x, z - step, planet)) / (2 * step);
  return [-Math.atan(slopeZ), Math.atan(slopeX)];
}

/** Stable boulder placement so descent and surface exploration look identical. */
export function rocksFor(planet: BodyId, count: number): Rock[] {
  const key = `${planet}:${count}`;
  const cached = rockCache.get(key);
  if (cached) return cached;
  const maxScale = BODY_MAP[planet].kind === 'ice' ? 0.85 : 1.55;
  const rocks = Array.from({ length: count }, (_, i) => {
    const angle = hashString(`${planet}-rock-a-${i}`) * Math.PI * 2;
    const distance = 15 + hashString(`${planet}-rock-d-${i}`) * 122;
    return {
      x: Math.cos(angle) * distance,
      z: Math.sin(angle) * distance,
      scale: 0.22 + hashString(`${planet}-rock-s-${i}`) * maxScale,
      rotation: hashString(`${planet}-rock-r-${i}`) * Math.PI * 2,
    };
  });
  rockCache.set(key, rocks);
  return rocks;
}

export interface Obstacle { x: number; z: number; radius: number }

const obstacleCache = new Map<string, Obstacle[]>();

export function obstaclesFor(planet: BodyId, rockCount = 180): Obstacle[] {
  const key = `${planet}:${rockCount}`;
  const cached = obstacleCache.get(key);
  if (cached) return cached;
  const points: Obstacle[] = [
    { x: 0, z: 0, radius: 3.2 },
    ...SURFACE_POINTS.filter((p) => p.planet === planet && p.kind === 'station')
      .map((p) => ({ x: p.position[0], z: p.position[2], radius: 3.8 })),
    ...rocksFor(planet, rockCount)
      .filter((rock) => rock.scale > 1.32)
      .map((rock) => ({ x: rock.x, z: rock.z, radius: rock.scale * 0.85 })),
  ];
  obstacleCache.set(key, points);
  return points;
}

export function resolveObstacles(x: number, z: number, planet: BodyId, rockCount = 180): [number, number] {
  let nextX = x;
  let nextZ = z;
  for (const obstacle of obstaclesFor(planet, rockCount)) {
    const dx = nextX - obstacle.x;
    const dz = nextZ - obstacle.z;
    const distance = Math.hypot(dx, dz);
    const min = obstacle.radius + 0.6;
    if (distance < min) {
      if (distance > 0.001) {
        nextX = obstacle.x + (dx / distance) * min;
        nextZ = obstacle.z + (dz / distance) * min;
      } else {
        nextX = obstacle.x + min;
        nextZ = obstacle.z;
      }
    }
  }
  return [nextX, nextZ];
}
