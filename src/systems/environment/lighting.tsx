import type { ReactNode } from 'react';
import { SUN_POSITION } from '@/systems/environment/lightingConstants';
import { useAppStore } from '@/store/useAppStore';

interface SharedSunLightProps {
  intensity?: number;
  color?: string;
  castShadow?: boolean;
  shadowExtent?: number;
}

export function SharedSunLight({
  intensity = 2.4, color = '#fff3df', castShadow = false, shadowExtent = 90,
}: SharedSunLightProps) {
  const quality = useAppStore((s) => s.quality);
  const size = quality === 'LOW' ? 512 : quality === 'MEDIUM' ? 1024 : quality === 'HIGH' ? 2048 : 4096;
  return (
    <directionalLight
      position={SUN_POSITION}
      intensity={intensity}
      color={color}
      castShadow={castShadow && quality !== 'LOW'}
      shadow-mapSize={[size, size]}
      shadow-camera-left={-shadowExtent}
      shadow-camera-right={shadowExtent}
      shadow-camera-top={shadowExtent}
      shadow-camera-bottom={-shadowExtent}
      shadow-camera-near={0.5}
      shadow-camera-far={400}
      shadow-bias={-0.0004}
    />
  );
}

/** Ambient fill that stays deliberately low so terminators remain readable. */
export function SpaceAmbient({ intensity = 0.22, color = '#8fb4d4' }: { intensity?: number; color?: string }) {
  return <ambientLight intensity={intensity} color={color} />;
}

export function LightingGroup({ children }: { children?: ReactNode }) {
  return <>{children}</>;
}
