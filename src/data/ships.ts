import type { ShipData, ShipStat, ShipUpgrade } from '@/types';

export const SHIPS: ShipData[] = [
  {
    id: 'explorer', name: 'Explorer', className: 'EX-1', role: 'Universal kashfiyotchi',
    description: 'Tez va chaqqon. Yer, Oy va Mars uchun optimallashtirilgan yengil korpus.',
    speed: 88, agility: 92, fuel: 80, cargo: 40, engineCount: 2, unlockXp: 0,
    defaultHull: '#c9d7e4', defaultGlow: '#4de3ff',
  },
  {
    id: 'discovery', name: 'Discovery', className: 'DS-4', role: 'Ilmiy tadqiqot kemasi',
    description: 'Keng sensor massivi va namuna saqlash bo‘limi bilan jihozlangan o‘rta sinf kemasi.',
    speed: 74, agility: 78, fuel: 92, cargo: 72, engineCount: 2, unlockXp: 0,
    defaultHull: '#d6d1c3', defaultGlow: '#66f0d0',
  },
  {
    id: 'voyager', name: 'Voyager', className: 'VG-7', role: 'Uzoq masofali sayohatchi',
    description: 'Toshli sayyoralar orasidagi uzoq parvozlar uchun kuchli dvigatel va yoqilg‘i zaxirasi.',
    speed: 96, agility: 66, fuel: 100, cargo: 58, engineCount: 4, unlockXp: 900,
    defaultHull: '#aebfca', defaultGlow: '#7fa8ff',
  },
  {
    id: 'titan', name: 'Titan', className: 'TT-9', role: 'Og‘ir yuk kemasi',
    description: 'Mustahkam korpus, katta yuk bo‘limi va barqaror qo‘nish tizimi.',
    speed: 62, agility: 52, fuel: 88, cargo: 100, engineCount: 4, unlockXp: 1800,
    defaultHull: '#b7a88f', defaultGlow: '#ffb765',
  },
  {
    id: 'orion', name: 'Orion', className: 'OR-3', role: ' Elite tezkor kema',
    description: 'Premium sinf. Eng yuqori tezlik va aerodinamik boshqaruv',
    speed: 100, agility: 88, fuel: 84, cargo: 46, engineCount: 3, unlockXp: 3200,
    defaultHull: '#e2e7ee', defaultGlow: '#b98cff',
  },
];

export const SHIP_MAP: Record<string, ShipData> = Object.fromEntries(SHIPS.map((s) => [s.id, s]));

/** Upgrades are installed per hull and paid for with earned campaign XP. */
export const SHIP_UPGRADES: ShipUpgrade[] = [
  { id: 'ion_drive', name: 'Ion dvigateli', description: 'Maksimal tezlik +14', stat: 'speed', amount: 14, costXp: 180 },
  { id: 'gyro_array', name: 'Giroskop massivi', description: 'Boshqaruv sezgirligi +12', stat: 'agility', amount: 12, costXp: 140 },
  { id: 'extended_tank', name: 'Qo‘shimcha bak', description: 'Yoqilg‘i zaxirasi +18', stat: 'fuel', amount: 18, costXp: 160 },
  { id: 'cargo_rack', name: 'Namuna tokchasi', description: 'Yuk sig‘imi +20', stat: 'cargo', amount: 20, costXp: 150 },
];

export const UPGRADE_MAP: Record<string, ShipUpgrade> = Object.fromEntries(SHIP_UPGRADES.map((u) => [u.id, u]));

/** Ship stats after installed upgrades; used by Hangar and flight physics. */
export function effectiveShipStats(shipId: string, installed: string[]): Record<ShipStat, number> {
  const base = SHIP_MAP[shipId] ?? SHIPS[0];
  const stats: Record<ShipStat, number> = {
    speed: base.speed, agility: base.agility, fuel: base.fuel, cargo: base.cargo,
  };
  for (const id of installed) {
    const upgrade = UPGRADE_MAP[id];
    if (upgrade) stats[upgrade.stat] = Math.min(120, stats[upgrade.stat] + upgrade.amount);
  }
  return stats;
}

export const HULL_COLORS = ['#c9d7e4', '#d6d1c3', '#aebfca', '#b7a88f', '#e2e7ee', '#7d9ab5', '#c47e5a', '#5f7f97'];
export const GLOW_COLORS = ['#4de3ff', '#66f0d0', '#7fa8ff', '#ffb765', '#b98cff', '#ff6b73'];
