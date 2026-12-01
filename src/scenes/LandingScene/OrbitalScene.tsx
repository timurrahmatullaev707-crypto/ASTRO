import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { BODY_MAP } from '@/data/planets';
import { getSurfaceVisual } from '@/data/surfaceVisuals';
import { Planet } from '@/planets/Planet';
import { audio } from '@/systems/audio/audioManager';
import { SharedSunLight } from '@/systems/environment/lighting';
import { SUN_POSITION } from '@/systems/environment/lightingConstants';
import { SceneCanvas } from '@/scenes/common/SceneCanvas';
import { Starfield } from '@/scenes/common/Starfield';
import { Sun } from '@/scenes/common/CelestialHelpers';
import { ShipModel } from '@/spacecraft/models/ShipModel';
import { useAppStore } from '@/store/useAppStore';
import { makeGlowTexture } from '@/utils/textures';
import type { BodyId } from '@/types';

/**
 * Atmospheric/orbital exploration for bodies without a solid surface.
 * It deliberately renders no terrain, landing pad or walkable proxy.
 */
function ObservationContent({ planetId, onPhase, onProgress }: {
  planetId: BodyId; onPhase: (phase: number) => void; onProgress: (value: number) => void;
}) {
  const ship = useRef<THREE.Group>(null);
  const halo = useRef<THREE.Sprite>(null);
  const elapsed = useRef(0);
  const phaseRef = useRef(-1);
  const onPhaseRef = useRef(onPhase);
  const onProgressRef = useRef(onProgress);
  onPhaseRef.current = onPhase;
  onProgressRef.current = onProgress;
  const { camera } = useThree();
  const body = BODY_MAP[planetId];
  const visual = getSurfaceVisual(planetId);
  const hullColor = useAppStore((s) => s.hullColor);
  const glowColor = useAppStore((s) => s.glowColor);
  const shipId = useAppStore((s) => s.shipId);
  const glowTexture = useMemo(() => makeGlowTexture('rgba(210,235,255,0.8)', 'rgba(70,120,180,0)'), []);
  const planetScale = 4;
  const planetRadius = body.radius * planetScale;
  const orbitRadius = Math.max(9, planetRadius * 1.55);

  useEffect(() => () => glowTexture.dispose(), [glowTexture]);
  useEffect(() => { audio.setScene('orbit'); }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    elapsed.current += dt;
    const phase = elapsed.current < 2 ? 0 : elapsed.current < 4.6 ? 1 : 2;
    if (phase !== phaseRef.current) {
      phaseRef.current = phase;
      onPhaseRef.current(phase);
    }
    onProgressRef.current(Math.min(1, elapsed.current / 4.6));

    const angle = 0.6 + elapsed.current * 0.16;
    if (ship.current) {
      ship.current.position.set(
        Math.cos(angle) * orbitRadius,
        Math.sin(angle * 0.7) * Math.max(1.2, planetRadius * 0.16),
        Math.sin(angle) * orbitRadius,
      );
      // ShipModel's nose points along -Z: looking away puts it toward the planet.
      ship.current.lookAt(ship.current.position.clone().multiplyScalar(2));
    }

    if (halo.current) {
      const pulse = 0.5 + Math.sin(elapsed.current * 1.2) * 0.08;
      (halo.current.material as THREE.SpriteMaterial).opacity = pulse * Math.min(0.5, visual.dustOpacity + 0.12);
    }

    const desired = new THREE.Vector3(
      Math.cos(angle + 0.85) * orbitRadius * 1.85,
      planetRadius * 0.65 + 4,
      Math.sin(angle + 0.85) * orbitRadius * 1.85,
    );
    camera.position.lerp(desired, 1 - Math.exp(-2.6 * dt));
    camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <ambientLight intensity={0.24} color="#8fb4d4" />
      <SharedSunLight intensity={2.4} color="#ffd9a8" />
      <group position={SUN_POSITION}><Sun size={2.2} light={false} /></group>
      <Starfield />
      <Planet id={planetId} followOrbit={false} position={[0, 0, 0]} scale={planetScale} detail="normal" showLabel={false} />
      <sprite ref={halo} scale={[planetRadius * 3.1, planetRadius * 3.1, 1]}>
        <spriteMaterial
          map={glowTexture}
          color={visual.sunColor}
          blending={THREE.AdditiveBlending}
          transparent
          opacity={0.25}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
      <group ref={ship} scale={0.7}>
        <ShipModel shipId={shipId} hullColor={hullColor} glowColor={glowColor} throttle={0.32} />
      </group>
    </>
  );
}

export function OrbitalScene({ planetId, onPhase, onProgress }: {
  planetId: BodyId; onPhase: (phase: number) => void; onProgress: (value: number) => void;
}) {
  return (
    <SceneCanvas camera={{ position: [22, 9, 28], fov: 52, near: 0.05, far: 4000 }} effects>
      <ObservationContent planetId={planetId} onPhase={onPhase} onProgress={onProgress} />
    </SceneCanvas>
  );
}
