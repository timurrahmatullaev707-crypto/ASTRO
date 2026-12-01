import { useCallback, useState } from 'react';
import { useKeyPress, useGameKeys } from '@/hooks/useKeyboard';
import { SurfaceHUD } from '@/components/hud/SurfaceHUD';
import { WALKABLE_IDS } from '@/data/planets';
import { SurfaceScene, type SurfaceInfo } from '@/scenes/PlanetSurfaceScene/SurfaceScene';
import { useAppStore } from '@/store/useAppStore';
import type { BodyId } from '@/types';

const EMPTY_INFO: SurfaceInfo = {
  nearPoint: null, nearRover: false, nearShip: false, speed: 0,
  position: [0, 0, 8], inRover: false, grounded: true, altitude: 0, cameraMode: 'third',
};

export default function Surface() {
  useGameKeys(true);
  const surfacePlanet = useAppStore((s) => s.surface.planet);
  const selected = useAppStore((s) => s.selectedPlanet);
  const setFlight = useAppStore((s) => s.setFlight);
  const planet: BodyId = surfacePlanet ?? (WALKABLE_IDS.includes(selected) ? selected : 'mars');
  const [info, setInfo] = useState<SurfaceInfo>(EMPTY_INFO);
  const onInfo = useCallback((next: SurfaceInfo) => setInfo(next), []);

  useKeyPress('KeyM', () => document.dispatchEvent(new CustomEvent('astrox:toggle-map')));
  useKeyPress('Escape', () => {
    const current = useAppStore.getState().flight;
    setFlight({ paused: !current.paused });
  });

  return (
    <div className="relative h-[calc(100vh-3.5rem)] min-h-[620px] overflow-hidden bg-void">
      <SurfaceScene planet={planet} onInfo={onInfo} />
      <SurfaceHUD info={info} planet={planet} />
    </div>
  );
}
