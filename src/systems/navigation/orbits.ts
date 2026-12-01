import * as THREE from 'three';
import { BODY_MAP } from '@/data/planets';
import { hashString } from '@/utils/math';
import type { BodyId, PlanetData } from '@/types';

/** Simulation clock shared by every 3D scene so orbiting bodies stay consistent. */
export const simClock = { value: 0 };

export function advanceSim(delta: number, scale: number) {
  if (scale <= 0) return;
  simClock.value += Math.min(delta, 0.1) * scale;
}

function phaseFor(id: BodyId): number {
  return hashString(id) * Math.PI * 2;
}

export function getBodyPosition(id: BodyId, time = simClock.value, target = new THREE.Vector3()): THREE.Vector3 {
  const body: PlanetData = BODY_MAP[id];
  const phase = phaseFor(id) + time * body.orbitSpeed;
  const x = Math.cos(phase) * body.orbitRadius;
  const z = Math.sin(phase) * body.orbitRadius * Math.cos(body.inclination);
  const y = Math.sin(phase) * body.orbitRadius * Math.sin(body.inclination) * 0.35;
  if (body.parent) {
    const parent = getBodyPosition(body.parent, time, new THREE.Vector3());
    return target.copy(parent).add(new THREE.Vector3(x, y, z));
  }
  return target.set(x, y, z);
}

export function getBodyRadius(id: BodyId): number {
  return BODY_MAP[id].radius;
}

export function distanceToBody(from: THREE.Vector3, id: BodyId, time = simClock.value): number {
  return from.distanceTo(getBodyPosition(id, time)) - getBodyRadius(id);
}
