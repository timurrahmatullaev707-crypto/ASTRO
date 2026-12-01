import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { SharedSunLight } from '@/systems/environment/lighting';
import { useAppStore } from '@/store/useAppStore';
import { makeGlowTexture } from '@/utils/textures';

export function Sun({ size = 3.2, light = true }: { size?: number; light?: boolean }) {
  const surface = useLoader(THREE.TextureLoader, '/textures/planets/sunmap.jpg');
  const glow = useMemo(() => makeGlowTexture('rgba(255,215,150,0.95)', 'rgba(255,120,30,0)'), []);
  const body = useRef<THREE.Mesh>(null);
  useEffect(() => () => glow.dispose(), [glow]);
  useFrame((_, delta) => {
    if (body.current) body.current.rotation.y += delta * 0.035;
  });
  return (
    <group>
      {light && <SharedSunLight intensity={2.3} color="#fff0d2" />}
      <mesh ref={body}>
        <sphereGeometry args={[size, 48, 32]} />
        <meshBasicMaterial map={surface} color="#fff3d7" toneMapped={false} />
      </mesh>
      <sprite scale={[size * 6.5, size * 6.5, 1]}>
        <spriteMaterial map={glow} blending={THREE.AdditiveBlending} transparent opacity={0.55} depthWrite={false} toneMapped={false} />
      </sprite>
      <sprite scale={[size * 13, size * 13, 1]}>
        <spriteMaterial map={glow} blending={THREE.AdditiveBlending} transparent opacity={0.18} depthWrite={false} toneMapped={false} />
      </sprite>
    </group>
  );
}

export function OrbitRing({ radius, color = '#4de3ff', opacity = 0.14 }: { radius: number; color?: string; opacity?: number }) {
  const geometry = useMemo(() => {
    const points: THREE.Vector3[] = [];
    for (let i = 0; i <= 180; i++) {
      const angle = (i / 180) * Math.PI * 2;
      points.push(new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius));
    }
    return new THREE.BufferGeometry().setFromPoints(points);
  }, [radius]);
  const line = useMemo(() => new THREE.Line(geometry, new THREE.LineBasicMaterial({
    color, transparent: true, opacity, depthWrite: false,
  })), [geometry, color, opacity]);
  useEffect(() => () => {
    geometry.dispose();
    (line.material as THREE.Material).dispose();
  }, [geometry, line]);
  return <primitive object={line} />;
}

export function AsteroidBelt({ inner = 40, outer = 46, count }: { inner?: number; outer?: number; count?: number }) {
  const quality = useAppStore((s) => s.quality);
  const amount = count ?? (quality === 'LOW' ? 260 : quality === 'MEDIUM' ? 620 : 1000);
  const mesh = useRef<THREE.InstancedMesh>(null);
  const group = useRef<THREE.Group>(null);

  useEffect(() => {
    if (!mesh.current) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    for (let i = 0; i < amount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = inner + Math.random() * (outer - inner);
      dummy.position.set(Math.cos(angle) * radius, (Math.random() - 0.5) * 1.6, Math.sin(angle) * radius);
      dummy.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      const scale = 0.045 + Math.random() * 0.13;
      dummy.scale.set(scale, scale * (0.6 + Math.random()), scale);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
      color.setHSL(0.08, 0.16, 0.28 + Math.random() * 0.25);
      mesh.current.setColorAt(i, color);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
  }, [amount, inner, outer]);

  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.008;
  });

  return (
    <group ref={group}>
      <instancedMesh ref={mesh} args={[undefined, undefined, amount]} frustumCulled={false}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial roughness={0.95} metalness={0.02} flatShading />
      </instancedMesh>
    </group>
  );
}
