import { useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

export function RoverModel({ speed = 0, steer = 0, speedRef }: { speed?: number; steer?: number; speedRef?: MutableRefObject<number> }) {
  const wheels = useRef<THREE.Mesh[]>([]);
  const mast = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    const currentSpeed = speedRef?.current ?? speed;
    wheels.current.forEach((wheel) => { if (wheel) wheel.rotation.x += delta * currentSpeed * 1.6; });
    if (mast.current) mast.current.rotation.y = THREE.MathUtils.lerp(mast.current.rotation.y, steer * 0.35, 0.1);
  });

  return (
    <group scale={0.9}>
      <RoundedBox args={[1.9, 0.42, 2.9]} radius={0.12} position={[0, 0.82, 0]}>
        <meshStandardMaterial color="#d8dde0" metalness={0.55} roughness={0.38} />
      </RoundedBox>
      <mesh position={[0, 1.07, 0]}><boxGeometry args={[1.5, 0.06, 2.2]} /><meshStandardMaterial color="#1d3d5c" metalness={0.6} roughness={0.25} /></mesh>
      <RoundedBox args={[1.05, 0.46, 1.0]} radius={0.1} position={[0, 1.34, -0.55]}>
        <meshStandardMaterial color="#e7eaeb" metalness={0.4} roughness={0.45} />
      </RoundedBox>
      <mesh position={[0, 1.35, -1.1]}><boxGeometry args={[0.7, 0.2, 0.04]} /><meshStandardMaterial color="#0a2638" emissive="#4de3ff" emissiveIntensity={0.25} /></mesh>
      <mesh position={[0, 1.82, -0.5]}><cylinderGeometry args={[0.035, 0.035, 0.9, 8]} /><meshStandardMaterial color="#8e9aa3" metalness={0.8} /></mesh>
      <group ref={mast} position={[0, 2.28, -0.5]}>
        <mesh><boxGeometry args={[0.5, 0.2, 0.25]} /><meshStandardMaterial color="#c9d4db" metalness={0.6} /></mesh>
        <mesh position={[0, 0, -0.14]}><boxGeometry args={[0.36, 0.1, 0.03]} /><meshStandardMaterial color="#0a2233" emissive="#4de3ff" emissiveIntensity={0.6} /></mesh>
      </group>
      <mesh position={[0.72, 1.16, 0.9]}><boxGeometry args={[0.08, 0.08, 1.0]} /><meshStandardMaterial color="#8e9aa3" metalness={0.8} /></mesh>
      <mesh position={[0.72, 1.16, 1.45]}><sphereGeometry args={[0.1, 12, 10]} /><meshStandardMaterial color="#4de3ff" emissive="#4de3ff" emissiveIntensity={0.6} /></mesh>
      {[-1, 1].flatMap((side) => [-1, 0, 1].map((row) => {
        const index = (side === -1 ? 0 : 3) + (row + 1);
        return (
          <group key={`${side}-${row}`} position={[side * 1.0, 0.52, row * 0.95]}>
            <mesh ref={(el) => { if (el) wheels.current[index] = el; }} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.45, 0.45, 0.22, 18]} />
              <meshStandardMaterial color="#2b333b" roughness={0.92} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.19, 0.19, 0.24, 12]} /><meshStandardMaterial color="#aab6bd" metalness={0.8} roughness={0.3} /></mesh>
          </group>
        );
      }))}
      <pointLight position={[0, 1.1, -1.6]} color="#ffe1b0" intensity={1.2} distance={9} />
    </group>
  );
}
