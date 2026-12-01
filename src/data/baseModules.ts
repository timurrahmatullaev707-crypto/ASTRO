import type { BaseModule } from '@/types';

/** Modules are built once at the shared landing-station site on every walkable body. */
export const BASE_MODULES: BaseModule[] = [
  { id: 'habitat', name: 'Yashash moduli', description: 'Bazaga qaytish va uskunalar saqlash uchun boshib o‘tish xonasi.', effect: 'Sirt jurnali kengayadi', costXp: 120 },
  { id: 'laboratory', name: 'Ilmiy laboratoriya', description: 'Namunalarni dastlabki saralash va mikroskopik tahlil stoli.', effect: 'Namuna jurnali to‘ldiriladi', costXp: 180 },
  { id: 'greenhouse', name: 'Issiqxona', description: 'Yopiq ekologik tizim va kislorod zaxirasi.', effect: 'Suit O₂ zaxirasi simulyatsiyasi', costXp: 240 },
  { id: 'comms', name: 'Aloqa antenna', description: 'Yer bilan uzoq masofali aloqa va navigatsiya tuzatishlari.', effect: 'Orbital telemetriya', costXp: 300 },
  { id: 'fusion', name: 'Termoyadro energiya bloki', description: 'Baza va rover uchun mustaqil quvvat manbai.', effect: 'Rover batareya simulyatsiyasi', costXp: 420 },
];

export const BASE_MODULE_MAP = Object.fromEntries(BASE_MODULES.map((m) => [m.id, m]));
