import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { BODY_MAP, DEMO_PLANET_IDS, PLANETS } from '@/data/planets';
import { effectiveShipStats } from '@/data/ships';
import { keyboard } from '@/hooks/useKeyboard';
import { Planet } from '@/planets/Planet';
import { SharedSunLight } from '@/systems/environment/lighting';
import { SceneCanvas, SimClock } from '@/scenes/common/SceneCanvas';
import { Starfield } from '@/scenes/common/Starfield';
import { Sun } from '@/scenes/common/CelestialHelpers';
import { ShipModel } from '@/spacecraft/models/ShipModel';
import { audio } from '@/systems/audio/audioManager';
import { getBodyPosition, simClock } from '@/systems/navigation/orbits';
import { scanNearbyBodies } from '@/systems/navigation/proximity';
import { useAppStore } from '@/store/useAppStore';
import { clamp, damp } from '@/utils/math';

function MotionTrail({ ship }: { ship: React.RefObject<THREE.Group> }) {
  const { scene } = useThree();
  const line = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(90 * 3), 3));
    const material = new THREE.LineBasicMaterial({ color: '#4de3ff', transparent: true, opacity: 0.42, depthWrite: false });
    return new THREE.Line(geometry, material);
  }, []);
  useEffect(() => {
    line.frustumCulled = false;
    scene.add(line);
    return () => {
      scene.remove(line);
      line.geometry.dispose();
      (line.material as THREE.Material).dispose();
    };
  }, [line, scene]);

  const points = useRef<THREE.Vector3[]>([]);
  const timer = useRef(0);
  const initialized = useRef(false);
  useFrame((_, delta) => {
    if (!ship.current) return;
    if (!initialized.current) {
      initialized.current = true;
      const attribute = line.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < 90; i++) attribute.setXYZ(i, ship.current.position.x, ship.current.position.y, ship.current.position.z);
      attribute.needsUpdate = true;
    }
    timer.current += delta;
    if (timer.current > 0.06) {
      timer.current = 0;
      points.current.unshift(ship.current.position.clone());
      if (points.current.length > 90) points.current.pop();
      const attribute = line.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < 90; i++) {
        const point = points.current[i] ?? ship.current.position;
        attribute.setXYZ(i, point.x, point.y, point.z);
      }
      attribute.needsUpdate = true;
    }
  });
  return null;
}

function FlightShip({ shipId, hullColor, glowColor }: { shipId: string; hullColor: string; glowColor: string }) {
  const throttle = useAppStore((s) => s.flight.throttle);
  return <ShipModel shipId={shipId} hullColor={hullColor} glowColor={glowColor} throttle={throttle} />;
}

function FlightContent({ shipId, hullColor, glowColor }: { shipId: string; hullColor: string; glowColor: string }) {
  const ship = useRef<THREE.Group>(null);
  const velocity = useRef(new THREE.Vector3());
  const yaw = useRef(0);
  const pitch = useRef(0);
  const roll = useRef(0);
  const throttle = useRef(0);
  const publishTimer = useRef(0);
  const dragging = useRef(false);
  const lastMouse = useRef({ x: 0, y: 0 });
  const { camera, gl } = useThree();
  const destinationId = useAppStore((s) => s.flight.destination);
  const nearestId = useAppStore((s) => s.flight.nearest?.id ?? null);
  const demoMode = useAppStore((s) => s.demoMode);
  const seed = useMemo(() => useAppStore.getState().flight.position, []);
  const traveled = useRef(useAppStore.getState().flight.traveled);

  useEffect(() => {
    if (!ship.current) return;
    const flight = useAppStore.getState().flight;
    if (flight.status === 'flying') {
      ship.current.position.fromArray(flight.position);
      velocity.current.set(0, 0, 0);
      // Point the nose at the destination so W immediately closes the gap.
      const destination = flight.destination ?? useAppStore.getState().selectedPlanet;
      const target = getBodyPosition(destination, simClock.value);
      const from = ship.current.position;
      const dx = target.x - from.x;
      const dy = target.y - from.y;
      const dz = target.z - from.z;
      yaw.current = Math.atan2(-dx, -dz);
      pitch.current = clamp(Math.asin(dy / (Math.hypot(dx, dy, dz) || 1)), -1.2, 1.2);
      ship.current.rotation.set(pitch.current, yaw.current, 0, 'YXZ');
    }
  }, []);

  useEffect(() => {
    const element = gl.domElement;
    const down = (event: PointerEvent) => {
      if (event.button !== 0) return;
      dragging.current = true;
      lastMouse.current = { x: event.clientX, y: event.clientY };
    };
    const up = () => { dragging.current = false; };
    const move = (event: PointerEvent) => {
      if (!dragging.current) return;
      const dx = event.clientX - lastMouse.current.x;
      const dy = event.clientY - lastMouse.current.y;
      lastMouse.current = { x: event.clientX, y: event.clientY };
      yaw.current -= dx * 0.0032;
      pitch.current = clamp(pitch.current - dy * 0.0026, -1.35, 1.35);
    };
    element.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointermove', move);
    return () => {
      element.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointermove', move);
    };
  }, [gl]);

  useEffect(() => () => audio.setEngine(0, false), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const state = useAppStore.getState();
    const flight = state.flight;
    const installed = useAppStore.getState().shipUpgrades[shipId] ?? [];
    const shipStats = effectiveShipStats(shipId, installed);

    if (!flight.paused && flight.status === 'flying') {
      if (keyboard.has('KeyA')) yaw.current += dt * 1.05;
      if (keyboard.has('KeyD')) yaw.current -= dt * 1.05;
      if (keyboard.has('KeyQ')) roll.current += dt * 1.5;
      if (keyboard.has('KeyE')) roll.current -= dt * 1.5;
      if (keyboard.has('Space')) throttle.current = clamp(throttle.current + dt * 0.55, 0, 1);
      else throttle.current = clamp(throttle.current - dt * 0.18, 0, 1);

      const boost = keyboard.has('ShiftLeft', 'ShiftRight');
      const wantsThrust = keyboard.has('KeyW') || keyboard.has('KeyS');
      const reverse = keyboard.has('KeyS') && !keyboard.has('KeyW');
      const hasFuel = flight.fuel > 0;
      const thrust = wantsThrust && hasFuel ? throttle.current * (boost ? 2.1 : 1) * (reverse ? -0.55 : 1) : 0;

      // ShipModel's nose is -Z. Match the visible nose instead of thrusting backwards.
      const forward = new THREE.Vector3(
        -Math.sin(yaw.current) * Math.cos(pitch.current),
        Math.sin(pitch.current),
        -Math.cos(yaw.current) * Math.cos(pitch.current),
      );
      velocity.current.addScaledVector(forward, thrust * dt * 16);
      velocity.current.multiplyScalar(Math.exp(-0.42 * dt));
      const maxSpeed = 15 + shipStats.speed * 0.16;
      if (velocity.current.length() > maxSpeed) velocity.current.setLength(maxSpeed);

      if (ship.current) {
        ship.current.position.addScaledVector(velocity.current, dt);
        ship.current.rotation.set(pitch.current, yaw.current, roll.current, 'YXZ');
        traveled.current += velocity.current.length() * dt;
      }

      if (thrust !== 0) {
        state.setFlight({ fuel: clamp(flight.fuel - Math.abs(thrust) * dt * 0.55, 0, 100) });
      }

      publishTimer.current += dt;
      if (publishTimer.current > 0.12) {
        publishTimer.current = 0;
        if (ship.current) {
          const proximity = scanNearbyBodies(
            ship.current.position,
            simClock.value,
            demoMode ? DEMO_PLANET_IDS : undefined,
            demoMode,
          );
          if (proximity.nearest && proximity.nearest.surfaceDistance < proximity.nearest.approachRange) {
            state.discover(proximity.nearest.id);
          }
          state.setFlight({
            speed: velocity.current.length() * 12,
            throttle: throttle.current,
            boost,
            position: ship.current.position.toArray() as [number, number, number],
            traveled: traveled.current,
            nearest: proximity.nearest,
          });
        }
      }
      audio.setEngine(thrust !== 0 ? throttle.current : 0, boost);
    } else {
      throttle.current = damp(throttle.current, 0, 4, dt);
      audio.setEngine(0, false);
    }

    if (!ship.current) return;
    const desiredCamera = new THREE.Vector3();
    if (flight.cameraMode === 'cockpit') {
      const offset = new THREE.Vector3(0, 0.38, -0.55).applyQuaternion(ship.current.quaternion);
      desiredCamera.copy(ship.current.position).add(offset);
      camera.position.copy(desiredCamera);
      camera.quaternion.copy(ship.current.quaternion);
      ship.current.visible = false;
    } else {
      const offset = new THREE.Vector3(0, 2.4, 6.4).applyQuaternion(ship.current.quaternion);
      desiredCamera.copy(ship.current.position).add(offset);
      camera.position.lerp(desiredCamera, 1 - Math.exp(-4 * dt));
      const lookAt = ship.current.position.clone().add(new THREE.Vector3(0, 0.4, -8).applyQuaternion(ship.current.quaternion));
      camera.lookAt(lookAt);
      ship.current.visible = true;
    }

    // Keep the camera outside a planet instead of letting it clip through the mesh.
    const viewProximity = scanNearbyBodies(
      camera.position,
      simClock.value,
      demoMode ? DEMO_PLANET_IDS : undefined,
      demoMode,
    );
    const near = viewProximity.nearest;
    if (near && near.surfaceDistance < 0.75) {
      const toCenter = new THREE.Vector3(...near.direction).multiplyScalar(near.centerDistance);
      const center = camera.position.clone().add(toCenter);
      camera.position.copy(center).addScaledVector(toCenter.normalize(), -(BODY_MAP[near.id].radius + 0.8));
    }
  });

  return (
    <>
      <SimClock />
      <ambientLight intensity={0.22} color="#8fb4d4" />
      <SharedSunLight intensity={2.4} color="#ffd9a8" />
      <Starfield />
      <Sun size={3.6} light={false} />
      {PLANETS.filter((planet) => !demoMode || DEMO_PLANET_IDS.includes(planet.id)).map((planet) => {
        const focused = planet.id === destinationId || planet.id === nearestId;
        return (
          <Planet
            key={planet.id}
            id={planet.id}
            detail={focused ? 'normal' : 'low'}
            selected={focused}
            showLabel={focused}
            scale={1}
            lazy
          />
        );
      })}
      <group ref={ship} position={seed}>
        <FlightShip shipId={shipId} hullColor={hullColor} glowColor={glowColor} />
      </group>
      <MotionTrail ship={ship} />
    </>
  );
}

export function FlightScene(props: { shipId: string; hullColor: string; glowColor: string }) {
  return (
    <SceneCanvas camera={{ position: [0, 7, 38], fov: 62, near: 0.05, far: 4000 }} effects>
      <FlightContent {...props} />
    </SceneCanvas>
  );
}

