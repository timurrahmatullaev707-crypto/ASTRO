import * as THREE from 'three';

/** Procedural radial glow sprite — used for sun corona, engine bloom and beacons. */
export function makeGlowTexture(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  gradient.addColorStop(0, inner);
  gradient.addColorStop(0.22, inner);
  gradient.addColorStop(1, outer);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/** Ice surface approximation for Europa — generated locally, not a spacecraft image. */
export function makeIceTexture(size = 512): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#cfd8d6';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 170; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 12 + Math.random() * 80;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255,255,255,${0.06 + Math.random() * 0.12})`);
    g.addColorStop(1, 'rgba(140,160,170,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.lineCap = 'round';
  for (let i = 0; i < 24; i++) {
    ctx.beginPath();
    ctx.strokeStyle = `rgba(${110 + Math.random() * 40}, ${70 + Math.random() * 30}, ${50 + Math.random() * 30}, ${0.25 + Math.random() * 0.35})`;
    ctx.lineWidth = 1 + Math.random() * 4;
    let x = Math.random() * size;
    let y = Math.random() * size;
    ctx.moveTo(x, y);
    for (let s = 0; s < 9; s++) {
      x += (Math.random() - 0.5) * 90;
      y += (Math.random() - 0.5) * 90;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

const roughnessCache = new WeakMap<THREE.Texture, THREE.CanvasTexture>();

/**
 * Converts a specular/ocean mask into a roughness map: bright water becomes
 * smooth (low roughness), dark land becomes rough. Data maps are kept linear.
 */
export function makeRoughnessFromSpecular(specular: THREE.Texture): THREE.CanvasTexture | null {
  const cached = roughnessCache.get(specular);
  if (cached) return cached;
  const image = specular.image as (CanvasImageSource & { width?: number; height?: number }) | undefined;
  if (!image) return null;
  const width = image.width ?? specular.source?.data?.width ?? 512;
  const height = image.height ?? specular.source?.data?.height ?? 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  try {
    ctx.drawImage(image, 0, 0, width, height);
    const data = ctx.getImageData(0, 0, width, height);
    for (let i = 0; i < data.data.length; i += 4) {
      const luminance = (data.data[i] * 0.2126 + data.data[i + 1] * 0.7152 + data.data[i + 2] * 0.0722) / 255;
      const roughness = Math.round(255 - luminance * 215);
      data.data[i] = data.data[i + 1] = data.data[i + 2] = roughness;
    }
    ctx.putImageData(data, 0, 0);
  } catch {
    return null;
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = specular.wrapS;
  texture.wrapT = specular.wrapT;
  texture.repeat.copy(specular.repeat);
  texture.offset.copy(specular.offset);
  texture.anisotropy = specular.anisotropy;
  texture.colorSpace = THREE.NoColorSpace;
  roughnessCache.set(specular, texture);
  return texture;
}

let hullPanelCache: THREE.CanvasTexture | null = null;

/** Realistic spacecraft hull: subtle panel seams, rivets and wear. Shared by all ships. */
export function makeHullPanelTexture(size = 512): THREE.CanvasTexture {
  if (hullPanelCache) return hullPanelCache;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#8d8d8d';
  ctx.fillRect(0, 0, size, size);

  // Faint thermal-blanket mottling.
  for (let i = 0; i < 160; i++) {
    const w = 8 + Math.random() * 60;
    const h = 6 + Math.random() * 46;
    ctx.fillStyle = `rgba(${Math.random() > 0.5 ? 255 : 20},${Math.random() > 0.5 ? 255 : 20},${Math.random() > 0.5 ? 255 : 20},${0.018 + Math.random() * 0.035})`;
    ctx.fillRect(Math.random() * size, Math.random() * size, w, h);
  }

  // Panel seams.
  ctx.strokeStyle = 'rgba(26,30,34,0.62)';
  ctx.lineWidth = 1;
  let y = 0;
  while (y < size) {
    y += 34 + Math.random() * 58;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }
  let x = 0;
  while (x < size) {
    x += 42 + Math.random() * 74;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
  }

  // Rivets / fasteners along panel edges.
  ctx.fillStyle = 'rgba(20,23,27,0.55)';
  for (let i = 0; i < 150; i++) {
    const px = Math.random() * size;
    const py = Math.random() * size;
    ctx.beginPath();
    ctx.arc(px, py, 0.8 + Math.random() * 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine scratches and handling marks.
  ctx.strokeStyle = 'rgba(235,240,245,0.11)';
  for (let i = 0; i < 40; i++) {
    const sx = Math.random() * size;
    const sy = Math.random() * size;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + 4 + Math.random() * 32, sy + (Math.random() - 0.5) * 4);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.colorSpace = THREE.NoColorSpace;
  texture.anisotropy = 4;
  hullPanelCache = texture;
  return texture;
}

let solarPanelCache: THREE.CanvasTexture | null = null;

/** Dark blue photovoltaic cells with silver bus bars. */
export function makeSolarPanelTexture(size = 256): THREE.CanvasTexture {
  if (solarPanelCache) return solarPanelCache;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#07101f';
  ctx.fillRect(0, 0, size, size);
  const cell = size / 8;
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const tint = 16 + Math.floor(Math.random() * 22);
      ctx.fillStyle = `rgb(${tint},${tint + 18},${tint + 52})`;
      ctx.fillRect(col * cell + 2, row * cell + 2, cell - 4, cell - 4);
    }
  }
  ctx.strokeStyle = 'rgba(175,195,215,0.55)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 8; i++) {
    ctx.beginPath();
    ctx.moveTo(i * cell, 0);
    ctx.lineTo(i * cell, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * cell);
    ctx.lineTo(size, i * cell);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  solarPanelCache = texture;
  return texture;
}

const decalCache = new Map<string, THREE.CanvasTexture>();

/** Small white livery decal for the hull. */
export function makeShipDecalTexture(label: string): THREE.CanvasTexture {
  const cached = decalCache.get(label);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 128);
  ctx.fillStyle = 'rgba(238,246,252,0.96)';
  ctx.font = '700 64px Arial, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 18, 54);
  ctx.fillStyle = 'rgba(120,220,255,0.9)';
  ctx.fillRect(18, 92, 110, 4);
  ctx.fillStyle = 'rgba(180,210,230,0.75)';
  ctx.font = '500 20px Arial, sans-serif';
  ctx.fillText('ASTROX FLIGHT OPS', 18, 110);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  decalCache.set(label, texture);
  return texture;
}

/** Camera-facing UI marker texture with a thin cyan reticle. */
export function makeMarkerTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.strokeStyle = 'rgba(120,230,255,0.95)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(64, 64, 30, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(64, 10); ctx.lineTo(64, 34);
  ctx.moveTo(64, 94); ctx.lineTo(64, 118);
  ctx.moveTo(10, 64); ctx.lineTo(34, 64);
  ctx.moveTo(94, 64); ctx.lineTo(118, 64);
  ctx.stroke();
  ctx.fillStyle = 'rgba(120,230,255,0.5)';
  ctx.beginPath(); ctx.arc(64, 64, 5, 0, Math.PI * 2); ctx.fill();
  return new THREE.CanvasTexture(canvas);
}
