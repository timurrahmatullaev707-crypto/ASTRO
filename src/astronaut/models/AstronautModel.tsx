import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { damp } from '@/utils/math';

export function AstronautModel({
  walking = false,
  running = false,
  grounded = true,
  jumping = false,
  falling = false,
  speed = 0,
  suitColor = '#e8edf0',
}: {
  walking?: boolean;
  running?: boolean;
  grounded?: boolean;
  jumping?: boolean;
  falling?: boolean;
  speed?: number;
  suitColor?: string;
}) {
  const root = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const phase = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const stride = walking ? (running ? 12 : 7) : 1.1;
    phase.current += dt * stride;
    const swing = walking ? Math.sin(phase.current) * (running ? 0.72 : 0.46) : 0;
    const idle = Math.sin(phase.current) * 0.025;
    const airArm = jumping ? -1.45 : falling ? -0.95 : 0;
    const airLeg = jumping ? 0.58 : falling ? 0.3 : 0;

    if (leftLeg.current) leftLeg.current.rotation.x = damp(leftLeg.current.rotation.x, grounded ? swing : airLeg, 12, dt);
    if (rightLeg.current) rightLeg.current.rotation.x = damp(rightLeg.current.rotation.x, grounded ? -swing : airLeg, 12, dt);
    if (leftArm.current) {
      leftArm.current.rotation.x = damp(leftArm.current.rotation.x, grounded ? -swing * 0.75 : airArm, 10, dt);
      leftArm.current.rotation.z = damp(leftArm.current.rotation.z, falling ? -0.5 : 0, 8, dt);
    }
    if (rightArm.current) {
      rightArm.current.rotation.x = damp(rightArm.current.rotation.x, grounded ? swing * 0.75 : airArm, 10, dt);
      rightArm.current.rotation.z = damp(rightArm.current.rotation.z, falling ? 0.5 : 0, 8, dt);
    }
    if (torso.current) {
      torso.current.rotation.x = damp(torso.current.rotation.x, walking ? 0.06 + Math.min(0.1, speed * 0.008) : idle, 8, dt);
      torso.current.rotation.z = damp(torso.current.rotation.z, walking ? Math.sin(phase.current) * 0.045 : 0, 8, dt);
    }
    if (root.current) {
      const bob = walking ? Math.abs(Math.sin(phase.current)) * (running ? 0.075 : 0.04) : idle * 0.35;
      root.current.position.y = damp(root.current.position.y, bob, 10, dt);
    }
  });

  const suit = <meshStandardMaterial color={suitColor} roughness={0.68} metalness={0.05} />;
  const joint = <meshStandardMaterial color="#71808d" roughness={0.42} metalness={0.6} />;

  return (
    <group ref={root} scale={0.95}>
      <group ref={torso}>
        <RoundedBox args={[0.56, 0.72, 0.36]} radius={0.13} position={[0, 1.16, 0]}><meshStandardMaterial color={suitColor} roughness={0.6} /></RoundedBox>
        <mesh position={[0, 1.17, 0.21]}><boxGeometry args={[0.3, 0.08, 0.02]} /><meshStandardMaterial color="#4de3ff" emissive="#4de3ff" emissiveIntensity={0.8} /></mesh>
        <RoundedBox args={[0.42, 0.52, 0.24]} radius={0.06} position={[0, 1.2, -0.28]}><meshStandardMaterial color="#b8c4cc" roughness={0.5} metalness={0.3} /></RoundedBox>
        <mesh position={[0, 1.68, 0.02]}><sphereGeometry args={[0.29, 24, 16]} />{suit}</mesh>
        <mesh position={[0, 1.69, 0.23]} scale={[0.92, 0.74, 0.45]}><sphereGeometry args={[0.26, 24, 16]} /><meshStandardMaterial color="#102a3e" metalness={0.85} roughness={0.06} emissive="#0c3b57" emissiveIntensity={0.35} /></mesh>
        <mesh position={[0.13, 1.76, 0.34]}><sphereGeometry args={[0.035, 8, 8]} /><meshBasicMaterial color="#8ff3ff" /></mesh>
      </group>
      {[-1, 1].map((side) => (
        <group key={side}>
          <group ref={side === -1 ? leftArm : rightArm} position={[side * 0.38, 1.42, 0]}>
            <mesh position={[0, -0.23, 0]}><capsuleGeometry args={[0.09, 0.34, 6, 10]} />{suit}</mesh>
            <mesh position={[0, -0.48, 0]}><sphereGeometry args={[0.1, 12, 10]} />{joint}</mesh>
          </group>
          <group ref={side === -1 ? leftLeg : rightLeg} position={[side * 0.16, 0.82, 0]}>
            <mesh position={[0, -0.32, 0]}><capsuleGeometry args={[0.12, 0.42, 6, 10]} />{suit}</mesh>
            <mesh position={[0, -0.68, 0.06]}><boxGeometry args={[0.21, 0.12, 0.36]} />{joint}</mesh>
          </group>
        </group>
      ))}
      <pointLight position={[0, 1.4, 0.4]} color="#9fe8ff" intensity={0.35} distance={2.5} />
    </group>
  );
}
