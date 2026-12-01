import * as THREE from 'three';
import { BODY_MAP } from '@/data/planets';
import { makeIceTexture } from '@/utils/textures';
import type { BodyId, Quality } from '@/types';

interface SurfaceUV {
  /** Normalised window inside the global albedo map, not 20x tiled whole-planet imagery. */
  offset: [number, number];
  size: [number, number];
}

/**
 * A small regional crop is used as local ground. Repeated whole-disc maps made
 * Earth show continents in every rock and Mars show an entire planet every few
 * metres; these windows keep the surface scientifically recognisable.
 */
const SURFACE_UV: Partial<Record<BodyId, SurfaceUV>> = {
  mercury: { offset: [0.26, 0.38], size: [0.17, 0.14] },
  venus: { offset: [0.42, 0.43], size: [0.18, 0.14] },
  earth: { offset: [0.23, 0.47], size: [0.17, 0.13] },
  moon: { offset: [0.37, 0.42], size: [0.17, 0.13] },
  mars: { offset: [0.34, 0.46], size: [0.18, 0.14] },
  phobos: { offset: [0.3, 0.4], size: [0.2, 0.15] },
  deimos: { offset: [0.34, 0.42], size: [0.2, 0.15] },
  europa: { offset: [0.28, 0.45], size: [0.18, 0.13] },
  ganymede: { offset: [0.32, 0.44], size: [0.18, 0.13] },
  callisto: { offset: [0.36, 0.4], size: [0.18, 0.13] },
  titan: { offset: [0.4, 0.44], size: [0.17, 0.13] },
  enceladus: { offset: [0.3, 0.4], size: [0.2, 0.14] },
  ceres: { offset: [0.32, 0.43], size: [0.18, 0.13] },
  pluto: { offset: [0.36, 0.45], size: [0.18, 0.13] },
};

const DEFAULT_UV: SurfaceUV = { offset: [0.32, 0.42], size: [0.18, 0.13] };

const loader = new THREE.TextureLoader();
const cache = new Map<string, THREE.Texture>();
let anisotropy = 4;

export function setTextureQuality(quality: Quality) {
  anisotropy = quality === 'LOW' ? 2 : quality === 'MEDIUM' ? 4 : quality === 'HIGH' ? 8 : 16;
  cache.forEach((texture) => {
    texture.anisotropy = anisotropy;
    texture.needsUpdate = true;
  });
}

function uvFor(planet: BodyId): SurfaceUV {
  return SURFACE_UV[planet] ?? DEFAULT_UV;
}

function configure(texture: THREE.Texture, uv: SurfaceUV, color: boolean) {
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(uv.size[0], uv.size[1]);
  texture.offset.set(uv.offset[0], uv.offset[1]);
  texture.anisotropy = anisotropy;
  texture.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.needsUpdate = true;
}

function cached(key: string, path: string, uv: SurfaceUV, color: boolean): THREE.Texture {
  const existing = cache.get(key);
  if (existing) return existing;
  const texture = loader.load(path);
  configure(texture, uv, color);
  cache.set(key, texture);
  return texture;
}

/** Roughness derived from a specular/ocean mask, generated locally from the same map. */
function roughnessFromPath(key: string, path: string, uv: SurfaceUV): THREE.Texture {
  const existing = cache.get(key);
  if (existing) return existing;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.fillStyle = '#d8d8d8';
  ctx.fillRect(0, 0, 1, 1);
  const texture = new THREE.CanvasTexture(canvas);
  configure(texture, uv, false);
  const image = new Image();
  image.onload = () => {
    canvas.width = image.width;
    canvas.height = image.height;
    if (!ctx) return;
    ctx.drawImage(image, 0, 0);
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < data.data.length; i += 4) {
      const light = (data.data[i] * 0.2126 + data.data[i + 1] * 0.7152 + data.data[i + 2] * 0.0722) / 255;
      const roughness = Math.round(255 - light * 215);
      data.data[i] = data.data[i + 1] = data.data[i + 2] = roughness;
    }
    ctx.putImageData(data, 0, 0);
    texture.needsUpdate = true;
  };
  image.src = path;
  cache.set(key, texture);
  return texture;
}

/** Shared by landing and surface scenes; a body always keeps the same material. */
export function surfaceTextureFor(planet: BodyId): THREE.Texture {
  const uv = uvFor(planet);
  if (planet === 'europa') {
    const key = `procedural-ice:${uv.size.join(':')}`;
    const existing = cache.get(key);
    if (existing) return existing;
    const texture = makeIceTexture(512);
    configure(texture, { offset: [0, 0], size: [8, 8] }, true);
    cache.set(key, texture);
    return texture;
  }
  const body = BODY_MAP[planet];
  const path = body.surfaceTexture ?? body.texture;
  return cached(`color:${path}:${uv.offset.join(':')}:${uv.size.join(':')}`, path, uv, true);
}

export function surfaceBumpFor(planet: BodyId): THREE.Texture | null {
  const path = BODY_MAP[planet].surfaceBumpTexture;
  if (!path) return null;
  const uv = uvFor(planet);
  return cached(`bump:${path}:${uv.offset.join(':')}:${uv.size.join(':')}`, path, uv, false);
}

export function surfaceNormalFor(planet: BodyId): THREE.Texture | null {
  const path = BODY_MAP[planet].surfaceNormalTexture;
  if (!path) return null;
  const uv = uvFor(planet);
  return cached(`normal:${path}:${uv.offset.join(':')}:${uv.size.join(':')}`, path, uv, false);
}

export function surfaceRoughnessFor(planet: BodyId): THREE.Texture | null {
  const path = BODY_MAP[planet].specularTexture;
  if (!path) return null;
  const uv = uvFor(planet);
  return roughnessFromPath(`rough:${path}:${uv.offset.join(':')}:${uv.size.join(':')}`, path, uv);
}
