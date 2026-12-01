import * as THREE from 'three';
import { BODY_MAP } from '@/data/planets';
import { distanceToBody, getBodyPosition } from '@/systems/navigation/orbits';
import type { BodyId, Vec3 } from '@/types';

export interface NearbyBody {
  id: BodyId;
  name: string;
  latin: string;
  /** Distance from the ship to the body's visual surface, in scene units. */
  surfaceDistance: number;
  centerDistance: number;
  approachRange: number;
  landingRange: number;
  orbitRange: number;
  canLand: boolean;
  canOrbit: boolean;
  direction: Vec3;
}

export interface ProximityReport {
  nearest: NearbyBody | null;
  landable: NearbyBody | null;
  orbitable: NearbyBody | null;
}

export const landingRangeFor = (id: BodyId) => BODY_MAP[id].radius * 2.6 + 7;
export const orbitRangeFor = (id: BodyId) => BODY_MAP[id].radius * 10 + 16;

function toVector(from: THREE.Vector3 | Vec3): THREE.Vector3 {
  return Array.isArray(from) ? new THREE.Vector3(from[0], from[1], from[2]) : from;
}

/**
 * Scans every catalogued body. Landing and orbital actions are derived from the
 * closest eligible object, so no destination is hard-coded into the HUD.
 */
export function scanNearbyBodies(from: THREE.Vector3 | Vec3, time = 0, allowedIds?: BodyId[], allLandable = false): ProximityReport {
  const origin = toVector(from);
  const result: ProximityReport = { nearest: null, landable: null, orbitable: null };

  for (const body of Object.values(BODY_MAP)) {
    if (allowedIds && !allowedIds.includes(body.id)) continue;
    const center = getBodyPosition(body.id, time);
    const direction = center.clone().sub(origin);
    const centerDistance = direction.length();
    if (centerDistance > 0.0001) direction.divideScalar(centerDistance);
    const surfaceDistance = distanceToBody(origin, body.id, time);
    const landingRange = landingRangeFor(body.id);
    const orbitRange = orbitRangeFor(body.id);
    const entry: NearbyBody = {
      id: body.id,
      name: body.name,
      latin: body.latin,
      surfaceDistance,
      centerDistance,
      approachRange: Math.max(landingRange, orbitRange),
      landingRange,
      orbitRange,
      canLand: (allLandable || body.walkable) && surfaceDistance <= landingRange,
      canOrbit: !allLandable && !body.walkable && surfaceDistance <= orbitRange,
      direction: [direction.x, direction.y, direction.z],
    };

    if (!result.nearest || surfaceDistance < result.nearest.surfaceDistance) result.nearest = entry;
    if (entry.canLand && (!result.landable || surfaceDistance < result.landable.surfaceDistance)) result.landable = entry;
    if (entry.canOrbit && (!result.orbitable || surfaceDistance < result.orbitable.surfaceDistance)) result.orbitable = entry;
  }

  return result;
}
