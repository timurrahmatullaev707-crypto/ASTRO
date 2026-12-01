import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import {
  makeGlowTexture, makeHullPanelTexture, makeShipDecalTexture, makeSolarPanelTexture,
} from '@/utils/textures';

interface ShipModelProps {
  shipId: string;
  hullColor: string;
  glowColor: string;
  throttle?: number;
  scale?: number;
  landingGear?: boolean;
}

type Vec3 = [number, number, number];

function Hull({ color, bump = 0.01 }: { color: string; bump?: number }) {
  const panel = useMemo(() => makeHullPanelTexture(), []);
  return (
    <meshStandardMaterial
      color={color}
      metalness={0.62}
      roughness={0.44}
      roughnessMap={panel}
      bumpMap={panel}
      bumpScale={bump}
      envMapIntensity={1.05}
    />
  );
}

function Detail() {
  return <meshStandardMaterial color="#17232e" metalness={0.92} roughness={0.3} envMapIntensity={0.9} />;
}

function Gold() {
  return <meshStandardMaterial color="#b58d4f" metalness={1} roughness={0.34} envMapIntensity={1.25} />;
}

function Glass() {
  return (
    <meshPhysicalMaterial
      color="#061b2b"
      metalness={0.22}
      roughness={0.04}
      clearcoat={1}
      clearcoatRoughness={0.06}
      transparent
      opacity={0.92}
      emissive="#0a2d48"
      emissiveIntensity={0.65}
      envMapIntensity={1.4}
    />
  );
}

function Radiator() {
  return <meshStandardMaterial color="#d4dde4" metalness={0.42} roughness={0.52} envMapIntensity={0.9} />;
}

function SolarMaterial() {
  const texture = useMemo(() => makeSolarPanelTexture(), []);
  return (
    <meshStandardMaterial
      map={texture}
      color="#cfd8ff"
      metalness={0.42}
      roughness={0.3}
      emissive="#10284a"
      emissiveIntensity={0.24}
      envMapIntensity={1.1}
    />
  );
}

function Decal({ label, position, rotation = [0, 0, 0], width = 0.62, height = 0.16 }: {
  label: string;
  position: Vec3;
  rotation?: Vec3;
  width?: number;
  height?: number;
}) {
  const texture = useMemo(() => makeShipDecalTexture(label), [label]);
  return (
    <mesh position={position} rotation={rotation} scale={[width, height, 1]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
  );
}

function Rcs({ position, rotation = [0, 0, 0], color }: { position: Vec3; rotation?: Vec3; color: string }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh><boxGeometry args={[0.12, 0.09, 0.12]} /><Detail /></mesh>
      <mesh position={[0, 0, 0.063]}><circleGeometry args={[0.028, 12]} /><meshBasicMaterial color={color} toneMapped={false} /></mesh>
      <mesh position={[0, 0, -0.063]} rotation={[0, Math.PI, 0]}><circleGeometry args={[0.028, 12]} /><meshBasicMaterial color={color} toneMapped={false} /></mesh>
    </group>
  );
}

function Antenna({ position, rotation = [0, 0, 0], length = 0.55, color = '#ff6b73' }: {
  position: Vec3;
  rotation?: Vec3;
  length?: number;
  color?: string;
}) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, length / 2, 0]}><cylinderGeometry args={[0.012, 0.02, length, 8]} /><Detail /></mesh>
      <mesh position={[0, length, 0]}><sphereGeometry args={[0.026, 8, 6]} /><meshBasicMaterial color={color} toneMapped={false} /></mesh>
    </group>
  );
}

/** Parabolik antenna: real zondlardagi kabi ochiq reflektor + fokus. */
function Dish({ position, rotation = [0, 0, 0], size = 0.3 }: { position: Vec3; rotation?: Vec3; size?: number }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, size * 0.28, 0]}><cylinderGeometry args={[0.022, 0.032, size * 0.56, 8]} /><Detail /></mesh>
      <mesh position={[0, size * 0.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <sphereGeometry args={[size, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2.5]} />
        <meshStandardMaterial color="#d8e0e6" metalness={0.48} roughness={0.42} side={THREE.DoubleSide} envMapIntensity={1.1} />
      </mesh>
      <mesh position={[0, size * 1.02, 0]}><sphereGeometry args={[0.034, 8, 6]} /><Gold /></mesh>
      <mesh position={[0, size * 1.02, 0]}><cylinderGeometry args={[0.008, 0.008, size * 0.38, 6]} /><Detail /></mesh>
    </group>
  );
}

function SolarWing({ side, position, span = 1.35, width = 0.52 }: {
  side: -1 | 1;
  position: Vec3;
  span?: number;
  width?: number;
}) {
  return (
    <group position={position}>
      <mesh position={[side * 0.08, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.04, 0.04, 0.24, 10]} />
        <Detail />
      </mesh>
      <mesh position={[side * (span * 0.5 + 0.12), 0, 0]}>
        <boxGeometry args={[span, 0.026, width]} />
        <SolarMaterial />
      </mesh>
      <mesh position={[side * (span * 0.5 + 0.12), 0, 0]}>
        <boxGeometry args={[span + 0.035, 0.034, width + 0.035]} />
        <meshStandardMaterial color="#96a3ad" metalness={0.8} roughness={0.32} transparent opacity={0.32} />
      </mesh>
      {[-1, 1].map((zSide) => (
        <mesh key={zSide} position={[side * (span * 0.5 + 0.12), 0, zSide * width * 0.5]}>
          <boxGeometry args={[span, 0.02, 0.018]} />
          <Detail />
        </mesh>
      ))}
    </group>
  );
}

function RadiatorPanel({ position, rotation = [0, 0, 0], width = 0.42, length = 0.75 }: {
  position: Vec3;
  rotation?: Vec3;
  width?: number;
  length?: number;
}) {
  return (
    <group position={position} rotation={rotation}>
      <mesh><boxGeometry args={[width, 0.022, length]} /><Radiator /></mesh>
      {[-0.5, 0, 0.5].map((offset) => (
        <mesh key={offset} position={[0, 0.014, offset * length]}>
          <boxGeometry args={[width * 0.92, 0.012, 0.014]} />
          <Detail />
        </mesh>
      ))}
    </group>
  );
}

function DockingPort({ position, rotation = [0, 0, 0] }: { position: Vec3; rotation?: Vec3 }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh><cylinderGeometry args={[0.12, 0.14, 0.09, 20]} /><Detail /></mesh>
      <mesh><torusGeometry args={[0.095, 0.012, 8, 24]} /><meshStandardMaterial color="#c9d3da" metalness={0.8} roughness={0.28} /></mesh>
      <mesh position={[0, 0.055, 0]}><circleGeometry args={[0.075, 20]} /><meshBasicMaterial color="#9fe7ff" transparent opacity={0.35} toneMapped={false} /></mesh>
    </group>
  );
}

function Engine({ position, color, throttle, radius = 0.16 }: { position: Vec3; color: string; throttle: number; radius?: number }) {
  const flame = useRef<THREE.Mesh>(null);
  const light = useRef<THREE.PointLight>(null);
  const glow = useMemo(() => makeGlowTexture('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)'), []);
  useEffect(() => () => glow.dispose(), [glow]);

  useFrame(({ clock }) => {
    const flicker = 0.88 + Math.sin(clock.elapsedTime * 24 + position[0] * 7) * 0.12;
    const power = Math.max(0.12, throttle) * flicker;
    if (flame.current) {
      flame.current.scale.set(1, 1, 0.35 + power * 1.8);
      flame.current.position.z = radius * 1.55 + power * 0.36;
    }
    if (light.current) light.current.intensity = power * 1.5;
  });

  return (
    <group position={position}>
      {/* Gimbal + outer casing */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 1.08, radius * 1.16, 0.2, 20]} />
        <Detail />
      </mesh>
      <mesh position={[0, 0, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 1.36, radius * 1.08, 0.38, 20, 1, true]} />
        <meshStandardMaterial color="#111a22" metalness={0.94} roughness={0.28} side={THREE.DoubleSide} envMapIntensity={1.1} />
      </mesh>
      <mesh position={[0, 0, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius * 1.18, 0.018, 8, 24]} />
        <meshStandardMaterial color="#77828c" metalness={0.95} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0, 0.3]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius * 1.3, 0.015, 8, 24]} />
        <meshStandardMaterial color="#5f6a74" metalness={0.9} roughness={0.26} />
      </mesh>
      <mesh position={[0, 0, 0.315]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[radius * 1.06, 20]} />
        <meshBasicMaterial color={color} transparent opacity={0.42} blending={THREE.AdditiveBlending} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={flame} position={[0, 0, radius * 1.55]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[radius * 0.82, 1.05, 18, 1, true]} />
        <meshBasicMaterial color={color} transparent opacity={0.62} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <sprite position={[0, 0, 0.38]} scale={[radius * 5, radius * 5, 1]}>
        <spriteMaterial map={glow} color={color} blending={THREE.AdditiveBlending} transparent opacity={0.72} depthWrite={false} toneMapped={false} />
      </sprite>
      <pointLight ref={light} color={color} intensity={0.4} distance={5} decay={2} />
    </group>
  );
}

function Explorer({ hull, glow, throttle }: { hull: string; glow: string; throttle: number }) {
  return (
    <group>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.34, 0.46, 2.6, 24]} /><Hull color={hull} /></mesh>
      <mesh position={[0, 0, -1.62]} rotation={[-Math.PI / 2, 0, 0]}><coneGeometry args={[0.34, 1.0, 24]} /><Hull color={hull} /></mesh>
      <mesh position={[0, 0, -2.12]}><sphereGeometry args={[0.11, 16, 12]} /><Detail /></mesh>
      <mesh position={[0, 0.22, -0.6]} scale={[0.73, 0.36, 1.16]}><sphereGeometry args={[0.45, 24, 16]} /><Glass /></mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.27, 0.22, -0.6]} rotation={[0, 0, side * 0.12]}><boxGeometry args={[0.035, 0.24, 0.9]} /><Detail /></mesh>
      ))}
      <mesh position={[0, 0.405, -0.6]} rotation={[0.08, 0, 0]}><boxGeometry args={[0.6, 0.05, 0.9]} /><Detail /></mesh>
      <mesh position={[0, -0.36, 0.25]}><boxGeometry args={[0.5, 0.16, 1.9]} /><Detail /></mesh>
      <mesh position={[0, -0.27, -0.2]}><boxGeometry args={[0.42, 0.08, 0.55]} /><Gold /></mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.96, -0.02, 0.46]} rotation={[0, side * -0.28, side * 0.04]}>
            <RoundedBox args={[1.55, 0.09, 1.0]} radius={0.04}><Hull color={hull} /></RoundedBox>
          </mesh>
          <mesh position={[side * 1.62, -0.01, 0.46]} rotation={[0, side * -0.28, side * 0.04]}>
            <boxGeometry args={[0.12, 0.065, 0.78]} /><Detail />
          </mesh>
          <mesh position={[side * 1.72, 0.02, 0.42]}><sphereGeometry args={[0.035, 10, 8]} /><meshBasicMaterial color={side < 0 ? '#ff5a62' : '#5dff9d'} toneMapped={false} /></mesh>
          <Engine position={[side * 1.44, 0, 0.9]} color={glow} throttle={throttle} radius={0.13} />
          <Rcs position={[side * 1.2, 0.08, 0.02]} rotation={[0, side * -0.28, 0]} color={glow} />
          <Rcs position={[side * 1.2, -0.08, 0.92]} rotation={[0, side * -0.28, 0]} color={glow} />
          <Decal label="EX-1" position={[side * 1.0, 0.032, 0.46]} rotation={[-Math.PI / 2, 0, side * 0.28]} width={0.5} height={0.125} />
          <RadiatorPanel position={[side * 0.36, 0.22, 0.45]} rotation={[0, 0, side * 0.1]} width={0.12} length={0.72} />
        </group>
      ))}
      <mesh position={[0, 0.45, 0.86]} rotation={[0.1, 0, 0]}><boxGeometry args={[0.07, 0.72, 0.5]} /><Hull color={hull} /></mesh>
      <mesh position={[0, 0.82, 0.86]}><boxGeometry args={[0.09, 0.08, 0.42]} /><Detail /></mesh>
      <Antenna position={[0.2, 0.42, 0.64]} length={0.55} />
      <DockingPort position={[0, 0.34, -0.98]} rotation={[0.2, 0, 0]} />
      <Decal label="ASTROX" position={[-0.32, 0.04, -0.1]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} width={0.75} height={0.16} />
    </group>
  );
}

function Discovery({ hull, glow, throttle }: { hull: string; glow: string; throttle: number }) {
  return (
    <group>
      <RoundedBox args={[1.0, 0.56, 2.7]} radius={0.16}><Hull color={hull} /></RoundedBox>
      <mesh position={[0, 0, -1.62]} rotation={[-Math.PI / 2, 0, 0]}><coneGeometry args={[0.5, 0.85, 24]} /><Hull color={hull} /></mesh>
      <mesh position={[0, 0.31, -0.5]} scale={[0.8, 0.4, 0.9]}><sphereGeometry args={[0.5, 24, 16]} /><Glass /></mesh>
      <mesh position={[0, 0.52, -1.0]}><boxGeometry args={[0.55, 0.035, 0.9]} /><Detail /></mesh>
      <mesh position={[0, -0.3, 0.1]}><boxGeometry args={[0.78, 0.16, 1.7]} /><Gold /></mesh>
      <mesh position={[0, 0.58, 0.55]} rotation={[-0.24, 0, 0]}><boxGeometry args={[0.66, 0.08, 0.95]} /><Hull color={hull} /></mesh>
      <Dish position={[0, 0.76, 0.35]} rotation={[0.22, 0, 0]} size={0.28} />
      <RadiatorPanel position={[0, 0.42, 1.15]} width={0.62} length={0.62} />
      <Antenna position={[-0.28, 0.38, -1.28]} length={0.6} />
      <Antenna position={[0.28, 0.38, -1.28]} length={0.42} color="#7fe8ff" />
      {[-1, 1].map((side) => (
        <group key={side}>
          <SolarWing side={side as -1 | 1} position={[side * 0.52, -0.02, 0.35]} span={1.2} width={0.58} />
          <mesh position={[side * 0.52, 0.08, 1.42]}><boxGeometry args={[0.28, 0.16, 0.32]} /><meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={0.8} /></mesh>
          <Rcs position={[side * 0.55, 0.22, -0.72]} color={glow} />
          <Rcs position={[side * 0.55, -0.2, 1.1]} color={glow} />
          <Engine position={[side * 0.42, -0.02, 1.5]} color={glow} throttle={throttle} radius={0.18} />
          <Decal label="DS-4" position={[side * 0.29, 0.02, -0.2]} rotation={[0, side * Math.PI / 2, 0]} width={0.48} height={0.12} />
        </group>
      ))}
      <mesh position={[0, 0.15, 1.55]}><boxGeometry args={[0.55, 0.32, 0.32]} /><Detail /></mesh>
      <mesh position={[0, 0.26, 1.68]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.11, 0.018, 8, 20]} /><Gold /></mesh>
    </group>
  );
}

function Voyager({ hull, glow, throttle }: { hull: string; glow: string; throttle: number }) {
  return (
    <group>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.36, 0.5, 3.5, 24]} /><Hull color={hull} /></mesh>
      <mesh position={[0, 0, -2.05]} rotation={[-Math.PI / 2, 0, 0]}><coneGeometry args={[0.36, 1.1, 24]} /><Hull color={hull} /></mesh>
      <mesh position={[0, 0.27, -1.0]} scale={[0.68, 0.36, 1.2]}><sphereGeometry args={[0.44, 24, 16]} /><Glass /></mesh>
      <mesh position={[0, 0, 0.45]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.51, 0.51, 0.55, 24]} /><Gold /></mesh>
      <mesh position={[0, -0.4, -0.15]}><boxGeometry args={[0.5, 0.1, 1.5]} /><Detail /></mesh>
      <Dish position={[0.26, 0.66, 0.8]} rotation={[0.16, 0, -0.18]} size={0.26} />
      <Antenna position={[-0.26, 0.52, 1.3]} length={0.8} />
      <RadiatorPanel position={[0, 0.45, -0.65]} width={0.52} length={0.7} />
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.72, 0, 0.55]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.27, 0.27, 2.2, 20]} /><Hull color={hull} /></mesh>
          <mesh position={[side * 0.72, 0, -0.58]} rotation={[-Math.PI / 2, 0, 0]}><coneGeometry args={[0.27, 0.5, 20]} /><Detail /></mesh>
          <mesh position={[side * 0.72, 0, 1.68]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.3, 0.025, 8, 24]} /><Detail /></mesh>
          <SolarWing side={side as -1 | 1} position={[side * 0.9, 0.02, 0.2]} span={1.6} width={0.62} />
          <mesh position={[side * 0.42, -0.44, 0.8]}><boxGeometry args={[0.09, 0.08, 1.55]} /><meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={0.55} /></mesh>
          <Rcs position={[side * 0.78, 0.28, -0.3]} color={glow} />
          <Rcs position={[side * 0.78, -0.28, 0.5]} color={glow} />
          <Engine position={[side * 0.42, 0.2, 1.9]} color={glow} throttle={throttle} radius={0.15} />
          <Engine position={[side * 0.42, -0.2, 1.9]} color={glow} throttle={throttle} radius={0.15} />
          <Decal label="VG-7" position={[side * 0.98, 0.03, 0.2]} rotation={[-Math.PI / 2, 0, 0]} width={0.55} height={0.14} />
        </group>
      ))}
      <mesh position={[0, 0.55, 1.55]}><cylinderGeometry args={[0.035, 0.035, 0.45, 8]} /><Detail /></mesh>
    </group>
  );
}

function Titan({ hull, glow, throttle }: { hull: string; glow: string; throttle: number }) {
  return (
    <group>
      <RoundedBox args={[1.5, 0.9, 3.2]} radius={0.2}><Hull color={hull} /></RoundedBox>
      <RoundedBox args={[1.12, 0.5, 0.9]} radius={0.12} position={[0, 0.1, -1.88]}><Hull color={hull} /></RoundedBox>
      <mesh position={[0, 0.2, -2.36]}><boxGeometry args={[0.7, 0.22, 0.12]} /><meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={0.9} /></mesh>
      <mesh position={[0, 0.6, -0.65]} scale={[0.72, 0.36, 0.82]}><sphereGeometry args={[0.44, 24, 16]} /><Glass /></mesh>
      <mesh position={[0, 0.36, 0.3]}><boxGeometry args={[1.22, 0.12, 1.9]} /><Gold /></mesh>
      <RadiatorPanel position={[0, 0.62, 0.75]} width={0.86} length={0.84} />
      <Dish position={[-0.36, 0.58, -1.2]} rotation={[0.15, 0, 0.22]} size={0.22} />
      <Antenna position={[0.42, 0.52, 1.25]} length={0.65} />
      <DockingPort position={[0, 0.27, 1.75]} rotation={[Math.PI / 2, 0, 0]} />
      {[-1, 1].map((side) => (
        <group key={side}>
          <RoundedBox args={[0.64, 0.66, 1.7]} radius={0.08} position={[side * 1.05, 0, 0.4]}><Hull color={hull} /></RoundedBox>
          <mesh position={[side * 1.05, 0.07, -0.48]}><boxGeometry args={[0.58, 0.07, 0.5]} /><Detail /></mesh>
          <mesh position={[side * 1.05, -0.07, 1.24]}><boxGeometry args={[0.58, 0.07, 0.4]} /><Gold /></mesh>
          <SolarWing side={side as -1 | 1} position={[side * 0.92, -0.28, 0.1]} span={1.15} width={0.48} />
          <Rcs position={[side * 0.8, 0.3, -0.9]} color={glow} />
          <Rcs position={[side * 0.8, -0.3, -0.9]} color={glow} />
          <Engine position={[side * 0.48, 0.22, 1.78]} color={glow} throttle={throttle} radius={0.21} />
          <Engine position={[side * 0.48, -0.22, 1.78]} color={glow} throttle={throttle} radius={0.21} />
          <mesh position={[side * 0.95, -0.72, 0.95]}><cylinderGeometry args={[0.12, 0.18, 0.7, 10]} /><Detail /></mesh>
          <mesh position={[side * 1.15, -1.08, 1.05]}><boxGeometry args={[0.46, 0.08, 0.56]} /><Detail /></mesh>
          <Decal label="TT-9" position={[side * 1.08, 0.08, 0.4]} rotation={[-Math.PI / 2, 0, 0]} width={0.55} height={0.14} />
        </group>
      ))}
      {[-0.7, 0, 0.7].map((offset) => (
        <mesh key={offset} position={[offset, 0.14, 1.52]}><boxGeometry args={[0.5, 0.38, 0.4]} /><Detail /></mesh>
      ))}
      <mesh position={[0, 1.0, 0.4]}><boxGeometry args={[0.12, 0.55, 1.8]} /><Detail /></mesh>
    </group>
  );
}

function Orion({ hull, glow, throttle }: { hull: string; glow: string; throttle: number }) {
  return (
    <group>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.3, 0.48, 3.1, 24]} /><Hull color={hull} /></mesh>
      <mesh position={[0, 0, -2.05]} rotation={[-Math.PI / 2, 0, 0]}><coneGeometry args={[0.3, 1.3, 24]} /><Hull color={hull} /></mesh>
      <mesh position={[0, 0.21, -0.85]} scale={[0.62, 0.33, 1.3]}><sphereGeometry args={[0.44, 24, 16]} /><Glass /></mesh>
      <mesh position={[0, 0.39, -0.85]}><boxGeometry args={[0.55, 0.04, 1.0]} /><Detail /></mesh>
      <mesh position={[0, -0.35, 0.15]}><boxGeometry args={[0.4, 0.12, 1.5]} /><Gold /></mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 1.05, -0.05, 0.55]} rotation={[0, side * -0.42, side * 0.12]}>
            <RoundedBox args={[1.8, 0.075, 1.15]} radius={0.03}><Hull color={hull} /></RoundedBox>
          </mesh>
          <mesh position={[side * 1.82, 0.02, 0.25]} rotation={[0, side * -0.42, side * 0.12]}>
            <boxGeometry args={[0.08, 0.06, 0.9]} /><Detail />
          </mesh>
          <mesh position={[side * 1.9, 0.04, 0.1]}><sphereGeometry args={[0.035, 10, 8]} /><meshBasicMaterial color={side < 0 ? '#ff5a62' : '#5dff9d'} toneMapped={false} /></mesh>
          <Rcs position={[side * 1.3, 0.1, 0.45]} rotation={[0, side * -0.42, 0]} color={glow} />
          <mesh position={[side * 0.38, -0.35, 0.8]}><boxGeometry args={[0.07, 0.6, 0.95]} /><Detail /></mesh>
          <Engine position={[side * 0.9, 0, 1.05]} color={glow} throttle={throttle} radius={0.14} />
          <SolarWing side={side as -1 | 1} position={[side * 0.62, 0.02, -0.1]} span={0.55} width={0.3} />
          <Decal label="OR-3" position={[side * 1.1, 0.035, 0.55]} rotation={[-Math.PI / 2, 0, side * 0.42]} width={0.5} height={0.125} />
        </group>
      ))}
      <Engine position={[0, -0.05, 1.7]} color={glow} throttle={throttle} radius={0.2} />
      <mesh position={[0, 0.46, 0.95]}><boxGeometry args={[0.1, 0.32, 1.05]} /><Detail /></mesh>
      <Antenna position={[0, 0.5, 0.15]} length={0.45} color="#d6b3ff" />
      <DockingPort position={[0, 0.32, -1.1]} rotation={[0.18, 0, 0]} />
      <RadiatorPanel position={[0, 0.38, -0.1]} width={0.4} length={0.5} />
    </group>
  );
}

export function ShipModel({ shipId, hullColor, glowColor, throttle = 0.2, scale = 1, landingGear = false }: ShipModelProps) {
  const ship = useRef<THREE.Group>(null);
  const glow = useMemo(() => makeGlowTexture('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)'), []);
  useEffect(() => () => glow.dispose(), [glow]);

  useFrame(({ clock }) => {
    if (ship.current) ship.current.rotation.z = Math.sin(clock.elapsedTime * 0.4) * 0.006;
  });

  const common = { hull: hullColor, glow: glowColor, throttle };
  return (
    <group ref={ship} scale={scale}>
      {shipId === 'discovery' && <Discovery {...common} />}
      {shipId === 'voyager' && <Voyager {...common} />}
      {shipId === 'titan' && <Titan {...common} />}
      {shipId === 'orion' && <Orion {...common} />}
      {!['discovery', 'voyager', 'titan', 'orion'].includes(shipId) && <Explorer {...common} />}
      {landingGear && [-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.9, -0.72, 0.7]} rotation={[0.18, 0, side * 0.12]}>
            <cylinderGeometry args={[0.05, 0.055, 0.9, 10]} />
            <Detail />
          </mesh>
          <mesh position={[side * 0.96, -1.14, 0.78]} rotation={[0, 0, side * 0.12]}>
            <boxGeometry args={[0.48, 0.07, 0.58]} />
            <Detail />
          </mesh>
          <mesh position={[side * 0.9, -0.3, 0.7]}>
            <cylinderGeometry args={[0.07, 0.07, 0.18, 10]} />
            <Gold />
          </mesh>
        </group>
      ))}
      <sprite position={[0, 0, 1.5]} scale={[1.6, 1.6, 1]}>
        <spriteMaterial map={glow} color={glowColor} blending={THREE.AdditiveBlending} transparent opacity={0.25} depthWrite={false} toneMapped={false} />
      </sprite>
    </group>
  );
}
