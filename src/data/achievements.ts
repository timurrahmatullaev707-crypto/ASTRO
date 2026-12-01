import type { Achievement } from '@/types';

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_launch', title: 'Koinotga qadam',
    description: 'Birinchi parvozni boshlash.',
    condition: { type: 'event', key: 'event:launch', count: 1 }, xp: 40,
  },
  {
    id: 'four_worlds', title: 'To‘rt dunyo',
    description: '4 ta osmon jismini kashf qilish.',
    condition: { type: 'discovered', count: 4 }, xp: 90,
  },
  {
    id: 'ten_worlds', title: 'O‘n jism kashfiyotchisi',
    description: '10 ta osmon jismini kashf qilish.',
    condition: { type: 'discovered', count: 10 }, xp: 180,
  },
  {
    id: 'sample_collector', title: 'Laboratoriya yordamchisi',
    description: '5 ta ilmiy namuna to‘plash.',
    condition: { type: 'samples', count: 5 }, xp: 150,
  },
  {
    id: 'rover_driver', title: 'Rover haydovchisi',
    description: 'Rover bilan 50 metr masofa bosib o‘tish.',
    condition: { type: 'event', key: 'event:rover:distance', count: 1 }, xp: 120,
  },
  {
    id: 'mars_veteran', title: 'Mars faxriysi',
    description: 'Marsga 3 marta qo‘nish.',
    condition: { type: 'event', key: 'event:land:mars', count: 3 }, xp: 160,
  },
  {
    id: 'gas_observer', title: 'Gigant kuzatuvchisi',
    description: '4 ta gaz giganti orbital kuzatuvini yakunlash.',
    condition: { type: 'event', key: 'event:survey:orbits', count: 4 }, xp: 220,
  },
  {
    id: 'campaign_complete', title: 'Voyager Initiative',
    description: 'Barcha 24 ta missiyani yakunlash.',
    condition: { type: 'missions', count: 24 }, xp: 600,
  },
];

export const ACHIEVEMENT_MAP = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));
