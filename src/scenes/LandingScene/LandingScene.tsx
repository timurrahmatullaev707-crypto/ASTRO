import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import * as THREE from 'three';
import { BODY_MAP } from '@/data/planets';
import { getSurfaceVisual } from '@/data/surfaceVisuals';
import { SceneCanvas } from '@/scenes/common/SceneCanvas';
import { SurfaceLighting, SurfaceSky } from '@/scenes/common/SurfaceEnvironment';
import { SurfaceRocks, SurfaceStation, SurfaceTerrain } from '@/scenes/common/SurfaceTerrain';
import { ShipModel } from '@/spacecraft/models/ShipModel';
import { audio } from '@/systems/audio/audioManager';
import { useAppStore } from '@/store/useAppStore';
import { makeGlowTexture } from '@/utils/textures';
import { clamp } from '@/utils/math';
import { terrainHeight, terrainTilt } from '@/systems/environment/terrain';
import type { BodyId, Vec3 } from '@/types';

export interface LandingProgress { phase: number; value: number; complete: boolean }

const FINAL_YAW = 0.4;

function LandingDust({ planet, progress }: { planet: BodyId; progress: React.MutableRefObject<LandingProgress> }) {
  const points = useRef<THREE.Points>(null);
  const visual = getSurfaceVisual(planet);
  const geometry = useMemo(() => {
    const positions = new Float32Array(visual.dustCount * 3);
    for (let i = 0; i < visual.dustCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.random() * 12;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.random() * 3.4;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [visual.dustCount]);

  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame((_, delta) => {
    if (!points.current) return;
    const p = progress.current.value;
    const material = points.current.material as THREE.PointsMaterial;
    const touchdown = clamp((p - 0.58) / 0.3, 0, 1);
    material.opacity = touchdown * visual.dustOpacity * (p > 0.94 ? Math.max(0, 1 - (p - 0.94) * 12) : 1);
    points.current.rotation.y += delta * 0.3;
    points.current.position.y = terrainHeight(0, 0, planet) + 0.1;
  });

  return (
    <points ref={points} geometry={geometry}>
      <pointsMaterial color={visual.dustColor} size={0.2} transparent opacity={0} depthWrite={false} />
    </points>
  );
}

function LandingContent({ planetId, progress, onPhase, approach }: {
  planetId: BodyId;
  progress: React.MutableRefObject<LandingProgress>;
  onPhase: (phase: number) => void;
  approach: Vec3;
}) {
  const ship = useRef<THREE.Group>(null);
  const glow = useRef<THREE.Sprite>(null);
  const { camera } = useThree();
  const visual = getSurfaceVisual(planetId);
  const body = BODY_MAP[planetId];
  const hullColor = useAppStore((s) => s.hullColor);
  const glowColor = useAppStore((s) => s.glowColor);
  const shipId = useAppStore((s) => s.shipId);
  const glowTexture = useMemo(() => makeGlowTexture('rgba(255,220,180,0.85)', 'rgba(255,140,80,0)'), []);
  useEffect(() => () => glowTexture.dispose(), [glowTexture]);
  useEffect(() => {
    audio.setScene('landing', {
      atmosphere: body.hasAtmosphere ? Math.min(1, visual.dustOpacity * 2.2 + 0.16) : 0,
      pitch: Math.max(0.75, Math.min(1.15, 0.85 + body.gravity / 22)),
    });
  }, [body, visual.dustOpacity]);

  const start = useMemo(() => {
    const vector = new THREE.Vector3(approach[0], approach[1], approach[2]);
    const flat = Math.hypot(vector.x, vector.z);
    if (flat < 0.001) return new THREE.Vector3(10, 16, 12);
    const distance = clamp(flat, 9, 26);
    return new THREE.Vector3((vector.x / flat) * distance, clamp(vector.y, 9, 20), (vector.z / flat) * distance);
  }, [approach]);
  const touchdown = useMemo(() => new THREE.Vector3(0, terrainHeight(0, 0, planetId) + 0.4, 0), [planetId]);
  const touchdownTilt = useMemo(() => terrainTilt(0, 0, planetId), [planetId]);
  const startYaw = useMemo(() => Math.atan2(start.x, start.z), [start]);

  useFrame((_, delta) => {
    const p = progress.current.value;
    const phase = p < 0.3 ? 0 : p < 0.58 ? 1 : p < 0.88 ? 2 : 3;
    if (phase !== progress.current.phase) {
      progress.current.phase = phase;
      onPhase(phase);
    }

    if (ship.current) {
      const approachT = clamp(p / 0.58, 0, 1);
      const descent = clamp((p - 0.58) / 0.32, 0, 1);
      const eased = 1 - Math.pow(1 - descent, 2.3);
      const hover = touchdown.clone().add(new THREE.Vector3(start.x * 0.14, 13.5, start.z * 0.14));
      const position = start.clone().lerp(hover, approachT);
      position.x = THREE.MathUtils.lerp(hover.x, touchdown.x, eased);
      position.z = THREE.MathUtils.lerp(hover.z, touchdown.z, eased);
      position.y = THREE.MathUtils.lerp(hover.y, touchdown.y, eased);
      ship.current.position.copy(position);
      const settle = clamp((p - 0.68) / 0.3, 0, 1);
      ship.current.rotation.set(
        THREE.MathUtils.lerp(0.24, touchdownTilt[0], settle),
        THREE.MathUtils.lerp(startYaw, FINAL_YAW, clamp(approachT + descent * 0.4, 0, 1)),
        THREE.MathUtils.lerp(Math.sin(p * Math.PI * 2) * 0.035 * (1 - descent), touchdownTilt[1], settle),
      );
    }

    const progressToSurface = clamp(p / 0.88, 0, 1);
    const desired = new THREE.Vector3(
      THREE.MathUtils.lerp(start.x + 7, 0, progressToSurface),
      THREE.MathUtils.lerp(start.y + 5, touchdown.y + 3.4, progressToSurface),
      THREE.MathUtils.lerp(start.z + 11, 11, progressToSurface),
    );
    camera.position.lerp(desired, 1 - Math.exp(-3.4 * delta));
    camera.lookAt(ship.current?.position ?? touchdown);

    if (glow.current) {
      const atmospheric = body.hasAtmosphere ? 1 : 0.45;
      const intensity = p > 0.28 && p < 0.76
        ? Math.sin(((p - 0.28) / 0.48) * Math.PI) * atmospheric
        : 0;
      (glow.current.material as THREE.SpriteMaterial).opacity = intensity * 0.42;
      (glow.current.material as THREE.SpriteMaterial).color.set(visual.sunColor);
      glow.current.scale.setScalar(16 + intensity * 20);
    }
  });

  return (
    <>
      <SurfaceSky planet={planetId} />
      <SurfaceLighting planet={planetId} />
      <SurfaceTerrain planet={planetId} />
      <SurfaceRocks planet={planetId} />
      <SurfaceStation planet={planetId} />
      <sprite ref={glow} position={[0, terrainHeight(0, 0, planetId) + 2, -12]}>
        <spriteMaterial map={glowTexture} blending={THREE.AdditiveBlending} transparent opacity={0} depthWrite={false} />
      </sprite>
      <LandingDust planet={planetId} progress={progress} />
      <group ref={ship} scale={0.85}>
        <ShipModel shipId={shipId} hullColor={hullColor} glowColor={glowColor} throttle={0.35} landingGear />
      </group>
    </>
  );
}

export function LandingScene({ planetId, onPhase, onProgress, approach = [12, 14, 16] }: {
  planetId: BodyId;
  onPhase: (phase: number) => void;
  onProgress: (value: number) => void;
  approach?: Vec3;
}) {
  const progress = useRef<LandingProgress>({ phase: -1, value: 0, complete: false });
  const onPhaseRef = useRef(onPhase);
  const onProgressRef = useRef(onProgress);
  onPhaseRef.current = onPhase;
  onProgressRef.current = onProgress;

  useEffect(() => {
    progress.current = { phase: -1, value: 0, complete: false };
    const timeline = gsap.to(progress.current, {
      value: 1,
      duration: 8.4,
      ease: 'none',
      onUpdate: () => onProgressRef.current(progress.current.value),
      onComplete: () => { progress.current.complete = true; },
    });
    return () => { timeline.kill(); };
  }, [planetId]);

  return (
    <SceneCanvas camera={{ position: [11, 14, 26], fov: 52 }}>
      <LandingContent planetId={planetId} progress={progress} onPhase={(phase) => onPhaseRef.current(phase)} approach={approach} />
    </SceneCanvas>
  );
}
