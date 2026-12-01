import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Billboard, Html, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { BODY_MAP } from '@/data/planets';
import { getBodyPosition, simClock } from '@/systems/navigation/orbits';
import { SUN_DIRECTION } from '@/systems/environment/lightingConstants';
import { useAppStore } from '@/store/useAppStore';
import { makeRoughnessFromSpecular } from '@/utils/textures';
import type { BodyId } from '@/types';

const SHADER_OUTPUT = `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`;

const atmosphereVertex = `
varying vec3 vNormal;
varying vec3 vView;
varying vec3 vWorldNormal;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  vView = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;

const atmosphereFragment = `
uniform vec3 glowColor;
uniform vec3 sunDirection;
uniform float power;
uniform float strength;
varying vec3 vNormal;
varying vec3 vView;
varying vec3 vWorldNormal;
void main() {
  float rim = pow(1.0 - max(dot(normalize(vNormal), normalize(vView)), 0.0), power);
  float day = max(dot(normalize(vWorldNormal), normalize(sunDirection)), 0.0);
  float scatter = mix(0.12, 1.0, smoothstep(-0.05, 0.55, day));
  float alpha = clamp(rim * 0.85 * scatter, 0.0, 0.85);
  gl_FragColor = vec4(glowColor * rim * strength * scatter, alpha);
  ${SHADER_OUTPUT}
}`;

const nightVertex = `
varying vec2 vUv;
varying vec3 vWorldNormal;
void main() {
  vUv = uv;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const nightFragment = `
uniform sampler2D nightMap;
uniform vec3 sunDirection;
varying vec2 vUv;
varying vec3 vWorldNormal;
void main() {
  float ndotl = dot(normalize(vWorldNormal), normalize(sunDirection));
  float night = 1.0 - smoothstep(-0.24, 0.09, ndotl);
  vec3 lights = texture2D(nightMap, vUv).rgb;
  gl_FragColor = vec4(lights * night * 2.4, night * 0.95);
  ${SHADER_OUTPUT}
}`;

const cloudVertex = `
varying vec2 vUv;
varying vec3 vWorldNormal;
void main() {
  vUv = uv;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const cloudFragment = `
uniform sampler2D cloudMap;
uniform vec3 sunDirection;
uniform float opacity;
uniform float useAlpha;
varying vec2 vUv;
varying vec3 vWorldNormal;
void main() {
  vec4 texel = texture2D(cloudMap, vUv);
  float luma = dot(texel.rgb, vec3(0.2126, 0.7152, 0.0722));
  float coverage = mix(luma, texel.a, useAlpha);
  coverage = smoothstep(0.08, 0.78, coverage);
  float day = 0.28 + 0.72 * max(dot(normalize(vWorldNormal), normalize(sunDirection)), 0.0);
  gl_FragColor = vec4(texel.rgb * day, coverage * opacity);
  ${SHADER_OUTPUT}
}`;

const ringVertex = `
varying vec2 vLocal;
void main() {
  vLocal = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const ringFragment = `
uniform sampler2D ringMap;
uniform float inner;
uniform float outer;
uniform float alphaFromLuma;
varying vec2 vLocal;
void main() {
  float radius = length(vLocal);
  float t = clamp((radius - inner) / max(0.001, outer - inner), 0.0, 1.0);
  vec4 texel = texture2D(ringMap, vec2(t, 0.5));
  float luma = dot(texel.rgb, vec3(0.2126, 0.7152, 0.0722));
  float alpha = mix(texel.a, smoothstep(0.015, 0.42, luma), alphaFromLuma);
  float edge = smoothstep(0.0, 0.04, t) * (1.0 - smoothstep(0.96, 1.0, t));
  gl_FragColor = vec4(texel.rgb, alpha * edge * 0.94);
  ${SHADER_OUTPUT}
}`;

interface PlanetProps {
  id: BodyId;
  selected?: boolean;
  showLabel?: boolean;
  followOrbit?: boolean;
  position?: [number, number, number];
  onSelect?: (id: BodyId) => void;
  scale?: number;
  detail?: 'low' | 'normal';
  /** Defer full textures until the body is close or explicitly selected. */
  lazy?: boolean;
}

function PlanetVisual({
  id, selected = false, showLabel = true, followOrbit = true, position, onSelect, scale = 1, detail = 'normal',
}: PlanetProps) {
  const data = BODY_MAP[id];
  const quality = useAppStore((s) => s.quality);
  const group = useRef<THREE.Group>(null);
  const body = useRef<THREE.Mesh>(null);
  const clouds = useRef<THREE.Mesh>(null);

  const { paths, keys } = useMemo(() => {
    const lookup = new Map<string, string>();
    lookup.set(data.texture, 'map');
    const first: string[] = [data.texture];
    const pairs: [string, string | undefined][] = [
      ['bump', data.bumpTexture], ['night', data.nightTexture], ['cloud', data.cloudTexture],
      ['normal', data.normalTexture], ['specular', data.specularTexture], ['ring', data.ringTexture],
    ];
    for (const [key, path] of pairs) {
      if (path && !lookup.has(path)) {
        lookup.set(path, key);
        first.push(path);
      }
    }
    return { paths: first, keys: [...lookup.entries()].filter(([, key]) => key !== 'map') };
  }, [data]);

  const textures = useTexture(paths);
  const extras = useMemo(() => {
    const result: Record<string, THREE.Texture | undefined> = {};
    keys.forEach(([, key], index) => { result[key] = textures[index + 1] ?? undefined; });
    return result;
  }, [keys, textures]);
  const map = textures[0];
  const bump = extras.bump;
  const nightMap = extras.night;
  const cloudMap = extras.cloud;
  const normalMap = extras.normal;
  const specularMap = extras.specular;
  const ringMap = extras.ring;

  const roughMap = useMemo(() => (specularMap ? makeRoughnessFromSpecular(specularMap) : null), [specularMap]);

  useMemo(() => {
    const anisotropy = quality === 'LOW' ? 2 : quality === 'MEDIUM' ? 4 : quality === 'HIGH' ? 8 : 16;
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = anisotropy;
    map.needsUpdate = true;
    for (const [key, texture] of Object.entries(extras)) {
      if (!texture) continue;
      // Colour maps are sRGB; bump/normal/specular/ring data maps must stay linear.
      texture.colorSpace = key === 'night' || key === 'cloud' || key === 'ring' ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      texture.anisotropy = anisotropy;
      texture.needsUpdate = true;
    }
  }, [map, extras, quality]);

  const radius = data.radius * scale;
  const tilt = (data.axialTilt * Math.PI) / 180;
  const isGas = data.kind === 'gas';
  const hasRelief = data.kind === 'rocky' || data.kind === 'moon' || id === 'pluto';
  const sun = useMemo(() => new THREE.Vector3(...SUN_DIRECTION), []);

  const surfaceMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    map,
    bumpMap: bump ?? null,
    bumpScale: bump ? radius * 0.018 : 0,
    normalMap: normalMap ?? null,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: roughMap ?? null,
    roughness: roughMap ? 1 : isGas ? 0.92 : 0.82,
    metalness: 0.02,
    displacementMap: hasRelief && bump ? bump : null,
    displacementScale: hasRelief && bump ? radius * 0.012 : 0,
    displacementBias: hasRelief && bump ? -radius * 0.006 : 0,
  }), [map, bump, normalMap, roughMap, radius, isGas, hasRelief]);

  const atmosphereMaterial = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {
      glowColor: { value: new THREE.Color(data.accent) },
      sunDirection: { value: sun },
      power: { value: isGas ? 2.4 : 3.1 },
      strength: { value: isGas ? 1.35 : 1.5 },
    },
    vertexShader: atmosphereVertex,
    fragmentShader: atmosphereFragment,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.FrontSide,
  }), [data.accent, isGas, sun]);

  const nightMaterial = useMemo(() => {
    if (!nightMap) return null;
    return new THREE.ShaderMaterial({
      uniforms: { nightMap: { value: nightMap }, sunDirection: { value: sun } },
      vertexShader: nightVertex,
      fragmentShader: nightFragment,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
  }, [nightMap, sun]);

  const cloudMaterial = useMemo(() => {
    if (!cloudMap) return null;
    return new THREE.ShaderMaterial({
      uniforms: {
        cloudMap: { value: cloudMap },
        sunDirection: { value: sun },
        opacity: { value: id === 'earth' ? 0.86 : isGas ? 0.3 : 0.42 },
        useAlpha: { value: cloudMap.name.endsWith('.png') || cloudMap.image?.src?.endsWith('.png') ? 1 : 0 },
      },
      vertexShader: cloudVertex,
      fragmentShader: cloudFragment,
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
    });
  }, [cloudMap, id, isGas, sun]);

  const ringInner = id === 'uranus' ? 1.45 : 1.3;
  const ringOuter = id === 'uranus' ? 2.05 : 2.25;
  const ringMaterial = useMemo(() => {
    if (!ringMap) return null;
    return new THREE.ShaderMaterial({
      uniforms: {
        ringMap: { value: ringMap },
        inner: { value: radius * ringInner },
        outer: { value: radius * ringOuter },
        alphaFromLuma: { value: ringMap.image?.src?.endsWith('.jpg') ? 1 : 0 },
      },
      vertexShader: ringVertex,
      fragmentShader: ringFragment,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
  }, [ringMap, radius, ringInner, ringOuter]);

  useEffect(() => () => {
    surfaceMaterial.dispose();
    atmosphereMaterial.dispose();
    nightMaterial?.dispose();
    cloudMaterial?.dispose();
    ringMaterial?.dispose();
    roughMap?.dispose();
  }, [surfaceMaterial, atmosphereMaterial, nightMaterial, cloudMaterial, ringMaterial, roughMap]);

  useFrame((_, delta) => {
    if (!group.current) return;
    if (followOrbit) getBodyPosition(id, simClock.value, group.current.position);
    else if (position) group.current.position.set(...position);
    if (body.current) body.current.rotation.y += delta * data.rotationSpeed;
    if (clouds.current) clouds.current.rotation.y += delta * data.rotationSpeed * 0.22;
  });

  const segments = detail === 'low'
    ? 36
    : quality === 'LOW' ? 56 : quality === 'MEDIUM' ? 80 : quality === 'HIGH' ? 112 : 144;

  return (
    <group ref={group} position={position}>
      <group
        onClick={(event) => { if (onSelect) { event.stopPropagation(); onSelect(id); } }}
        onPointerOver={() => { if (onSelect) document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; }}
      >
        <group rotation={[0, 0, tilt]}>
          <mesh ref={body} castShadow receiveShadow>
            <sphereGeometry args={[radius, segments, Math.max(20, Math.round(segments / 2))]} />
            <primitive object={surfaceMaterial} attach="material" />
          </mesh>
          {nightMaterial && (
            <mesh scale={1.002}>
              <sphereGeometry args={[radius, Math.min(64, segments), 32]} />
              <primitive object={nightMaterial} attach="material" />
            </mesh>
          )}
          {cloudMaterial && (
            <mesh ref={clouds} scale={1.016}>
              <sphereGeometry args={[radius, Math.min(72, segments), 36]} />
              <primitive object={cloudMaterial} attach="material" />
            </mesh>
          )}
          {data.hasAtmosphere && (
            <>
              <mesh scale={1.045}>
                <sphereGeometry args={[radius, 48, 28]} />
                <primitive object={atmosphereMaterial} attach="material" />
              </mesh>
              <mesh scale={1.085}>
                <sphereGeometry args={[radius, 32, 18]} />
                <primitive object={atmosphereMaterial} attach="material" />
              </mesh>
            </>
          )}
        </group>

        {ringMaterial && (
          <group rotation={[0, 0, tilt]}>
            <mesh rotation={[-Math.PI / 2 + 0.06, 0, 0]}>
              <ringGeometry args={[radius * ringInner, radius * ringOuter, 160, 2]} />
              <primitive object={ringMaterial} attach="material" />
            </mesh>
          </group>
        )}

        {selected && (
          <Billboard>
            <mesh>
              <ringGeometry args={[radius * 1.28, radius * 1.34, 80]} />
              <meshBasicMaterial color="#6ce8ff" transparent opacity={0.85} side={THREE.DoubleSide} depthTest={false} depthWrite={false} toneMapped={false} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 4]}>
              <ringGeometry args={[radius * 1.45, radius * 1.46, 4]} />
              <meshBasicMaterial color="#6ce8ff" transparent opacity={0.4} side={THREE.DoubleSide} depthTest={false} depthWrite={false} />
            </mesh>
          </Billboard>
        )}
      </group>

      {showLabel && (
        <Html position={[0, radius * 1.75 + 0.35, 0]} center distanceFactor={52} zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
          <div className={`whitespace-nowrap rounded-md border px-2 py-1 font-display text-[11px] tracking-wide backdrop-blur-sm transition ${selected ? 'border-cyan-300/70 bg-cyan-400/15 text-white shadow-glow-sm' : 'border-white/10 bg-black/40 text-slate-300'}`}>
            {data.name}
            {selected && <span className="ml-1 font-mono text-[8px] text-cyan-300">● TANLANGAN</span>}
          </div>
        </Html>
      )}
    </group>
  );
}

/** Cheap, still clickable stand-in while a body's maps load. */
function PlanetPlaceholder({
  id, selected, showLabel, followOrbit, position, onSelect, scale,
}: Pick<PlanetProps, 'id' | 'selected' | 'showLabel' | 'followOrbit' | 'position' | 'onSelect' | 'scale'>) {
  const data = BODY_MAP[id];
  const group = useRef<THREE.Group>(null);
  const surface = useRef<THREE.Mesh>(null);
  const radius = data.radius * (scale ?? 1);
  const tilt = (data.axialTilt * Math.PI) / 180;

  useFrame((_, delta) => {
    if (!group.current) return;
    if (followOrbit) getBodyPosition(id, simClock.value, group.current.position);
    else if (position) group.current.position.set(...position);
    if (surface.current) surface.current.rotation.y += delta * data.rotationSpeed;
  });

  return (
    <group ref={group} position={position}>
      <group
        onClick={(event) => { if (onSelect) { event.stopPropagation(); onSelect(id); } }}
        onPointerOver={() => { if (onSelect) document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; }}
      >
        <group rotation={[0, 0, tilt]}>
          <mesh ref={surface}>
            <sphereGeometry args={[radius, 20, 14]} />
            <meshStandardMaterial color={data.color} roughness={0.86} metalness={0.02} />
          </mesh>
          {data.hasAtmosphere && (
            <mesh scale={1.055}>
              <sphereGeometry args={[radius, 20, 12]} />
              <meshBasicMaterial color={data.accent} transparent opacity={0.14} blending={THREE.AdditiveBlending} side={THREE.BackSide} depthWrite={false} toneMapped={false} />
            </mesh>
          )}
        </group>
        {data.ringTexture && (
          <group rotation={[0, 0, tilt]}>
            <mesh rotation={[-Math.PI / 2 + 0.06, 0, 0]}>
              <ringGeometry args={[radius * (id === 'uranus' ? 1.45 : 1.3), radius * (id === 'uranus' ? 2.05 : 2.25), 72]} />
              <meshBasicMaterial color={data.accent} transparent opacity={0.32} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
            </mesh>
          </group>
        )}
      </group>
      {showLabel && (
        <Html position={[0, radius * 1.75 + 0.35, 0]} center distanceFactor={52} zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
          <div className={`whitespace-nowrap rounded-md border px-2 py-1 font-display text-[11px] tracking-wide backdrop-blur-sm transition ${selected ? 'border-cyan-300/70 bg-cyan-400/15 text-white shadow-glow-sm' : 'border-white/10 bg-black/40 text-slate-300'}`}>
            {data.name}
            {selected && <span className="ml-1 font-mono text-[8px] text-cyan-300">● TANLANGAN</span>}
          </div>
        </Html>
      )}
    </group>
  );
}

/**
 * Distance-based LOD. Selected/focused bodies always load immediately; the rest
 * stay as procedural stand-ins until they are large enough on screen to matter.
 */
export function Planet(props: PlanetProps) {
  const {
    id, selected = false, followOrbit = true, position, scale = 1, lazy = false,
  } = props;
  const data = BODY_MAP[id];
  const quality = useAppStore((s) => s.quality);
  const { camera } = useThree();
  const [detailed, setDetailed] = useState(!lazy);
  const world = useMemo(() => new THREE.Vector3(), []);
  const wait = useRef(0);
  const wasDetailed = useRef(!lazy);

  useEffect(() => { wait.current = 0; }, [selected, detailed]);

  useFrame((_, delta) => {
    if (!lazy || selected) {
      if (!detailed) setDetailed(true);
      return;
    }
    if (followOrbit) getBodyPosition(id, simClock.value, world);
    else if (position) world.set(...position);
    else world.set(0, 0, 0);

    const radius = data.radius * scale;
    const importance = radius / Math.max(0.001, camera.position.distanceTo(world));
    const enterAt = quality === 'LOW' ? 0.055 : quality === 'MEDIUM' ? 0.038 : quality === 'HIGH' ? 0.026 : 0.018;
    const exitAt = enterAt * 0.55;
    const wantDetailed = wasDetailed.current ? importance > exitAt : importance > enterAt;
    if (wantDetailed === detailed) {
      wait.current = 0;
      return;
    }
    wait.current += delta;
    if (wait.current < 0.25) return;
    wait.current = 0;
    wasDetailed.current = wantDetailed;
    setDetailed(wantDetailed);
  });

  const placeholder = (
    <PlanetPlaceholder
      id={id}
      selected={selected}
      showLabel={props.showLabel}
      followOrbit={followOrbit}
      position={position}
      onSelect={props.onSelect}
      scale={scale}
    />
  );

  if (!detailed) return placeholder;
  return (
    <Suspense fallback={placeholder}>
      <PlanetVisual {...props} />
    </Suspense>
  );
}
