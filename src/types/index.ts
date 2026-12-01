export type Quality = 'LOW' | 'MEDIUM' | 'HIGH' | 'ULTRA';

export type Vec3 = [number, number, number];

export type BodyId =
  | 'mercury'
  | 'venus'
  | 'earth'
  | 'moon'
  | 'mars'
  | 'phobos'
  | 'deimos'
  | 'jupiter'
  | 'europa'
  | 'ganymede'
  | 'callisto'
  | 'saturn'
  | 'titan'
  | 'enceladus'
  | 'uranus'
  | 'neptune'
  | 'ceres'
  | 'pluto';

export type BodyKind = 'rocky' | 'gas' | 'ice' | 'moon';

export interface PlanetData {
  id: BodyId;
  name: string;
  latin: string;
  kind: BodyKind;
  parent?: BodyId;
  color: string;
  accent: string;
  radius: number;
  orbitRadius: number;
  orbitSpeed: number;
  rotationSpeed: number;
  inclination: number;
  axialTilt: number;
  texture: string;
  bumpTexture?: string;
  nightTexture?: string;
  cloudTexture?: string;
  normalTexture?: string;
  specularTexture?: string;
  ringTexture?: string;
  /** Seamless surface albedo maps used by both landing and surface scenes. */
  surfaceTexture?: string;
  surfaceBumpTexture?: string;
  surfaceNormalTexture?: string;
  hasAtmosphere: boolean;
  walkable: boolean;
  diameterKm: number;
  massText: string;
  gravity: number;
  rotationHours: number;
  orbitalDays: number;
  tempMin: number;
  tempMax: number;
  meanTempC: number;
  atmosphere: string;
  distanceAu: number;
  /** Confirmed natural satellites (NASA Solar System Exploration, 2025). */
  knownMoons: number;
  surface: string;
  history: string;
  missionLog: string[];
  hazard?: string;
  note?: string;
  description: string;
  facts: string[];
  missionsCount: number;
}

/** Shared lighting/sky/terrain profile. Both the landing camera and the surface scene use it. */
export interface SurfaceVisual {
  skyTop: string;
  skyBottom: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  ambient: number;
  hemisphereSky: string;
  hemisphereGround: string;
  sunColor: string;
  sunIntensity: number;
  dustColor: string;
  dustOpacity: number;
  dustCount: number;
  textureRepeat: number;
  tint: string;
  rockTint: string;
  clouds?: boolean;
  heat?: boolean;
}

export interface ShipData {
  id: string;
  name: string;
  className: string;
  role: string;
  description: string;
  speed: number;
  agility: number;
  fuel: number;
  cargo: number;
  engineCount: number;
  /** Campaign XP needed before this hull can be unlocked. */
  unlockXp?: number;
  defaultHull: string;
  defaultGlow: string;
}

export type MissionChapter = 'inner' | 'moons' | 'deep';

export type ObjectiveType = 'visit' | 'sample' | 'event';

export interface MissionObjective {
  id: string;
  type: ObjectiveType;
  target: string;
  label: string;
  count?: number;
}

export interface MissionData {
  id: string;
  title: string;
  planet: BodyId | 'space';
  chapter: MissionChapter;
  order: number;
  summary: string;
  difficulty: 'OSON' | "O'RTA" | 'MURAKKAB';
  xp: number;
  objectives: MissionObjective[];
  unlockPlanet?: BodyId;
  /** Earlier campaign missions required before this one can be activated. */
  prerequisites?: string[];
  reward?: { unlockShipId?: string; xp?: number };
  hint: string;
}

export type ShipStat = 'speed' | 'agility' | 'fuel' | 'cargo';

export interface ShipUpgrade {
  id: string;
  name: string;
  description: string;
  stat: ShipStat;
  amount: number;
  costXp: number;
}

export type AchievementCondition =
  | { type: 'event'; key: string; count: number }
  | { type: 'discovered'; count: number }
  | { type: 'samples'; count: number }
  | { type: 'missions'; count: number };

export interface Achievement {
  id: string;
  title: string;
  description: string;
  condition: AchievementCondition;
  xp: number;
}

export interface BaseModule {
  id: string;
  name: string;
  description: string;
  effect: string;
  costXp: number;
}

export type JournalKind = 'discovery' | 'landing' | 'orbit' | 'visit' | 'sample' | 'mission' | 'build';

export interface JournalEntry {
  id: string;
  kind: JournalKind;
  bodyId: BodyId | 'space';
  title: string;
  detail: string;
  at: number;
}

export interface ExploreEvent {
  type: 'visit' | 'sample' | 'event';
  id: string;
}

export interface SurfacePoint {
  id: string;
  planet: BodyId;
  name: string;
  kind: 'sample' | 'station' | 'landmark';
  position: Vec3;
  sampleId?: string;
  description: string;
}

export type GuideFallbackReason = 'not_configured' | 'endpoint_error';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  source: 'ai' | 'local';
  /** Present for local answers so the UI can explain why AI was not used. */
  fallbackReason?: GuideFallbackReason;
  time: string;
}
