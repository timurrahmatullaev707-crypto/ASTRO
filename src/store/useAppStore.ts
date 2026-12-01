import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ACHIEVEMENTS } from '@/data/achievements';
import { BASE_MODULE_MAP } from '@/data/baseModules';
import { BODY_MAP } from '@/data/planets';
import { MISSIONS } from '@/data/missions';
import { effectiveShipStats, SHIP_MAP, UPGRADE_MAP } from '@/data/ships';
import { getBodyPosition, simClock } from '@/systems/navigation/orbits';
import type { NearbyBody } from '@/systems/navigation/proximity';
import type { BodyId, ExploreEvent, JournalEntry, JournalKind, Quality, Vec3 } from '@/types';

export interface Toast {
  id: string;
  title: string;
  text: string;
  kind: 'success' | 'info' | 'warning';
}

export interface FlightState {
  status: 'idle' | 'flying' | 'landing' | 'landed';
  speed: number;
  fuel: number;
  throttle: number;
  boost: boolean;
  position: Vec3;
  destination: BodyId | null;
  /** Live result of the all-body proximity scan; updated by the flight scene. */
  nearest: NearbyBody | null;
  /** Body captured when descent starts, so landing keeps the approached target. */
  landingTarget: BodyId | null;
  cameraMode: 'third' | 'cockpit';
  paused: boolean;
  traveled: number;
}

interface SessionState {
  destination: BodyId | null;
  surfacePlanet: BodyId | null;
}

interface AppState {
  demoMode: boolean;
  quality: Quality;
  audioEnabled: boolean;
  volume: number;
  timeScale: number;
  tutorialSeen: boolean;
  booted: boolean;
  shipId: string;
  shipName: string;
  hullColor: string;
  glowColor: string;
  selectedPlanet: BodyId;
  location: string;
  flight: FlightState;
  surface: { planet: BodyId | null; position: Vec3; inRover: boolean; roverDistance: number };
  session: SessionState;
  discovered: BodyId[];
  events: Record<string, number>;
  completedMissions: string[];
  activeMissionId: string | null;
  samples: string[];
  xp: number;
  journal: JournalEntry[];
  achievements: string[];
  baseModules: string[];
  unlockedShips: string[];
  shipUpgrades: Record<string, string[]>;
  toasts: Toast[];
  setDemoMode: (value: boolean) => void;
  setQuality: (q: Quality) => void;
  setAudio: (enabled: boolean, volume?: number) => void;
  setTimeScale: (value: number) => void;
  setTutorialSeen: (seen?: boolean) => void;
  setBooted: () => void;
  selectShip: (id: string) => void;
  unlockShip: (id: string, free?: boolean) => void;
  buyUpgrade: (shipId: string, upgradeId: string) => void;
  buildBaseModule: (id: string) => void;
  setShipName: (name: string) => void;
  setHullColor: (color: string) => void;
  setGlowColor: (color: string) => void;
  setSelectedPlanet: (id: BodyId) => void;
  setLocation: (text: string) => void;
  setFlight: (patch: Partial<FlightState>) => void;
  startFlight: (destination: BodyId | null) => void;
  restoreFlight: () => void;
  beginLanding: (target?: BodyId) => void;
  finishLanding: (planet: BodyId) => void;
  /** Demo: gaz/muz gigantida qattiq sirt yo‘q — zond atmosferaga tushadi. */
  landInAtmosphere: (planet: BodyId) => void;
  recordOrbit: (planet: BodyId) => void;
  returnToFlight: () => void;
  setSurfacePosition: (position: Vec3) => void;
  setInRover: (value: boolean) => void;
  addRoverDistance: (distance: number) => void;
  setActiveMission: (id: string | null) => void;
  recordEvent: (event: ExploreEvent) => void;
  discover: (id: BodyId) => void;
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  resetProgress: () => void;
}

const initialFlight: FlightState = {
  status: 'idle', speed: 0, fuel: 100, throttle: 0, boost: false, position: [0, 4, 30],
  destination: null, nearest: null, landingTarget: null, cameraMode: 'third', paused: false, traveled: 0,
};

const initialSurface = { planet: null, position: [0, 0, 0] as Vec3, inRover: false, roverDistance: 0 };
const initialSession: SessionState = { destination: null, surfacePlanet: null };

const uid = () => Math.random().toString(36).slice(2, 10);

/** Seed a flight just outside the destination's approach envelope, not at a fixed origin. */
function spawnForDestination(destination: BodyId | null): Vec3 {
  if (!destination || !BODY_MAP[destination]) return [0, 4, 30];
  const body = BODY_MAP[destination];
  const position = getBodyPosition(destination, simClock.value);
  const parent = body.parent ? getBodyPosition(body.parent, simClock.value) : { x: 0, y: 0, z: 0 };
  const dx = position.x - parent.x;
  const dy = position.y - parent.y;
  const dz = position.z - parent.z;
  const length = Math.hypot(dx, dy, dz) || 1;
  // Inside the approach envelope so the proximity HUD can offer the correct
  // landing/orbital action immediately, but far enough for a real descent.
  const standoff = body.radius * 2.1 + 4.5;
  return [
    position.x + (dx / length) * standoff,
    position.y + (dy / length) * standoff + body.radius * 0.9 + 1.5,
    position.z + (dz / length) * standoff,
  ];
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => {
      const journal = (kind: JournalKind, bodyId: BodyId | 'space', title: string, detail: string) => {
        set((s) => ({
          journal: [{ id: uid(), kind, bodyId, title, detail, at: Date.now() }, ...s.journal].slice(0, 240),
        }));
      };

      const evaluateAchievements = () => {
        const s = get();
        const unlocked: string[] = [];
        for (const achievement of ACHIEVEMENTS) {
          if (s.achievements.includes(achievement.id)) continue;
          const condition = achievement.condition;
          const met = condition.type === 'event'
            ? (s.events[condition.key] ?? 0) >= condition.count
            : condition.type === 'discovered' ? s.discovered.length >= condition.count
              : condition.type === 'samples' ? s.samples.length >= condition.count
                : s.completedMissions.length >= condition.count;
          if (met) unlocked.push(achievement.id);
        }
        if (!unlocked.length) return;
        const bonus = unlocked.reduce((sum, id) => sum + (ACHIEVEMENTS.find((a) => a.id === id)?.xp ?? 0), 0);
        const names = unlocked.map((id) => ACHIEVEMENTS.find((a) => a.id === id)?.title).join(', ');
        set((state) => ({
          achievements: [...state.achievements, ...unlocked],
          xp: state.xp + bonus,
          toasts: [...state.toasts, {
            id: uid(), kind: 'success', title: 'Yutuq ochildi', text: `${names} — +${bonus} XP`,
          }],
        }));
      };

      const checkMissions = () => {
        const state = get();
        const newlyCompleted: string[] = [];
        for (const mission of MISSIONS) {
          if (state.completedMissions.includes(mission.id)) continue;
          if (mission.unlockPlanet && !state.discovered.includes(mission.unlockPlanet)) continue;
          if (mission.prerequisites?.some((id) => !state.completedMissions.includes(id))) continue;
          const done = mission.objectives.every((objective) => {
            const key = `${objective.type}:${objective.target}`;
            return (state.events[key] ?? 0) >= (objective.count ?? 1);
          });
          if (done) newlyCompleted.push(mission.id);
        }
        if (newlyCompleted.length) {
          const missions = newlyCompleted.map((id) => MISSIONS.find((m) => m.id === id)!);
          const xp = missions.reduce((sum, m) => sum + m.xp + (m.reward?.xp ?? 0), 0);
          const ships = missions.map((m) => m.reward?.unlockShipId).filter((id): id is string => Boolean(id));
          set((s) => ({
            completedMissions: [...s.completedMissions, ...newlyCompleted],
            activeMissionId: s.activeMissionId && newlyCompleted.includes(s.activeMissionId) ? null : s.activeMissionId,
            unlockedShips: [...new Set([...s.unlockedShips, ...ships])],
            xp: s.xp + xp,
            toasts: [...s.toasts, {
              id: uid(), kind: 'success', title: 'Missiya yakunlandi',
              text: `${missions.map((m) => m.title).join(', ')} — +${xp} XP`,
            }],
          }));
          for (const mission of missions) {
            journal('mission', mission.planet, mission.title, `Missiya yakunlandi · +${mission.xp + (mission.reward?.xp ?? 0)} XP`);
          }
          evaluateAchievements();
        }
      };

      return {
        demoMode: true,
        quality: 'MEDIUM',
        audioEnabled: false,
        volume: 0.5,
        timeScale: 1,
        tutorialSeen: false,
        booted: false,
        shipId: 'explorer',
        shipName: 'Explorer-01',
        hullColor: SHIP_MAP.explorer.defaultHull,
        glowColor: SHIP_MAP.explorer.defaultGlow,
        selectedPlanet: 'mars',
        location: 'Yer orbitasi',
        flight: initialFlight,
        surface: initialSurface,
        session: initialSession,
        discovered: ['earth'],
        events: {},
        completedMissions: [],
        activeMissionId: null,
        samples: [],
        xp: 0,
        journal: [],
        achievements: [],
        baseModules: [],
        unlockedShips: ['explorer', 'discovery'],
        shipUpgrades: {},
        toasts: [],

        setDemoMode: (demoMode) => set({ demoMode }),
        setQuality: (quality) => set({ quality }),
        setAudio: (audioEnabled, volume) => set((s) => ({ audioEnabled, volume: volume ?? s.volume })),
        setTimeScale: (timeScale) => set({ timeScale }),
        setTutorialSeen: (seen = true) => set({ tutorialSeen: seen }),
        setBooted: () => set({ booted: true }),
        selectShip: (shipId) => {
          const ship = SHIP_MAP[shipId];
          const state = get();
          if (!ship || !state.unlockedShips.includes(shipId)) return;
          set({ shipId, hullColor: ship.defaultHull, glowColor: ship.defaultGlow, shipName: ship.name });
        },
        unlockShip: (id, free = false) => {
          const ship = SHIP_MAP[id];
          const state = get();
          if (!ship || state.unlockedShips.includes(id)) return;
          const cost = ship.unlockXp ?? 0;
          if (!free && state.xp < cost) {
            set((s) => ({ toasts: [...s.toasts, {
              id: uid(), kind: 'warning', title: 'Kema qulflangan', text: `${cost} XP talab qilinadi.`,
            }] }));
            return;
          }
          set((s) => ({
            unlockedShips: [...s.unlockedShips, id],
            xp: free ? s.xp : s.xp - cost,
            toasts: [...s.toasts, {
              id: uid(), kind: 'success', title: 'Kema ochildi', text: `${ship.name} hangarga qo‘shildi.`,
            }],
          }));
          journal('build', 'space', `${ship.name} kemasi ochildi`, ship.role);
        },
        buyUpgrade: (shipId, upgradeId) => {
          const upgrade = UPGRADE_MAP[upgradeId];
          const state = get();
          if (!upgrade || !state.unlockedShips.includes(shipId)) return;
          const installed = state.shipUpgrades[shipId] ?? [];
          if (installed.includes(upgradeId)) return;
          if (state.xp < upgrade.costXp) {
            set((s) => ({ toasts: [...s.toasts, {
              id: uid(), kind: 'warning', title: 'Yetarli XP yo‘q', text: `${upgrade.name} uchun ${upgrade.costXp} XP kerak.`,
            }] }));
            return;
          }
          set((s) => ({
            xp: s.xp - upgrade.costXp,
            shipUpgrades: { ...s.shipUpgrades, [shipId]: [...(s.shipUpgrades[shipId] ?? []), upgradeId] },
            toasts: [...s.toasts, {
              id: uid(), kind: 'success', title: 'Modernizatsiya qilindi', text: `${upgrade.name} o‘rnatildi.`,
            }],
          }));
          journal('build', 'space', upgrade.name, `${SHIP_MAP[shipId]?.name ?? shipId} · ${upgrade.description}`);
        },
        buildBaseModule: (id) => {
          const module = BASE_MODULE_MAP[id];
          const state = get();
          if (!module || state.baseModules.includes(id)) return;
          if (state.xp < module.costXp) {
            set((s) => ({ toasts: [...s.toasts, {
              id: uid(), kind: 'warning', title: 'Resurs yetishmaydi', text: `${module.name} uchun ${module.costXp} XP kerak.`,
            }] }));
            return;
          }
          set((s) => ({
            xp: s.xp - module.costXp,
            baseModules: [...s.baseModules, id],
            toasts: [...s.toasts, {
              id: uid(), kind: 'success', title: 'Baza kengaytirildi', text: `${module.name} qurildi.`,
            }],
          }));
          journal('build', state.surface.planet ?? state.selectedPlanet, module.name, module.effect);
          evaluateAchievements();
        },
        setShipName: (shipName) => set({ shipName: shipName.slice(0, 24) }),
        setHullColor: (hullColor) => set({ hullColor }),
        setGlowColor: (glowColor) => set({ glowColor }),
        setSelectedPlanet: (selectedPlanet) => set({ selectedPlanet }),
        setLocation: (location) => set({ location }),
        setFlight: (patch) => set((s) => ({ flight: { ...s.flight, ...patch } })),
        startFlight: (destination) => {
          set((s) => ({
            flight: {
              ...initialFlight,
              fuel: 60 + effectiveShipStats(s.shipId, s.shipUpgrades[s.shipId] ?? []).fuel * 0.4,
              destination,
              position: spawnForDestination(destination),
              status: 'flying',
            },
            selectedPlanet: destination ?? s.selectedPlanet,
            session: { ...s.session, destination },
            location: destination ? `${BODY_MAP[destination].name} yo‘nalishi` : 'Chuqur kosmos',
            events: { ...s.events, 'event:launch': (s.events['event:launch'] ?? 0) + 1 },
          }));
          checkMissions();
          evaluateAchievements();
        },
        restoreFlight: () => set((s) => {
          if (s.flight.status === 'flying') return {} as Partial<AppState>;
          const destination = s.session.destination ?? s.selectedPlanet;
          return {
            flight: {
              ...initialFlight,
              status: 'flying',
              destination,
              fuel: 60 + effectiveShipStats(s.shipId, s.shipUpgrades[s.shipId] ?? []).fuel * 0.4,
              position: spawnForDestination(destination),
            },
            session: { ...s.session, destination, surfacePlanet: null },
            selectedPlanet: destination,
            location: `${BODY_MAP[destination].name} orbitasi`,
          };
        }),
        beginLanding: (target) => set((s) => {
          const landingTarget = target ?? s.flight.nearest?.id ?? s.flight.destination ?? s.selectedPlanet;
          return {
            flight: {
              ...s.flight,
              status: 'landing',
              paused: false,
              landingTarget,
              destination: landingTarget,
            },
            session: { ...s.session, destination: landingTarget },
            selectedPlanet: landingTarget,
          };
        }),
        finishLanding: (planet) => {
          set((s) => ({
            flight: { ...s.flight, status: 'landed', speed: 0, throttle: 0, landingTarget: planet },
            surface: { ...initialSurface, planet },
            session: { ...s.session, destination: planet, surfacePlanet: planet },
            location: `${BODY_MAP[planet]?.name ?? planet} sirti`,
            discovered: s.discovered.includes(planet) ? s.discovered : [...s.discovered, planet],
            events: {
              ...s.events,
              [`event:land:${planet}`]: (s.events[`event:land:${planet}`] ?? 0) + 1,
              'event:survey:landings': (s.events['event:survey:landings'] ?? 0) + 1,
            },
          }));
          journal('landing', planet, `${BODY_MAP[planet]?.name ?? planet} qo‘nish`, 'Qo‘nish ketma-ketligi yakunlandi.');
          get().discover(planet);
          checkMissions();
        },
        landInAtmosphere: (planet) => {
          const sampleId = `${planet}_atmos`;
          set((s) => ({
            flight: { ...s.flight, status: 'landed', speed: 0, throttle: 0, landingTarget: planet },
            discovered: s.discovered.includes(planet) ? s.discovered : [...s.discovered, planet],
            samples: s.samples.includes(sampleId) ? s.samples : [...s.samples, sampleId],
            events: {
              ...s.events,
              [`event:land:${planet}`]: (s.events[`event:land:${planet}`] ?? 0) + 1,
              [`event:atmos:${planet}`]: (s.events[`event:atmos:${planet}`] ?? 0) + 1,
              'event:survey:landings': (s.events['event:survey:landings'] ?? 0) + 1,
            },
          }));
          journal('landing', planet, `${BODY_MAP[planet].name} atmosferasiga qo‘nish`, 'Zond bulut qatlamiga yetdi. Qattiq sirt yo‘q — qo‘nish vizual simulyatsiya.');
          journal('sample', planet, `${BODY_MAP[planet].name} atmosfera namunasi`, 'Bulut tarkibi qayd olindi. Namuna simulyatsiya qilingan.');
          get().discover(planet);
          checkMissions();
          evaluateAchievements();
        },
        recordOrbit: (planet) => {
          set((s) => ({
            events: {
              ...s.events,
              [`event:orbit:${planet}`]: (s.events[`event:orbit:${planet}`] ?? 0) + 1,
              'event:survey:orbits': (s.events['event:survey:orbits'] ?? 0) + 1,
            },
            discovered: s.discovered.includes(planet) ? s.discovered : [...s.discovered, planet],
          }));
          journal('orbit', planet, `${BODY_MAP[planet].name} orbital kuzatuv`, 'Atmosfera va orbita ma’lumotlari qayd etildi.');
          checkMissions();
          evaluateAchievements();
        },
        returnToFlight: () => set((s) => {
          const target = s.flight.landingTarget ?? s.flight.destination ?? s.selectedPlanet;
          return {
            flight: {
              ...s.flight,
              status: 'flying',
              speed: 0,
              throttle: 0,
              position: spawnForDestination(target),
              landingTarget: null,
              paused: false,
            },
            surface: initialSurface,
            session: { ...s.session, destination: target, surfacePlanet: null },
            location: target ? `${BODY_MAP[target].name} orbitasi` : 'Chuqur kosmos',
          };
        }),
        setSurfacePosition: (position) => set((s) => ({ surface: { ...s.surface, position } })),
        setInRover: (inRover) => set((s) => ({ surface: { ...s.surface, inRover } })),
        addRoverDistance: (distance) => {
          const previous = get().surface.roverDistance;
          set((s) => ({ surface: { ...s.surface, roverDistance: previous + distance } }));
          if (previous < 50 && previous + distance >= 50) {
            set((s) => ({
              events: { ...s.events, 'event:rover:distance': (s.events['event:rover:distance'] ?? 0) + 1 },
            }));
            const current = get();
            journal('visit', current.surface.planet ?? current.selectedPlanet, 'Rover 50 metr', 'Birinchi uzoq masofali sayohat yakunlandi.');
            checkMissions();
            evaluateAchievements();
          }
        },
        setActiveMission: (activeMissionId) => set({ activeMissionId }),
        recordEvent: (event) => {
          const key = `${event.type}:${event.id}`;
          set((s) => ({
            events: {
              ...s.events,
              [key]: (s.events[key] ?? 0) + 1,
              ...(event.type === 'sample' ? { 'event:survey:samples': (s.events['event:survey:samples'] ?? 0) + 1 } : {}),
            },
            samples: event.type === 'sample' && !s.samples.includes(event.id) ? [...s.samples, event.id] : s.samples,
          }));
          if (event.type === 'visit' || event.type === 'sample') {
            const point = get().surface.planet;
            journal(event.type, point ?? 'space', event.id.replace(/_/g, ' '), 'Sirt tadqiqoti natijasi qayd etildi.');
          }
          checkMissions();
          evaluateAchievements();
        },
        discover: (id) => {
          const first = !get().discovered.includes(id);
          set((s) => ({ discovered: s.discovered.includes(id) ? s.discovered : [...s.discovered, id] }));
          if (first) journal('discovery', id, `${BODY_MAP[id].name} kashf qilindi`, 'Yaqinlashish zonasiga kirildi.');
          checkMissions();
          evaluateAchievements();
        },
        addToast: (toast) => set((s) => ({ toasts: [...s.toasts, { ...toast, id: uid() }] })),
        removeToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
        resetProgress: () => set(() => ({
          flight: initialFlight,
          surface: initialSurface,
          session: initialSession,
          selectedPlanet: 'mars',
          location: 'Yer orbitasi',
          discovered: ['earth'],
          events: {},
          completedMissions: [],
          activeMissionId: null,
          samples: [],
          xp: 0,
          journal: [],
          achievements: [],
          baseModules: [],
          unlockedShips: ['explorer', 'discovery'],
          shipUpgrades: {},
          shipId: 'explorer',
          shipName: SHIP_MAP.explorer.name,
          hullColor: SHIP_MAP.explorer.defaultHull,
          glowColor: SHIP_MAP.explorer.defaultGlow,
          toasts: [{ id: uid(), title: 'Ma’lumotlar tiklandi', text: 'Barcha tadqiqot natijalari qayta boshlandi.', kind: 'info' }],
        })),
      };
    },
    {
      name: 'astrox-state-v1',
      version: 2,
      migrate: (persisted, version) => {
        const state = (persisted ?? {}) as Partial<AppState>;
        if (version < 2) {
          return {
            ...state,
            activeMissionId: state.activeMissionId ?? null,
            journal: state.journal ?? [],
            achievements: state.achievements ?? [],
            baseModules: state.baseModules ?? [],
            unlockedShips: state.unlockedShips ?? ['explorer', 'discovery'],
            shipUpgrades: state.shipUpgrades ?? {},
            session: state.session ?? initialSession,
          } as AppState;
        }
        return state as AppState;
      },
      merge: (persisted, current) => {
        const state = { ...current, ...((persisted ?? {}) as Partial<AppState>) };
        const unlocked = Array.isArray(state.unlockedShips) && state.unlockedShips.length
          ? state.unlockedShips
          : ['explorer', 'discovery'];
        if (!unlocked.includes(state.shipId)) {
          const fallback = SHIP_MAP.explorer;
          return {
            ...state,
            shipId: fallback.id,
            shipName: fallback.name,
            hullColor: fallback.defaultHull,
            glowColor: fallback.defaultGlow,
            unlockedShips: unlocked,
          };
        }
        return { ...state, unlockedShips: unlocked };
      },
      partialize: (s) => ({
        demoMode: s.demoMode,
        quality: s.quality, audioEnabled: s.audioEnabled, volume: s.volume, timeScale: s.timeScale,
        tutorialSeen: s.tutorialSeen, shipId: s.shipId, shipName: s.shipName, hullColor: s.hullColor,
        glowColor: s.glowColor, selectedPlanet: s.selectedPlanet, session: s.session,
        discovered: s.discovered, events: s.events, completedMissions: s.completedMissions,
        activeMissionId: s.activeMissionId, samples: s.samples, xp: s.xp, journal: s.journal,
        achievements: s.achievements, baseModules: s.baseModules, unlockedShips: s.unlockedShips,
        shipUpgrades: s.shipUpgrades,
      }),
    },
  ),
);

export const selectFlight = (s: AppState) => s.flight;
