import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { BODY_MAP, PLANETS } from '@/data/planets';
import { getSurfaceVisual } from '@/data/surfaceVisuals';
import { SharedSunLight } from '@/systems/environment/lighting';
import { hashString } from '@/utils/math';
import { makeGlowTexture } from '@/utils/textures';
import type { BodyId } from '@/types';

/** The same gradient sky is used by descent and surface scenes. */
export function SurfaceSky({ planet, showParent = true }: { planet: BodyId; showParent?: boolean }) {
  const visual = getSurfaceVisual(planet);
  const parentId = BODY_MAP[planet].parent ?? PLANETS.find((body) => body.parent === planet)?.id;
  const parentTexturePath = parentId ? BODY_MAP[parentId].texture : '/textures/planets/moon_1024.jpg';
  const parentTexture = useLoader(THREE.TextureLoader, parentTexturePath);
  const material = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {
      topColor: { value: new THREE.Color(visual.skyTop) },
      bottomColor: { value: new THREE.Color(visual.skyBottom) },
    },
    vertexShader: `varying vec3 vWorldPosition; void main(){ vec4 world = modelMatrix * vec4(position,1.0); vWorldPosition = world.xyz; gl_Position = projectionMatrix * viewMatrix * world; }`,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 bottomColor;
      varying vec3 vWorldPosition;
      void main() {
        float h = normalize(vWorldPosition - cameraPosition).y;
        gl_FragColor = vec4(mix(bottomColor, topColor, smoothstep(-0.18, 0.62, h)), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
  }), [visual.skyTop, visual.skyBottom]);
  const glow = useMemo(() => makeGlowTexture('rgba(140,205,255,0.75)', 'rgba(30,80,160,0)'), []);

  useEffect(() => {
    parentTexture.colorSpace = THREE.SRGBColorSpace;
  }, [parentTexture]);
  useEffect(() => () => {
    material.dispose();
    glow.dispose();
  }, [material, glow]);

  return (
    <group>
      <mesh scale={700}>
        <sphereGeometry args={[1, 32, 20]} />
        <primitive object={material} attach="material" />
      </mesh>
      {showParent && parentId && (
        <group position={[-150, 55, -320]}>
          <mesh scale={14}>
            <sphereGeometry args={[1, 40, 24]} />
            <meshStandardMaterial map={parentTexture} roughness={1} metalness={0} />
          </mesh>
          <sprite scale={[62, 62, 1]}>
            <spriteMaterial map={glow} blending={THREE.AdditiveBlending} transparent opacity={0.4} depthWrite={false} />
          </sprite>
        </group>
      )}
    </group>
  );
}

/** Shared fog and lighting profile — no scene-specific colour overrides. */
export function SurfaceLighting({ planet }: { planet: BodyId }) {
  const visual = getSurfaceVisual(planet);
  return (
    <>
      <fog attach="fog" args={[visual.fogColor, visual.fogNear, visual.fogFar]} />
      <ambientLight intensity={visual.ambient} color={visual.hemisphereSky} />
      <hemisphereLight args={[visual.hemisphereSky, visual.hemisphereGround, Math.min(0.9, visual.ambient * 0.85)]} />
      <SharedSunLight intensity={visual.sunIntensity} color={visual.sunColor} castShadow shadowExtent={75} />
      {visual.heat && <pointLight position={[0, 3, 0]} intensity={3} distance={45} color="#ff8b3d" />}
    </>
  );
}

export function AtmosphereDust({ planet, intensity = 1 }: { planet: BodyId; intensity?: number }) {
  const visual = getSurfaceVisual(planet);
  const points = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const positions = new Float32Array(visual.dustCount * 3);
    for (let i = 0; i < visual.dustCount; i++) {
      positions[i * 3] = (hashString(`${planet}-dust-x-${i}`) - 0.5) * 200;
      positions[i * 3 + 1] = hashString(`${planet}-dust-y-${i}`) * 26;
      positions[i * 3 + 2] = (hashString(`${planet}-dust-z-${i}`) - 0.5) * 200;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [planet, visual.dustCount]);

  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame((_, delta) => {
    if (points.current) points.current.rotation.y += delta * (visual.dustOpacity > 0.25 ? 0.012 : 0.02);
  });

  if (visual.dustOpacity <= 0) return null;
  return (
    <points ref={points} geometry={geometry}>
      <pointsMaterial
        color={visual.dustColor}
        size={visual.dustOpacity > 0.25 ? 0.32 : 0.16}
        transparent
        opacity={Math.min(0.8, visual.dustOpacity * intensity)}
        depthWrite={false}
      />
    </points>
  );
}
