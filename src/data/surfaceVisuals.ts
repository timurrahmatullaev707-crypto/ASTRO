import type { BodyId, SurfaceVisual } from '@/types';

/**
 * One rendering profile per environment. The landing sequence and the surface
 * explorer both read this table, so orbit → descent → surface never swaps to a
 * different material, sky or lighting setup.
 */
export const SURFACE_VISUALS: Record<BodyId, SurfaceVisual> = {
  mercury: {
    skyTop: '#05070b', skyBottom: '#15161a', fogColor: '#15161a', fogNear: 70, fogFar: 260,
    ambient: 0.24, hemisphereSky: '#f4eadc', hemisphereGround: '#26231f', sunColor: '#fff3df', sunIntensity: 3.4,
    dustColor: '#b7aa99', dustOpacity: 0.08, dustCount: 320, textureRepeat: 22, tint: '#ffffff', rockTint: '#6f675d',
  },
  venus: {
    skyTop: '#6b3c16', skyBottom: '#e0a753', fogColor: '#d89a4a', fogNear: 16, fogFar: 130,
    ambient: 0.95, hemisphereSky: '#ffc979', hemisphereGround: '#7a3d17', sunColor: '#ffd2a0', sunIntensity: 1.05,
    dustColor: '#ffc06a', dustOpacity: 0.34, dustCount: 900, textureRepeat: 20, tint: '#ffe3bd', rockTint: '#8a5b32', heat: true,
  },
  earth: {
    skyTop: '#0a2f57', skyBottom: '#8fc6e8', fogColor: '#8fc6e8', fogNear: 65, fogFar: 240,
    ambient: 0.62, hemisphereSky: '#cfe8ff', hemisphereGround: '#31504a', sunColor: '#fff6e6', sunIntensity: 2.4,
    dustColor: '#d8edff', dustOpacity: 0.1, dustCount: 380, textureRepeat: 18, tint: '#ffffff', rockTint: '#77736b', clouds: true,
  },
  moon: {
    skyTop: '#000106', skyBottom: '#050912', fogColor: '#050912', fogNear: 110, fogFar: 400,
    ambient: 0.22, hemisphereSky: '#dfe6ef', hemisphereGround: '#101216', sunColor: '#fffaf0', sunIntensity: 3.1,
    dustColor: '#b9bec6', dustOpacity: 0.04, dustCount: 200, textureRepeat: 24, tint: '#ffffff', rockTint: '#6c6d71',
  },
  mars: {
    skyTop: '#2a1512', skyBottom: '#c48059', fogColor: '#b97550', fogNear: 55, fogFar: 210,
    ambient: 0.56, hemisphereSky: '#ffd0a8', hemisphereGround: '#6b2f20', sunColor: '#ffe0b6', sunIntensity: 2.3,
    dustColor: '#d3a07c', dustOpacity: 0.22, dustCount: 620, textureRepeat: 24, tint: '#ffffff', rockTint: '#7d4b39',
  },
  phobos: {
    skyTop: '#07080c', skyBottom: '#1b1411', fogColor: '#1b1411', fogNear: 120, fogFar: 400,
    ambient: 0.2, hemisphereSky: '#e8d7c5', hemisphereGround: '#1a1613', sunColor: '#fff1dd', sunIntensity: 3.2,
    dustColor: '#a39689', dustOpacity: 0.03, dustCount: 140, textureRepeat: 20, tint: '#ffffff', rockTint: '#5f584f',
  },
  deimos: {
    skyTop: '#07080c', skyBottom: '#1b1411', fogColor: '#1b1411', fogNear: 120, fogFar: 400,
    ambient: 0.2, hemisphereSky: '#e8d7c5', hemisphereGround: '#1a1613', sunColor: '#fff1dd', sunIntensity: 3.2,
    dustColor: '#a39689', dustOpacity: 0.03, dustCount: 140, textureRepeat: 20, tint: '#ffffff', rockTint: '#5f584f',
  },
  jupiter: {
    skyTop: '#2a1c16', skyBottom: '#c79b70', fogColor: '#c79b70', fogNear: 40, fogFar: 180,
    ambient: 0.7, hemisphereSky: '#f2d2b0', hemisphereGround: '#5b3a27', sunColor: '#ffe7c9', sunIntensity: 1.2,
    dustColor: '#e0bd96', dustOpacity: 0.3, dustCount: 700, textureRepeat: 16, tint: '#ffffff', rockTint: '#8b674d',
  },
  europa: {
    skyTop: '#101d2c', skyBottom: '#9baebe', fogColor: '#9baebe', fogNear: 80, fogFar: 260,
    ambient: 0.48, hemisphereSky: '#dbe9f4', hemisphereGround: '#3b4752', sunColor: '#eaf3ff', sunIntensity: 1.6,
    dustColor: '#e7f2fb', dustOpacity: 0.12, dustCount: 300, textureRepeat: 20, tint: '#ffffff', rockTint: '#b8c4c9',
  },
  ganymede: {
    skyTop: '#0b101b', skyBottom: '#5c626c', fogColor: '#5c626c', fogNear: 85, fogFar: 280,
    ambient: 0.38, hemisphereSky: '#d2d8e2', hemisphereGround: '#2e3138', sunColor: '#f4f0e8', sunIntensity: 1.8,
    dustColor: '#c8c9c5', dustOpacity: 0.1, dustCount: 340, textureRepeat: 20, tint: '#ffffff', rockTint: '#77746d',
  },
  callisto: {
    skyTop: '#080a10', skyBottom: '#46423e', fogColor: '#46423e', fogNear: 90, fogFar: 290,
    ambient: 0.32, hemisphereSky: '#c3bfb8', hemisphereGround: '#23211f', sunColor: '#f0e6d8', sunIntensity: 1.9,
    dustColor: '#a09a91', dustOpacity: 0.09, dustCount: 320, textureRepeat: 20, tint: '#ffffff', rockTint: '#5d5851',
  },
  saturn: {
    skyTop: '#2c2418', skyBottom: '#c2af82', fogColor: '#c2af82', fogNear: 40, fogFar: 180,
    ambient: 0.68, hemisphereSky: '#f5e4bd', hemisphereGround: '#574a30', sunColor: '#fff0cf', sunIntensity: 1.3,
    dustColor: '#e4d5a9', dustOpacity: 0.24, dustCount: 600, textureRepeat: 16, tint: '#ffffff', rockTint: '#8a7b55',
  },
  titan: {
    skyTop: '#3c1e09', skyBottom: '#d68c3c', fogColor: '#c57f36', fogNear: 18, fogFar: 110,
    ambient: 0.92, hemisphereSky: '#ffbe70', hemisphereGround: '#5b3212', sunColor: '#ffc47a', sunIntensity: 0.85,
    dustColor: '#ffbd6d', dustOpacity: 0.38, dustCount: 950, textureRepeat: 20, tint: '#fff0d5', rockTint: '#8a5a30',
  },
  enceladus: {
    skyTop: '#050a14', skyBottom: '#0f1724', fogColor: '#0f1724', fogNear: 100, fogFar: 320,
    ambient: 0.34, hemisphereSky: '#f0f7ff', hemisphereGround: '#202834', sunColor: '#eef6ff', sunIntensity: 1.5,
    dustColor: '#e8f4ff', dustOpacity: 0.18, dustCount: 620, textureRepeat: 22, tint: '#ffffff', rockTint: '#aab7bd',
  },
  uranus: {
    skyTop: '#081b22', skyBottom: '#4f9da4', fogColor: '#4f9da4', fogNear: 40, fogFar: 180,
    ambient: 0.7, hemisphereSky: '#bdf0f2', hemisphereGround: '#1b4247', sunColor: '#dfffff', sunIntensity: 1.1,
    dustColor: '#b9e8ea', dustOpacity: 0.24, dustCount: 560, textureRepeat: 16, tint: '#ffffff', rockTint: '#4d8185',
  },
  neptune: {
    skyTop: '#050b24', skyBottom: '#4166c4', fogColor: '#4166c4', fogNear: 40, fogFar: 180,
    ambient: 0.66, hemisphereSky: '#a8c4ff', hemisphereGround: '#152448', sunColor: '#d9e5ff', sunIntensity: 1.1,
    dustColor: '#9fbaff', dustOpacity: 0.24, dustCount: 560, textureRepeat: 16, tint: '#ffffff', rockTint: '#3b5292',
  },
  ceres: {
    skyTop: '#06070a', skyBottom: '#161718', fogColor: '#161718', fogNear: 100, fogFar: 320,
    ambient: 0.26, hemisphereSky: '#e2e0da', hemisphereGround: '#201f1d', sunColor: '#fff6e8', sunIntensity: 2.4,
    dustColor: '#b5b0a6', dustOpacity: 0.06, dustCount: 220, textureRepeat: 22, tint: '#ffffff', rockTint: '#6d6a62',
  },
  pluto: {
    skyTop: '#080a12', skyBottom: '#34303a', fogColor: '#34303a', fogNear: 95, fogFar: 300,
    ambient: 0.3, hemisphereSky: '#e6d9cc', hemisphereGround: '#24212a', sunColor: '#fff0dc', sunIntensity: 1.2,
    dustColor: '#d6c8ba', dustOpacity: 0.09, dustCount: 280, textureRepeat: 20, tint: '#ffffff', rockTint: '#a19184',
  },
};

export function getSurfaceVisual(id: BodyId): SurfaceVisual {
  return SURFACE_VISUALS[id] ?? SURFACE_VISUALS.mars;
}
