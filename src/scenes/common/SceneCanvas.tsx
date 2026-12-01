import { Suspense, useEffect, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { AdaptiveDpr, Preload } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import { advanceSim } from '@/systems/navigation/orbits';
import { useAppStore } from '@/store/useAppStore';
import { setTextureQuality } from '@/utils/textureCache';

interface SceneCanvasProps {
  children: ReactNode;
  camera?: { position: [number, number, number]; fov?: number; near?: number; far?: number };
  className?: string;
  effects?: boolean;
  shadows?: boolean;
  /** Demo sahnalari past sifatda ham bloom oladi — ta’sir qilish uchun. */
  forceBloom?: boolean;
}

export function SceneCanvas({ children, camera, className = '', effects = true, shadows = true, forceBloom = false }: SceneCanvasProps) {
  const quality = useAppStore((s) => s.quality);
  const dpr: [number, number] = quality === 'LOW'
    ? [0.7, 1]
    : quality === 'MEDIUM' ? [1, 1.4] : quality === 'HIGH' ? [1, 2] : [1, 3];

  useEffect(() => setTextureQuality(quality), [quality]);

  return (
    <Canvas
      className={className}
      dpr={dpr}
      shadows={shadows && quality !== 'LOW'}
      camera={camera ?? { position: [0, 20, 60], fov: 50, near: 0.05, far: 4000 }}
      gl={{ antialias: quality !== 'LOW', powerPreference: 'high-performance', alpha: false, stencil: false }}
      onCreated={({ gl }) => {
        gl.setClearColor('#03060d');
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = quality === 'ULTRA' ? 1.15 : 1.05;
        gl.outputColorSpace = THREE.SRGBColorSpace;
      }}
    >
      <AdaptiveDpr pixelated />
      <Suspense fallback={null}>
        {children}
        {effects && (quality === 'HIGH' || quality === 'ULTRA' || forceBloom) && (
          <EffectComposer multisampling={0}>
            <Bloom
              intensity={forceBloom ? 0.9 : quality === 'ULTRA' ? 0.7 : 0.55}
              luminanceThreshold={0.65}
              luminanceSmoothing={0.3}
              mipmapBlur
            />
          </EffectComposer>
        )}
        <Preload all />
      </Suspense>
    </Canvas>
  );
}

export function SimClock() {
  const timeScale = useAppStore((s) => s.timeScale);
  const scaleRef = { current: timeScale };
  scaleRef.current = timeScale;
  useFrame((_, delta) => advanceSim(delta, scaleRef.current));
  return null;
}
