import { useEffect } from 'react';
import { useGameKeys, useKeyPress } from '@/hooks/useKeyboard';
import { FlightHUD } from '@/components/hud/FlightHUD';
import { FlightScene } from '@/scenes/SpaceFlightScene/FlightScene';
import { useAppStore } from '@/store/useAppStore';

export default function FlightPage() {
  useGameKeys(true);
  const shipId = useAppStore((s) => s.shipId);
  const hullColor = useAppStore((s) => s.hullColor);
  const glowColor = useAppStore((s) => s.glowColor);
  const setFlight = useAppStore((s) => s.setFlight);
  const restoreFlight = useAppStore((s) => s.restoreFlight);
  const flight = useAppStore((s) => s.flight);
  const session = useAppStore((s) => s.session);
  const selected = useAppStore((s) => s.selectedPlanet);

  useEffect(() => {
    if (flight.status === 'idle' && session.destination) restoreFlight();
    else if (!flight.destination) setFlight({ destination: selected });
  }, [flight.status, flight.destination, session.destination, selected, restoreFlight, setFlight]);

  useKeyPress('KeyC', () => setFlight({ cameraMode: useAppStore.getState().flight.cameraMode === 'third' ? 'cockpit' : 'third' }));
  useKeyPress('KeyM', () => {
    document.dispatchEvent(new CustomEvent('astrox:toggle-map'));
  });

  return (
    <div className="relative h-[calc(100vh-3.5rem)] min-h-[620px] overflow-hidden bg-void">
      <FlightScene shipId={shipId} hullColor={hullColor} glowColor={glowColor} />
      <FlightHUD />
    </div>
  );
}
