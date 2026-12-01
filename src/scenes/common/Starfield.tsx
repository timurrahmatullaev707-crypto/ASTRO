import { useMemo, useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore } from '@/store/useAppStore';

export function Starfield({ radius = 900, count }: { radius?: number; count?: number }) {
  const quality = useAppStore((s) => s.quality);
  const amount = count ?? (quality === 'LOW' ? 1600 : quality === 'MEDIUM' ? 3200 : 5200);
  const group = useRef<THREE.Group>(null);
  const milky = useLoader(THREE.TextureLoader, '/textures/planets/ss_2k_stars_milky_way.jpg');

  const geometry = useMemo(() => {
    const positions = new Float32Array(amount * 3);
    const colors = new Float32Array(amount * 3);
    const palette = [
      new THREE.Color('#ffffff'), new THREE.Color('#bcd9ff'), new THREE.Color('#ffd9b0'), new THREE.Color('#9ad8ff'),
    ];
    for (let i = 0; i < amount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = radius * (0.75 + Math.random() * 0.25);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      const color = palette[Math.floor(Math.random() * palette.length)];
      const brightness = 0.5 + Math.random() * 0.5;
      colors[i * 3] = color.r * brightness;
      colors[i * 3 + 1] = color.g * brightness;
      colors[i * 3 + 2] = color.b * brightness;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [amount, radius]);

  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.0015;
  });

  return (
    <group ref={group}>
      <mesh scale={radius * 1.4}>
        <sphereGeometry args={[1, 32, 24]} />
        <meshBasicMaterial map={milky} side={THREE.BackSide} color="#738ba3" transparent opacity={0.22} depthWrite={false} />
      </mesh>
      <points geometry={geometry} frustumCulled={false}>
        <pointsMaterial size={quality === 'LOW' ? 1.6 : 2.1} sizeAttenuation vertexColors transparent opacity={0.9} depthWrite={false} />
      </points>
    </group>
  );
}
