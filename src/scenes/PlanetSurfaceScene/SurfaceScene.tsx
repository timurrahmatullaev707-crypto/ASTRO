import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { useNavigate } from 'react-router-dom';
import * as THREE from 'three';
import { AstronautModel } from '@/astronaut/models/AstronautModel';
import { BODY_MAP, SURFACE_POINTS } from '@/data/planets';
import { getSurfaceVisual } from '@/data/surfaceVisuals';
import { keyboard, useKeyPress } from '@/hooks/useKeyboard';
import { RoverModel } from '@/rover/models/RoverModel';
import { SceneCanvas } from '@/scenes/common/SceneCanvas';
import { AtmosphereDust, SurfaceLighting, SurfaceSky } from '@/scenes/common/SurfaceEnvironment';
import { SurfaceRocks, SurfaceStation, SurfaceTerrain } from '@/scenes/common/SurfaceTerrain';
import { ShipModel } from '@/spacecraft/models/ShipModel';
import { audio } from '@/systems/audio/audioManager';
import { resolveObstacles, terrainHeight, terrainTilt } from '@/systems/environment/terrain';
import { useAppStore } from '@/store/useAppStore';
import { clamp, damp, dampAngle } from '@/utils/math';
import { makeGlowTexture } from '@/utils/textures';
import type { BodyId, SurfacePoint } from '@/types';

export interface SurfaceInfo {
  nearPoint: SurfacePoint | null;
  nearRover: boolean;
  nearShip: boolean;
  speed: number;
  position: [number, number, number];
  inRover: boolean;
  grounded: boolean;
  altitude: number;
  cameraMode: 'third' | 'first';
}

function ResearchMarkers({ planet, near }: { planet: BodyId; near: string | null }) {
  const points = SURFACE_POINTS.filter((point) => point.planet === planet);
  const glow = useMemo(() => makeGlowTexture('rgba(140,245,255,0.95)', 'rgba(20,120,170,0)'), []);
  useEffect(() => () => glow.dispose(), [glow]);
  return (
    <group>
      {points.map((point) => {
        const y = terrainHeight(point.position[0], point.position[2], planet);
        const active = near === point.id;
        const color = point.kind === 'sample' ? '#ffb765' : '#4de3ff';
        return (
          <group key={point.id} position={[point.position[0], y, point.position[2]]}>
            <mesh position={[0, 1.4, 0]}>
              <cylinderGeometry args={[0.045, 0.045, 2.8, 8]} />
              <meshBasicMaterial color={color} transparent opacity={0.42} toneMapped={false} />
            </mesh>
            <mesh position={[0, 2.85, 0]} rotation={[0, 0, Math.PI / 4]}>
              <octahedronGeometry args={[0.32, 0]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={active ? 2 : 0.85} />
            </mesh>
            <sprite position={[0, 2.85, 0]} scale={active ? [3.2, 3.2, 1] : [1.8, 1.8, 1]}>
              <spriteMaterial map={glow} color={color} blending={THREE.AdditiveBlending} transparent opacity={active ? 0.85 : 0.4} depthWrite={false} />
            </sprite>
            {active && (
              <Html position={[0, 4.2, 0]} center distanceFactor={16} style={{ pointerEvents: 'none' }}>
                <div className="whitespace-nowrap rounded border border-cyan-300/50 bg-[#06121e]/90 px-2 py-1 font-display text-[11px] text-white">{point.name}</div>
              </Html>
            )}
          </group>
        );
      })}
    </group>
  );
}

function SurfaceContent({ planet, onInfo }: { planet: BodyId; onInfo: (info: SurfaceInfo) => void }) {
  const navigate = useNavigate();
  const { camera, gl } = useThree();
  const shipId = useAppStore((s) => s.shipId);
  const hullColor = useAppStore((s) => s.hullColor);
  const glowColor = useAppStore((s) => s.glowColor);
  const inRover = useAppStore((s) => s.surface.inRover);
  const setInRover = useAppStore((s) => s.setInRover);
  const recordEvent = useAppStore((s) => s.recordEvent);
  const addToast = useAppStore((s) => s.addToast);
  const setSurfacePosition = useAppStore((s) => s.setSurfacePosition);
  const addRoverDistance = useAppStore((s) => s.addRoverDistance);
  // The displayed gravity is the real body value. The controller uses a small
  // floor so sub-0.1 m/s² bodies remain playable instead of floating for minutes.
  const body = BODY_MAP[planet];
  const visual = getSurfaceVisual(planet);
  const gravity = Math.max(0.08, body.gravity);

  useEffect(() => {
    const atmosphere = body.hasAtmosphere ? Math.min(1, visual.dustOpacity * 2.4 + 0.18) : 0;
    audio.setScene('surface', {
      atmosphere,
      pitch: Math.max(0.72, Math.min(1.18, 0.82 + body.gravity / 20)),
    });
  }, [body, visual.dustOpacity]);

  const astronaut = useRef<THREE.Group>(null);
  const rover = useRef<THREE.Group>(null);
  const astronautPos = useRef(new THREE.Vector3(0, terrainHeight(0, 8, planet) + 0.1, 8));
  const moveVelocity = useRef(new THREE.Vector3());
  const roverPos = useRef(new THREE.Vector3(5.5, terrainHeight(5.5, 3, planet) + 0.8, 3));
  const roverYaw = useRef(0);
  const roverSpeed = useRef(0);
  const verticalSpeed = useRef(0);
  const grounded = useRef(true);
  const jumpBuffer = useRef(0);
  const facing = useRef(Math.PI);
  const cameraYaw = useRef(Math.PI);
  const cameraPitch = useRef(0.22);
  const dragging = useRef(false);
  const lastMouse = useRef({ x: 0, y: 0 });
  const nearRef = useRef<SurfacePoint | null>(null);
  const nearRoverRef = useRef(false);
  const nearShipRef = useRef(false);
  const publish = useRef(0);
  const [cameraMode, setCameraMode] = useState<'third' | 'first'>('third');
  const cameraModeRef = useRef(cameraMode);
  cameraModeRef.current = cameraMode;
  const [activePoint, setActivePoint] = useState<string | null>(null);
  const [walking, setWalking] = useState(false);
  const [running, setRunning] = useState(false);
  const [airState, setAirState] = useState<'grounded' | 'jumping' | 'falling'>('grounded');
  const landedTilt = useMemo(() => terrainTilt(0, 0, planet), [planet]);

  useEffect(() => {
    const element = gl.domElement;
    const down = (event: PointerEvent) => { if (event.button === 0) { dragging.current = true; lastMouse.current = { x: event.clientX, y: event.clientY }; } };
    const up = () => { dragging.current = false; };
    const move = (event: PointerEvent) => {
      if (!dragging.current) return;
      const dx = event.clientX - lastMouse.current.x;
      const dy = event.clientY - lastMouse.current.y;
      lastMouse.current = { x: event.clientX, y: event.clientY };
      cameraYaw.current -= dx * 0.004;
      cameraPitch.current = clamp(cameraPitch.current + dy * 0.003, -0.2, 1.0);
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

  const exitRover = useCallback(() => {
    if (!useAppStore.getState().surface.inRover) return;
    const side = new THREE.Vector3(Math.cos(roverYaw.current), 0, -Math.sin(roverYaw.current)).multiplyScalar(2.5);
    const [x, z] = resolveObstacles(roverPos.current.x + side.x, roverPos.current.z + side.z, planet);
    astronautPos.current.set(x, terrainHeight(x, z, planet) + 0.1, z);
    moveVelocity.current.set(0, 0, 0);
    grounded.current = true;
    setInRover(false);
  }, [planet, setInRover]);

  useEffect(() => {
    const exit = () => exitRover();
    const toggleCamera = () => setCameraMode((mode) => mode === 'third' ? 'first' : 'third');
    document.addEventListener('astrox:exit-rover', exit);
    document.addEventListener('astrox:toggle-surface-camera', toggleCamera);
    return () => {
      document.removeEventListener('astrox:exit-rover', exit);
      document.removeEventListener('astrox:toggle-surface-camera', toggleCamera);
    };
  }, [exitRover]);

  useKeyPress('Space', () => { jumpBuffer.current = 0.16; });
  useKeyPress('KeyE', () => {
    const point = nearRef.current;
    if (point) {
      recordEvent({ type: 'visit', id: point.id });
      if (point.sampleId) recordEvent({ type: 'sample', id: point.sampleId });
      audio.playSuccess();
      addToast({
        title: point.sampleId ? 'Namuna olindi' : 'Nuqta qayd etildi',
        text: `${point.name} — missiya maqsadi bajarildi.`,
        kind: 'success',
      });
      return;
    }
    if (nearShipRef.current) {
      useAppStore.getState().returnToFlight();
      navigate('/parvoz');
    }
  });

  useKeyPress('KeyR', () => {
    if (inRover) exitRover();
    else if (nearRoverRef.current) {
      setInRover(true);
      addToast({ title: 'Rover faol', text: 'WASD bilan boshqaring, chiqish uchun R tugmasini bosing.', kind: 'info' });
    }
  });
  useKeyPress('KeyV', () => setCameraMode((mode) => mode === 'third' ? 'first' : 'third'));

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const points = SURFACE_POINTS.filter((point) => point.planet === planet);
    const active = inRover ? roverPos.current : astronautPos.current;

    if (!useAppStore.getState().flight.paused) {
      const forwardInput = keyboard.has('KeyW', 'ArrowUp') ? 1 : keyboard.has('KeyS', 'ArrowDown') ? -1 : 0;
      const strafeInput = keyboard.has('KeyD', 'ArrowRight') ? 1 : keyboard.has('KeyA', 'ArrowLeft') ? -1 : 0;
      const sprint = keyboard.has('ShiftLeft', 'ShiftRight');

      if (inRover) {
        roverSpeed.current = damp(roverSpeed.current, forwardInput * 11, forwardInput ? 2.4 : 1.4, dt);
        roverYaw.current -= strafeInput * dt * 1.35;
        // RoverModel's nose is -Z; rotating by yaw gives (-sin, -cos).
        const direction = new THREE.Vector3(-Math.sin(roverYaw.current), 0, -Math.cos(roverYaw.current));
        const [x, z] = resolveObstacles(
          clamp(roverPos.current.x + direction.x * roverSpeed.current * dt, -145, 145),
          clamp(roverPos.current.z + direction.z * roverSpeed.current * dt, -145, 145),
          planet,
        );
        roverPos.current.x = x;
        roverPos.current.z = z;
        roverPos.current.y = terrainHeight(x, z, planet) + 0.8;
        if (Math.abs(roverSpeed.current) > 0.4) addRoverDistance(Math.abs(roverSpeed.current * dt));
      } else {
        // Camera-relative basis: W moves away from the camera, D moves right.
        const desired = new THREE.Vector3(
          -Math.sin(cameraYaw.current) * forwardInput + Math.cos(cameraYaw.current) * strafeInput,
          0,
          -Math.cos(cameraYaw.current) * forwardInput - Math.sin(cameraYaw.current) * strafeInput,
        );
        if (desired.lengthSq() > 0) desired.normalize();
        const targetSpeed = sprint ? 8.4 : 4.6;
        const response = desired.lengthSq() > 0 ? (grounded.current ? 14 : 4) : (grounded.current ? 12 : 2);
        moveVelocity.current.x = damp(moveVelocity.current.x, desired.x * targetSpeed, response, dt);
        moveVelocity.current.z = damp(moveVelocity.current.z, desired.z * targetSpeed, response, dt);

        jumpBuffer.current = Math.max(0, jumpBuffer.current - dt);
        if (jumpBuffer.current > 0 && grounded.current) {
          // Physical jump impulse for a ~1.1 m hop on this body's gravity.
          verticalSpeed.current = Math.min(4.8, Math.sqrt(2 * gravity * 1.1));
          grounded.current = false;
          jumpBuffer.current = 0;
        }

        const [x, z] = resolveObstacles(
          clamp(astronautPos.current.x + moveVelocity.current.x * dt, -145, 145),
          clamp(astronautPos.current.z + moveVelocity.current.z * dt, -145, 145),
          planet,
        );
        astronautPos.current.x = x;
        astronautPos.current.z = z;
        const ground = terrainHeight(x, z, planet) + 0.1;

        if (grounded.current) {
          if (ground < astronautPos.current.y - 0.4) {
            grounded.current = false;
          } else {
            astronautPos.current.y = ground;
            verticalSpeed.current = 0;
          }
        }
        if (!grounded.current) {
          verticalSpeed.current -= gravity * dt;
          astronautPos.current.y += verticalSpeed.current * dt;
          if (astronautPos.current.y <= ground) {
            astronautPos.current.y = ground;
            verticalSpeed.current = 0;
            grounded.current = true;
            audio.playStep();
          }
        }
        const nextAirState = grounded.current ? 'grounded' : verticalSpeed.current > 0 ? 'jumping' : 'falling';
        if (nextAirState !== airState) setAirState(nextAirState);

        if (moveVelocity.current.lengthSq() > 0.16 && grounded.current) {
          facing.current = dampAngle(facing.current, Math.atan2(moveVelocity.current.x, moveVelocity.current.z), 12, dt);
        }
        const nowWalking = grounded.current && moveVelocity.current.length() > 0.45;
        const nowRunning = nowWalking && sprint;
        if (nowWalking !== walking) setWalking(nowWalking);
        if (nowRunning !== running) setRunning(nowRunning);
        if (nowWalking && grounded.current) audio.playStep();
      }
    }

    if (astronaut.current) {
      astronaut.current.visible = !inRover && cameraModeRef.current !== 'first';
      astronaut.current.position.copy(astronautPos.current);
      astronaut.current.rotation.y = facing.current;
    }
    if (rover.current) {
      rover.current.visible = cameraModeRef.current !== 'first';
      rover.current.position.copy(roverPos.current);
      const tilt = terrainTilt(roverPos.current.x, roverPos.current.z, planet);
      rover.current.rotation.set(tilt[0] * 0.7, roverYaw.current, tilt[1] * 0.7, 'YXZ');
    }

    let nearest: SurfacePoint | null = null;
    let nearestDistance = 5;
    for (const point of points) {
      const distance = Math.hypot(active.x - point.position[0], active.z - point.position[2]);
      if (distance < nearestDistance) { nearest = point; nearestDistance = distance; }
    }
    const shipDistance = Math.hypot(active.x, active.z);
    const roverDistance = Math.hypot(active.x - roverPos.current.x, active.z - roverPos.current.z);
    nearRef.current = nearest;
    nearRoverRef.current = !inRover && roverDistance < 4.5;
    nearShipRef.current = !inRover && shipDistance < 5;

    publish.current += dt;
    if (publish.current > 0.16) {
      publish.current = 0;
      setSurfacePosition([active.x, active.y, active.z]);
      const pointId = nearest?.id ?? null;
      if (pointId !== activePoint) setActivePoint(pointId);
      onInfo({
        nearPoint: nearest,
        nearRover: nearRoverRef.current,
        nearShip: nearShipRef.current,
        speed: inRover ? Math.abs(roverSpeed.current) : moveVelocity.current.length(),
        position: [active.x, active.y, active.z],
        inRover,
        grounded: inRover || grounded.current,
        altitude: Math.max(0, active.y - terrainHeight(active.x, active.z, planet)),
        cameraMode: cameraModeRef.current,
      });
    }

    const target = inRover ? roverPos.current : astronautPos.current;
    if (cameraModeRef.current === 'first') {
      // Eye height follows the same terrain and look basis as movement.
      const eye = target.clone().add(new THREE.Vector3(0, inRover ? 2.25 : 1.55, 0));
      eye.y = Math.max(eye.y, terrainHeight(eye.x, eye.z, planet) + 1.2);
      camera.position.lerp(eye, 1 - Math.exp(-12 * dt));
      const look = eye.clone().add(new THREE.Vector3(
        -Math.sin(cameraYaw.current) * Math.cos(cameraPitch.current),
        -Math.sin(cameraPitch.current),
        -Math.cos(cameraYaw.current) * Math.cos(cameraPitch.current),
      ).multiplyScalar(10));
      camera.lookAt(look);
    } else {
      const distance = inRover ? 10 : 5.4;
      const desiredCamera = new THREE.Vector3(
        Math.sin(cameraYaw.current) * Math.cos(cameraPitch.current) * distance,
        Math.sin(cameraPitch.current) * distance + (inRover ? 3 : 2.2),
        Math.cos(cameraYaw.current) * Math.cos(cameraPitch.current) * distance,
      ).add(target);
      desiredCamera.y = Math.max(desiredCamera.y, terrainHeight(desiredCamera.x, desiredCamera.z, planet) + 1.5);
      const [cameraX, cameraZ] = resolveObstacles(desiredCamera.x, desiredCamera.z, planet);
      desiredCamera.x = cameraX;
      desiredCamera.z = cameraZ;
      camera.position.lerp(desiredCamera, 1 - Math.exp(-5 * dt));
      camera.lookAt(target.clone().add(new THREE.Vector3(0, inRover ? 2 : 1.5, 0)));
    }
  });

  return (
    <>
      <SurfaceSky planet={planet} />
      <SurfaceLighting planet={planet} />
      <SurfaceTerrain planet={planet} />
      <SurfaceRocks planet={planet} />
      <SurfaceStation planet={planet} />
      <AtmosphereDust planet={planet} intensity={0.75} />
      <ResearchMarkers planet={planet} near={activePoint} />
      <group position={[0, terrainHeight(0, 0, planet) + 0.4, 0]} rotation={[landedTilt[0], 0.4, landedTilt[1]]}>
        <ShipModel shipId={shipId} hullColor={hullColor} glowColor={glowColor} throttle={0} landingGear scale={0.85} />
      </group>
      <group ref={astronaut}>
        <AstronautModel
          walking={walking}
          running={running}
          grounded={airState === 'grounded'}
          jumping={airState === 'jumping'}
          falling={airState === 'falling'}
          speed={moveVelocity.current.length()}
        />
      </group>
      <group ref={rover}><RoverModel speedRef={roverSpeed} /></group>
    </>
  );
}

export function SurfaceScene({ planet, onInfo }: { planet: BodyId; onInfo: (info: SurfaceInfo) => void }) {
  return (
    <SceneCanvas camera={{ position: [0, 6, 14], fov: 62, near: 0.05, far: 2500 }}>
      <SurfaceContent planet={planet} onInfo={onInfo} />
    </SceneCanvas>
  );
}
