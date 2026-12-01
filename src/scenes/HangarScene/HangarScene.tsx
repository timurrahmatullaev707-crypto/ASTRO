import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Grid, OrbitControls } from '@react-three/drei';
import gsap from 'gsap';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { ShipModel } from '@/spacecraft/models/ShipModel';
import { SceneCanvas } from '@/scenes/common/SceneCanvas';
import { makeGlowTexture } from '@/utils/textures';

export type CameraAngle = 'front' | 'side' | 'top' | 'rear';

const ANGLES: Record<CameraAngle, [number, number, number]> = {
  front: [0, 3.2, 9],
  side: [9, 3.4, 0],
  top: [0.01, 11, 0.02],
  rear: [0, 3.4, -9],
};

function Doors() {
  const left = useRef<THREE.Group>(null);
  const right = useRef<THREE.Group>(null);
  const elapsed = useRef(0);
  useFrame((_, delta) => {
    elapsed.current += delta;
    const open = THREE.MathUtils.smoothstep(elapsed.current, 0.6, 3.6);
    if (left.current) left.current.position.x = -3.4 - open * 5.5;
    if (right.current) right.current.position.x = 3.4 + open * 5.5;
  });
  return (
    <group position={[0, 0, -16]}>
      {[-1, 1].map((side) => (
        <group key={side} ref={side === -1 ? left : right} position={[side * 3.4, 0, 0]}>
          <mesh position={[0, 4, 0]}><boxGeometry args={[6.8, 8, 0.4]} /><meshStandardMaterial color="#101b28" metalness={0.75} roughness={0.45} /></mesh>
          {[1, 2, 3].map((row) => (
            <mesh key={row} position={[0, row * 1.8, 0.25]}><boxGeometry args={[6.4, 0.08, 0.06]} /><meshStandardMaterial color="#1d3b50" emissive="#1d5877" emissiveIntensity={0.4} /></mesh>
          ))}
        </group>
      ))}
      <mesh position={[0, 8.2, 0]}><boxGeometry args={[20, 0.6, 0.8]} /><meshStandardMaterial color="#172533" metalness={0.8} /></mesh>
    </group>
  );
}

function HangarCamera({ angle, autoRotate }: { angle: CameraAngle; autoRotate: boolean }) {
  const controls = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const previous = useRef<CameraAngle | null>(null);

  useEffect(() => {
    if (previous.current === angle) return;
    previous.current = angle;
    gsap.to(camera.position, { x: ANGLES[angle][0], y: ANGLES[angle][1], z: ANGLES[angle][2], duration: 1.1, ease: 'power2.inOut' });
    if (controls.current) {
      gsap.to(controls.current.target, { x: 0, y: 1.1, z: 0, duration: 1.1, ease: 'power2.inOut' });
    }
  }, [angle, camera]);

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      autoRotate={autoRotate}
      autoRotateSpeed={0.6}
      enableDamping
      dampingFactor={0.06}
      minDistance={4}
      maxDistance={18}
      minPolarAngle={0.15}
      maxPolarAngle={Math.PI / 2.05}
      target={[0, 1.1, 0]}
    />
  );
}

function Platform({ color }: { color: string }) {
  const ring = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => { if (ring.current) ring.current.rotation.z += delta * 0.2; });
  return (
    <group>
      <mesh position={[0, -0.65, 0]} receiveShadow><cylinderGeometry args={[3.4, 3.8, 0.3, 64]} /><meshStandardMaterial color="#14202c" metalness={0.8} roughness={0.3} /></mesh>
      <mesh ref={ring} position={[0, -0.49, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.8, 2.95, 80]} />
        <meshBasicMaterial color={color} transparent opacity={0.8} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <mesh position={[0, -0.48, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.2, 3.25, 80]} />
        <meshBasicMaterial color="#4de3ff" transparent opacity={0.3} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function HangarContent({ shipId, hullColor, glowColor, angle, autoRotate }: {
  shipId: string; hullColor: string; glowColor: string; angle: CameraAngle; autoRotate: boolean;
}) {
  const glow = useRef<THREE.Sprite>(null);
  const texture = makeGlowTexture('rgba(180,240,255,0.6)', 'rgba(20,90,140,0)');
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <>
      <ambientLight intensity={0.55} color="#9dbbd4" />
      <spotLight position={[0, 10, 5]} angle={0.75} penumbra={0.9} intensity={90} color="#cfe8ff" castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[-7, 4, 2]} intensity={28} color="#2a9fd6" distance={22} />
      <pointLight position={[7, 4, -2]} intensity={22} color="#ffb765" distance={20} />
      <Grid position={[0, -0.82, 0]} args={[60, 60]} cellSize={1} cellThickness={0.5} cellColor="#0d3348" sectionSize={5} sectionThickness={1} sectionColor="#1c5e7d" fadeDistance={45} fadeStrength={1.6} infiniteGrid={false} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.83, 0]} receiveShadow><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#080e17" roughness={0.9} metalness={0.1} /></mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 11, 3, -2]}>
          <mesh><boxGeometry args={[0.6, 8, 34]} /><meshStandardMaterial color="#0c1622" metalness={0.7} roughness={0.5} /></mesh>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} position={[-side * 0.35, -1.5 + i * 1.7, -8 + i * 4]}>
              <boxGeometry args={[0.08, 0.14, 3.4]} /><meshStandardMaterial color="#4de3ff" emissive="#4de3ff" emissiveIntensity={0.8} toneMapped={false} />
            </mesh>
          ))}
        </group>
      ))}
      <Doors />
      <Platform color={glowColor} />
      <group position={[0, 1.05, 0]} scale={1.15}>
        <ShipModel shipId={shipId} hullColor={hullColor} glowColor={glowColor} throttle={0.3} landingGear />
      </group>
      <sprite ref={glow} position={[0, 1.2, 0]} scale={[10, 10, 1]}>
        <spriteMaterial map={texture} color={glowColor} blending={THREE.AdditiveBlending} transparent opacity={0.12} depthWrite={false} />
      </sprite>
      <HangarCamera angle={angle} autoRotate={autoRotate} />
    </>
  );
}

export function HangarScene(props: { shipId: string; hullColor: string; glowColor: string; angle: CameraAngle; autoRotate: boolean }) {
  return (
    <SceneCanvas camera={{ position: [0, 3.2, 9], fov: 48 }} effects>
      <HangarContent {...props} />
    </SceneCanvas>
  );
}
