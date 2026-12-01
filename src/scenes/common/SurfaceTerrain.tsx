import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { BODY_MAP, SURFACE_POINTS } from '@/data/planets';
import { getSurfaceVisual } from '@/data/surfaceVisuals';
import { useAppStore } from '@/store/useAppStore';
import { obstaclesFor, rockCountForQuality, rocksFor, terrainHeight } from '@/systems/environment/terrain';
import { surfaceBumpFor, surfaceNormalFor, surfaceRoughnessFor, surfaceTextureFor } from '@/utils/textureCache';
import { hashString } from '@/utils/math';
import type { BodyId } from '@/types';

/** One terrain mesh definition for descent and surface exploration. */
export function SurfaceTerrain({ planet }: { planet: BodyId }) {
  const quality = useAppStore((s) => s.quality);
  const visual = getSurfaceVisual(planet);
  const segments = quality === 'LOW' ? 90 : quality === 'MEDIUM' ? 140 : quality === 'HIGH' ? 200 : 280;
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(300, 300, segments, segments);
    geo.rotateX(-Math.PI / 2);
    const position = geo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < position.count; i++) {
      position.setY(i, terrainHeight(position.getX(i), position.getZ(i), planet));
    }
    position.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }, [segments, planet]);

  const map = useMemo(() => surfaceTextureFor(planet), [planet]);
  const bumpMap = useMemo(() => surfaceBumpFor(planet), [planet]);
  const normalMap = useMemo(() => surfaceNormalFor(planet), [planet]);
  const roughnessMap = useMemo(() => surfaceRoughnessFor(planet), [planet]);
  const material = useMemo(() => new THREE.MeshStandardMaterial({
    map,
    bumpMap,
    bumpScale: bumpMap ? 0.55 : 0,
    normalMap,
    normalScale: new THREE.Vector2(0.8, 0.8),
    roughnessMap,
    roughness: roughnessMap ? 1 : BODY_MAP[planet].kind === 'ice' ? 0.62 : planet === 'earth' ? 0.78 : 0.97,
    metalness: 0.01,
    color: new THREE.Color(visual.tint),
  }), [map, bumpMap, normalMap, roughnessMap, planet, visual.tint]);

  useEffect(() => () => {
    geometry.dispose();
    material.dispose();
  }, [geometry, material]);

  return (
    <mesh geometry={geometry} receiveShadow>
      <primitive object={material} attach="material" />
    </mesh>
  );
}

/** Deterministic boulders with the same placement and colliders in every scene. */
export function SurfaceRocks({ planet }: { planet: BodyId }) {
  const quality = useAppStore((s) => s.quality);
  const visual = getSurfaceVisual(planet);
  const count = rockCountForQuality(quality);
  const mesh = useRef<THREE.InstancedMesh>(null);
  const rocks = useMemo(() => rocksFor(planet, count), [planet, count]);

  useEffect(() => {
    if (!mesh.current) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    // Only station/landing-pad obstacles hide rocks; rock colliders represent
    // the boulders themselves and must not make them invisible.
    const structures = obstaclesFor(planet, count).filter((o) => o.radius >= 3);
    for (let i = 0; i < count; i++) {
      const rock = rocks[i];
      const tooClose = structures.some((o) => Math.hypot(rock.x - o.x, rock.z - o.z) < o.radius + 1.5);
      dummy.position.set(rock.x, terrainHeight(rock.x, rock.z, planet) + rock.scale * 0.18, rock.z);
      dummy.rotation.set(rock.rotation * 0.4, rock.rotation, rock.rotation * 0.2);
      dummy.scale.setScalar(tooClose ? 0.001 : rock.scale);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
      color.set(visual.rockTint).multiplyScalar(0.75 + hashString(`${planet}-rock-color-${i}`) * 0.45);
      mesh.current.setColorAt(i, color);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
  }, [count, planet, rocks, visual.rockTint]);

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]} castShadow receiveShadow frustumCulled={false}>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial roughness={0.95} flatShading />
    </instancedMesh>
  );
}

/** Stations come from the same catalogue points used by research missions. */
export function SurfaceStation({ planet }: { planet: BodyId }) {
  const built = useAppStore((s) => s.baseModules);
  const station = SURFACE_POINTS.find((point) => point.planet === planet && point.kind === 'station');
  if (!station) return null;
  const position: [number, number, number] = [
    station.position[0], terrainHeight(station.position[0], station.position[2], planet), station.position[2],
  ];
  return (
    <group position={position}>
      <mesh position={[0, 1.3, 0]}><cylinderGeometry args={[3.2, 3.6, 2.6, 24]} /><meshStandardMaterial color="#c8d3da" metalness={0.55} roughness={0.4} /></mesh>
      <mesh position={[0, 2.7, 0]}><sphereGeometry args={[3.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#dde5e9" metalness={0.3} roughness={0.5} /></mesh>
      <mesh position={[0, 2.9, -3.1]}><boxGeometry args={[1.2, 0.7, 0.1]} /><meshStandardMaterial color="#0b2d40" emissive="#4de3ff" emissiveIntensity={0.7} /></mesh>
      <mesh position={[1.8, 4.4, 1.2]}><cylinderGeometry args={[0.04, 0.04, 3.6, 8]} /><meshStandardMaterial color="#a8b6bf" metalness={0.8} roughness={0.35} /></mesh>
      <mesh position={[1.8, 6.2, 1.2]}><sphereGeometry args={[0.35, 12, 10]} /><meshStandardMaterial color="#4de3ff" emissive="#4de3ff" emissiveIntensity={1} toneMapped={false} /></mesh>
      {built.includes('habitat') && (
        <group position={[-6, 0, 2]}>
          <mesh position={[0, 1.2, 0]}><cylinderGeometry args={[2.1, 2.2, 2.4, 18]} /><meshStandardMaterial color="#b8c6cf" metalness={0.4} roughness={0.55} /></mesh>
          <mesh position={[0, 2.5, 0]}><sphereGeometry args={[2.1, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#d7e1e7" metalness={0.25} roughness={0.6} /></mesh>
        </group>
      )}
      {built.includes('laboratory') && (
        <mesh position={[6, 1.1, -3]}><boxGeometry args={[3.6, 2.2, 3]} /><meshStandardMaterial color="#cbd7dd" metalness={0.35} roughness={0.5} /></mesh>
      )}
      {built.includes('greenhouse') && (
        <mesh position={[-2, 1.2, 7]}><sphereGeometry args={[2.6, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshPhysicalMaterial color="#7fd4a8" transparent opacity={0.55} roughness={0.15} metalness={0.1} /></mesh>
      )}
      {built.includes('comms') && (
        <group position={[7, 0, 5]}>
          <mesh position={[0, 3, 0]}><cylinderGeometry args={[0.06, 0.12, 6, 8]} /><meshStandardMaterial color="#b7c5ce" metalness={0.8} roughness={0.3} /></mesh>
          <mesh position={[0, 5.8, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[1.4, 0.08, 8, 28]} /><meshStandardMaterial color="#4de3ff" emissive="#4de3ff" emissiveIntensity={0.5} /></mesh>
        </group>
      )}
      {built.includes('fusion') && (
        <mesh position={[3, 0.9, 8]}><cylinderGeometry args={[1.2, 1.4, 1.8, 16]} /><meshStandardMaterial color="#8d9bab" metalness={0.7} roughness={0.35} emissive="#ffb765" emissiveIntensity={0.15} /></mesh>
      )}
      <pointLight position={[0, 3, -3]} color="#4de3ff" intensity={5} distance={16} />
    </group>
  );
}
