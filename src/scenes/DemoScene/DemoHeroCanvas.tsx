import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Planet } from '@/planets/Planet';
import { SceneCanvas } from '@/scenes/common/SceneCanvas';
import { Starfield } from '@/scenes/common/Starfield';
import { SharedSunLight } from '@/systems/environment/lighting';
import { ShipModel } from '@/spacecraft/models/ShipModel';
import { makeGlowTexture } from '@/utils/textures';
import { useAppStore } from '@/store/useAppStore';
import { BODY_MAP } from '@/data/planets';
import type { BodyId } from '@/types';

const FOCUS = new THREE.Vector3(3.35, -0.15, 0);
const LOOK = new THREE.Vector3(0.65, -0.05, 0);
const FAR_POS = new THREE.Vector3(-7.5, 4.2, 27);
const NEAR_POS = new THREE.Vector3(0.55, 0.3, 8.6);
const FAR_LOOK = new THREE.Vector3(2.2, 0.2, 0);

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

/** Kirishda kamera chuqur kosmosdan sayyoraga uchib kiradi, keyin sekin suzadi. */
function CinematicCamera({ revealed }: { revealed: boolean }) {
  const { camera } = useThree();
  const start = useRef<number | null>(null);
  const look = useRef(FAR_LOOK.clone());

  useFrame(({ clock }) => {
    if (!revealed) {
      camera.position.copy(FAR_POS);
      camera.lookAt(FAR_LOOK);
      return;
    }
    if (start.current === null) start.current = clock.elapsedTime;
    const raw = Math.min(1, (clock.elapsedTime - start.current) / 3.4);
    const p = easeOutCubic(raw);

    camera.position.lerpVectors(FAR_POS, NEAR_POS, p);
    const drift = Math.max(0, clock.elapsedTime - start.current - 3.4);
    camera.position.x += Math.sin(drift * 0.22) * 0.18 * p;
    camera.position.y += Math.sin(drift * 0.16) * 0.12 * p;
    camera.position.z += Math.sin(drift * 0.12) * 0.16 * p;

    look.current.lerpVectors(FAR_LOOK, LOOK, p);
    camera.lookAt(look.current);
  });

  return null;
}

function PlanetHalo({ color }: { color: string }) {
  const texture = useMemo(() => makeGlowTexture(color, 'rgba(0,0,0,0)'), [color]);
  const core = useMemo(() => makeGlowTexture('rgba(255,255,255,0.95)', 'rgba(120,210,255,0)'), []);
  useEffect(() => () => { texture.dispose(); core.dispose(); }, [texture, core]);
  return (
    <>
      <sprite position={FOCUS} scale={[20, 20, 1]}>
        <spriteMaterial map={texture} blending={THREE.AdditiveBlending} transparent opacity={0.72} depthWrite={false} toneMapped={false} />
      </sprite>
      <sprite position={FOCUS} scale={[9.5, 9.5, 1]}>
        <spriteMaterial map={core} blending={THREE.AdditiveBlending} transparent opacity={0.3} depthWrite={false} toneMapped={false} />
      </sprite>
    </>
  );
}

/** Sayyora orqasidagi quyosh chaqnashi — kuchli rim light effekti beradi. */
function Backlight() {
  const texture = useMemo(() => makeGlowTexture('rgba(255,246,220,1)', 'rgba(255,120,35,0)'), []);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <group position={[6.2, 3.4, -6]}>
      <mesh>
        <sphereGeometry args={[0.85, 24, 16]} />
        <meshBasicMaterial color="#fff3d7" toneMapped={false} />
      </mesh>
      <sprite scale={[11, 11, 1]}>
        <spriteMaterial map={texture} blending={THREE.AdditiveBlending} transparent opacity={0.8} depthWrite={false} toneMapped={false} />
      </sprite>
      <sprite scale={[26, 26, 1]}>
        <spriteMaterial map={texture} blending={THREE.AdditiveBlending} transparent opacity={0.24} depthWrite={false} toneMapped={false} />
      </sprite>
      <pointLight intensity={4} color="#ffd9a8" distance={38} decay={2} />
    </group>
  );
}

/** Holografik o‘lcham halqasi, belgilar va aylanadigan lazer sektori. */
function ScanRig({ color }: { color: string }) {
  const group = useRef<THREE.Group>(null);
  const sweep = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (group.current) {
      group.current.rotation.z += delta * 0.14;
      group.current.rotation.y += delta * 0.035;
    }
    if (sweep.current) sweep.current.rotation.z -= delta * 0.55;
  });
  return (
    <group ref={group} position={FOCUS} rotation={[0.3, 0, -0.16]}>
      <mesh ref={sweep}>
        <ringGeometry args={[4.4, 4.55, 40, 1, 0, 0.55]} />
        <meshBasicMaterial color={color} transparent opacity={0.2} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh>
        <torusGeometry args={[4.45, 0.014, 8, 200]} />
        <meshBasicMaterial color={color} transparent opacity={0.65} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh rotation={[Math.PI / 2.15, 0.3, 0]}>
        <torusGeometry args={[5.05, 0.01, 8, 200]} />
        <meshBasicMaterial color="#6ce8ff" transparent opacity={0.3} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      {Array.from({ length: 48 }).map((_, index) => {
        const angle = (index / 48) * Math.PI * 2;
        const major = index % 4 === 0;
        return (
          <mesh key={index} position={[Math.cos(angle) * 4.45, Math.sin(angle) * 4.45, 0]} rotation={[0, 0, angle]}>
            <boxGeometry args={[major ? 0.3 : 0.11, 0.02, 0.02]} />
            <meshBasicMaterial color={color} transparent opacity={major ? 0.9 : 0.42} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
}

function OrbitArcs() {
  const lines = useMemo(() => [5.6, 6.7].map((radius, index) => {
    const points: THREE.Vector3[] = [];
    for (let i = 0; i <= 180; i += 1) {
      const angle = (i / 180) * Math.PI * 2;
      points.push(new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.38, 0));
    }
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
      color: index === 0 ? '#6ce8ff' : '#ffb765',
      transparent: true,
      opacity: index === 0 ? 0.4 : 0.25,
      depthWrite: false,
    });
    return new THREE.Line(geometry, material);
  }), []);

  useEffect(() => () => {
    lines.forEach((line) => {
      line.geometry.dispose();
      (line.material as THREE.Material).dispose();
    });
  }, [lines]);

  return (
    <group position={FOCUS} rotation={[0.28, 0, -0.12]}>
      {lines.map((line, index) => <primitive key={index} object={line} />)}
    </group>
  );
}

function Moonlets() {
  const first = useRef<THREE.Mesh>(null);
  const second = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (first.current) {
      first.current.position.set(
        FOCUS.x + Math.cos(t * 0.28) * 5.6,
        FOCUS.y + Math.sin(t * 0.28) * 2.1,
        FOCUS.z + Math.sin(t * 0.28) * 1.4,
      );
      first.current.rotation.y += 0.01;
    }
    if (second.current) {
      second.current.position.set(
        FOCUS.x + Math.cos(t * 0.19 + 2.4) * 6.7,
        FOCUS.y + Math.sin(t * 0.19 + 2.4) * 2.5,
        FOCUS.z + Math.sin(t * 0.19 + 2.4) * 1.8,
      );
      second.current.rotation.y += 0.008;
    }
  });

  return (
    <>
      <mesh ref={first}>
        <sphereGeometry args={[0.13, 18, 12]} />
        <meshStandardMaterial color="#d7d0c7" roughness={1} />
      </mesh>
      <mesh ref={second}>
        <sphereGeometry args={[0.09, 16, 12]} />
        <meshStandardMaterial color="#9fb4c6" roughness={1} />
      </mesh>
    </>
  );
}

/** Kema sayyora oldidan uchib o‘tadi — 3D sahna “jonli” ekanligini ko‘rsatadi. */
function HeroShip({ revealed }: { revealed: boolean }) {
  const group = useRef<THREE.Group>(null);
  const start = useRef<number | null>(null);
  const shipId = useAppStore((s) => s.shipId);
  const hullColor = useAppStore((s) => s.hullColor);
  const glowColor = useAppStore((s) => s.glowColor);

  useFrame(({ clock }) => {
    if (!revealed || !group.current) return;
    if (start.current === null) start.current = clock.elapsedTime;
    const t = ((clock.elapsedTime - start.current) % 8) / 8;
    const p = t * t * (3 - 2 * t);
    group.current.position.set(-0.5 + p * 7.4, -2.7 + p * 5, 4.2 - p * 1.4);
    group.current.rotation.set(0.12, -0.5 + p * 0.24, -0.2 + Math.sin(p * Math.PI) * 0.1);
  });

  return (
    <group ref={group} position={[-0.5, -2.7, 4.2]} rotation={[0.12, -0.5, -0.2]}>
      <ShipModel shipId={shipId} hullColor={hullColor} glowColor={glowColor} throttle={0.85} scale={0.34} />
    </group>
  );
}

interface Props {
  selected: BodyId;
  onSelect: (id: BodyId) => void;
  revealed: boolean;
}

function HeroContent({ selected, onSelect, revealed }: Props) {
  const data = BODY_MAP[selected];
  const scale = 3.8 / data.radius;

  return (
    <>
      <CinematicCamera revealed={revealed} />
      <ambientLight intensity={0.26} color="#7fa6c8" />
      <SharedSunLight intensity={3.8} color="#fff0d2" />
      <Starfield />
      <Backlight />
      <PlanetHalo color={data.accent} />
      <OrbitArcs />
      <ScanRig color={data.accent} />
      <Planet
        id={selected}
        selected
        followOrbit={false}
        position={[FOCUS.x, FOCUS.y, FOCUS.z]}
        scale={scale}
        detail="normal"
        showLabel={false}
        onSelect={onSelect}
      />
      <HeroShip revealed={revealed} />
      <Moonlets />
    </>
  );
}

export function DemoHeroCanvas({ selected, onSelect, revealed }: Props) {
  return (
    <SceneCanvas camera={{ position: [-7.5, 4.2, 27], fov: 45 }} effects shadows={false} forceBloom>
      <HeroContent selected={selected} onSelect={onSelect} revealed={revealed} />
    </SceneCanvas>
  );
}
