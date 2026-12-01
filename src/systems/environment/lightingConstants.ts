/**
 * A single sun vector is shared by every scene. A directional light avoids the
 * inverse-square falloff that made Mercury blow out and Neptune almost black,
 * while the visible Sun mesh stays a separate unlit object.
 */
export const SUN_DIRECTION = [0.62, 0.26, 0.74] as const;
export const SUN_POSITION: [number, number, number] = [
  SUN_DIRECTION[0] * 100,
  SUN_DIRECTION[1] * 100,
  SUN_DIRECTION[2] * 100,
];
