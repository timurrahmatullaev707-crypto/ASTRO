import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { PLANETS } from '@/data/planets';
import { Planet } from '@/planets/Planet';
import { SharedSunLight } from '@/systems/environment/lighting';
import { AsteroidBelt, OrbitRing, Sun } from '@/scenes/common/CelestialHelpers';
import { SceneCanvas, SimClock } from '@/scenes/common/SceneCanvas';
import { Starfield } from '@/scenes/common/Starfield';
import { getBodyPosition, simClock } from '@/systems/navigation/orbits';
import type { BodyId } from '@/types';

interface Props {
  mode?: 'explore' | 'map';
  selected: BodyId;
  onSelect: (id: BodyId) => void;
  focusToken?: number;
  showOrbits?: boolean;
  showLabels?: boolean;
  /** Demo rejimida faqat 8 sayyora ko‘rinadi. */
  visibleIds?: BodyId[];
}

function CameraRig({ selected, focusToken, mode }: { selected: BodyId; focusToken: number; mode: 'explore' | 'map' }) {
  const controls = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const focusing = useRef(false);
  const elapsed = useRef(0);
  const lastToken = useRef(focusToken);

  useEffect(() => {
    if (lastToken.current !== focusToken) {
      lastToken.current = focusToken;
      focusing.current = true;
      elapsed.current = 0;
    }
  }, [focusToken]);

  useFrame((_, delta) => {
    if (!controls.current) return;
    if (focusing.current) {
      elapsed.current += delta;
      const target = getBodyPosition(selected, simClock.value, new THREE.Vector3());
      controls.current.target.lerp(target, 1 - Math.exp(-3.5 * delta));
      const direction = camera.position.clone().sub(controls.current.target).normalize();
      const desired = target.clone().add(direction.multiplyScalar(8));
      camera.position.lerp(desired, 1 - Math.exp(-3 * delta));
      if (elapsed.current > 1.6) focusing.current = false;
    }
    controls.current.update();
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      minDistance={mode === 'map' ? 30 : 3}
      maxDistance={mode === 'map' ? 260 : 300}
      maxPolarAngle={mode === 'map' ? Math.PI / 2.05 : Math.PI}
      enablePan={false}
      rotateSpeed={0.55}
      zoomSpeed={0.85}
    />
  );
}

function SystemContent({ mode, selected, onSelect, focusToken, showOrbits = true, showLabels = true, visibleIds }: Props) {
  const bodies = visibleIds ? PLANETS.filter((p) => visibleIds.includes(p.id)) : PLANETS;
  return (
    <>
      <SimClock />
      <ambientLight intensity={0.2} color="#7fa6c8" />
      <SharedSunLight intensity={2.45} color="#fff0d2" />
      <Starfield />
      <Sun size={3.2} light={false} />
      {showOrbits && bodies.filter((p) => !p.parent).map((planet) => (
        <OrbitRing key={planet.id} radius={planet.orbitRadius} color={planet.color} opacity={0.13} />
      ))}
      {!visibleIds && <AsteroidBelt inner={40.5} outer={46.5} />}
      {bodies.map((planet) => (
        <Planet
          key={planet.id}
          id={planet.id}
          selected={selected === planet.id}
          showLabel={showLabels}
          onSelect={onSelect}
          detail={selected === planet.id ? 'normal' : 'low'}
          lazy
        />
      ))}
      <CameraRig selected={selected} focusToken={focusToken ?? 0} mode={mode ?? 'explore'} />
    </>
  );
}

export function SolarSystemCanvas(props: Props) {
  return (
    <SceneCanvas
      className="!absolute inset-0"
      camera={{ position: props.mode === 'map' ? [0, 190, 0.01] : [0, 48, 92], fov: props.mode === 'map' ? 46 : 52 }}
      effects
    >
      <SystemContent {...props} />
    </SceneCanvas>
  );
}
