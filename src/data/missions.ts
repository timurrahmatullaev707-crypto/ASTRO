import type { MissionChapter, MissionData } from '@/types';

export const CHAPTERS: Record<MissionChapter, { title: string; subtitle: string }> = {
  inner: {
    title: 'I BOB · ICHKI TIZIM',
    subtitle: 'Yer, Oy, Merkuriy, Venera va Mars: asosiy parvoz va sirt ko‘nikmalari.',
  },
  moons: {
    title: 'II BOB · GIGANTLAR YO‘LDOSHLARI',
    subtitle: 'Fobos, Deimos, Yevropa, Ganimed, Kallisto, Titan va Enkelad.',
  },
  deep: {
    title: 'III BOB · PROJECT: VOYAGER INITIATIVE',
    subtitle: 'Uran, Neptun, Ceres, Plutus va chuqur kosmos yakuniy tadqiqoti.',
  },
};

/**
 * Every objective is tied to an action the simulation actually records:
 * `visit:<point>`, `sample:<id>` or `event:<id>`. No decorative checkboxes.
 */
type MissionSeed = Omit<MissionData, 'difficulty' | 'xp'> & Partial<Pick<MissionData, 'difficulty' | 'xp'>>;

const SEEDS: MissionSeed[] = [
  // ── Chapter I — Inner system ─────────────────────────────────────────────
  {
    id: 'first_flight', title: 'Birinchi parvoz', planet: 'space', chapter: 'inner', order: 1,
    summary: 'Hangardan chiqib, boshqariladigan parvozni amalga oshiring.',
    hint: 'Kema hangarida “Parvozni boshlash” tugmasini bosing, keyin SPACE bilan tortish qo‘shing.',
    objectives: [{ id: 'ff1', type: 'event', target: 'launch', label: 'Parvozni boshlash' }],
    reward: { xp: 20 },
  },
  {
    id: 'earth_orbit', title: 'Yer orbital kuzatuvi', planet: 'earth', chapter: 'inner', order: 2,
    summary: 'Yer orbitasiga yetib, atmosfera va bulut qatlamini qayd eting.',
    hint: 'Parvoz paytida Yerga yaqinlashib “Orbital kuzatuv” tugmasini bosing.',
    prerequisites: ['first_flight'],
    objectives: [{ id: 'eo1', type: 'event', target: 'orbit:earth', label: 'Yer orbitasini kuzatish' }],
  },
  {
    id: 'earth_coast', title: 'Yer okeani namunasi', planet: 'earth', chapter: 'inner', order: 3,
    summary: 'Yer sirtiga qo‘nib, qirg‘oqdan suv namunasini oling.',
    hint: 'Sirt rejimida qirg‘oq belgisiga yaqinlashib E tugmasini bosing.',
    prerequisites: ['earth_orbit'], unlockPlanet: 'earth',
    objectives: [{ id: 'ec1', type: 'sample', target: 'earth_water', label: 'Suv namunasi' }],
  },
  {
    id: 'moon_crater', title: 'Oy krateri tadqiqoti', planet: 'moon', chapter: 'inner', order: 4,
    summary: 'Oy krateriga tashrif buyurib regolit namunasi oling.',
    hint: 'Oy past tortishish tufayli uzoqqa sakrashingiz mumkin.',
    prerequisites: ['first_flight'], unlockPlanet: 'moon',
    objectives: [
      { id: 'mc1', type: 'visit', target: 'moon_crater', label: 'Kraterga yetib borish' },
      { id: 'mc2', type: 'sample', target: 'moon_regolith', label: 'Regolit namunasi' },
    ],
  },
  {
    id: 'moon_base', title: 'Oy bazasi va Yer surati', planet: 'moon', chapter: 'inner', order: 5,
    summary: 'Oy bazasiga boring va ufqdagi Yerni suratga oling.',
    hint: 'Baza sharqda, Yer ko‘rinadigan nuqta g‘arbda.',
    prerequisites: ['moon_crater'], unlockPlanet: 'moon',
    objectives: [
      { id: 'mb1', type: 'visit', target: 'moon_base', label: 'Oy bazasiga yetib borish' },
      { id: 'mb2', type: 'visit', target: 'moon_earth_photo', label: 'Yerni suratga olish' },
    ],
    reward: { unlockShipId: 'voyager' },
  },
  {
    id: 'mercury_crater', title: 'Merkuriy zarba izlari', planet: 'mercury', chapter: 'inner', order: 6,
    summary: 'Merkuriy krateri qirralarini o‘rganib bazalt namunasi oling.',
    hint: 'Kuchli quyosh yoritilishi va past atmosfera — soyalar juda qattiq.',
    prerequisites: ['first_flight'], unlockPlanet: 'mercury',
    objectives: [
      { id: 'mrc1', type: 'visit', target: 'mercury_crater', label: 'Krater qirrasi' },
      { id: 'mrc2', type: 'sample', target: 'mercury_rock', label: 'Bazalt namunasi' },
    ],
  },
  {
    id: 'venus_volcano', title: 'Venera vulkanik tekisligi', planet: 'venus', chapter: 'inner', order: 7,
    summary: 'Vulkanik platoni qayd etib, issiqlik va bosim o‘lchovini oling.',
    hint: 'Venera sirti juda issiq; ko‘rinish qizg‘ish tuman bilan cheklangan.',
    prerequisites: ['mercury_crater'], unlockPlanet: 'venus',
    objectives: [
      { id: 'vv1', type: 'visit', target: 'venus_volcano', label: 'Vulkanik tekislik' },
      { id: 'vv2', type: 'sample', target: 'venus_heat', label: 'Issiqlik o‘lchovi' },
    ],
  },
  {
    id: 'rover_training', title: 'Rover boshqaruvi', planet: 'mars', chapter: 'inner', order: 8,
    summary: 'Roverga o‘tirib, 50 metr masofani bosib o‘ting.',
    hint: 'Sirt kemasi yonidagi roverga yaqinlashib R tugmasini bosing.',
    prerequisites: ['first_flight'], unlockPlanet: 'mars',
    objectives: [{ id: 'rt1', type: 'event', target: 'rover:distance', label: 'Rover bilan 50 m yurish' }],
  },
  {
    id: 'mars_crater', title: 'Mars kraterini o‘rganish', planet: 'mars', chapter: 'inner', order: 9,
    summary: 'Marsga qo‘ngach, kraterga yetib borib geologik namuna oling.',
    hint: 'Sirt rejimida Krater va Geologik namuna belgilariga yaqinlashib E tugmasini bosing.',
    prerequisites: ['rover_training'], unlockPlanet: 'mars',
    objectives: [
      { id: 'mars_c1', type: 'visit', target: 'mars_crater', label: 'Kraterga yetib borish' },
      { id: 'mars_c2', type: 'sample', target: 'mars_rock', label: 'Geologik namuna olish' },
    ],
  },
  {
    id: 'mars_station', title: 'Mars tadqiqot stansiyasi', planet: 'mars', chapter: 'inner', order: 10,
    summary: 'Mars stansiyasiga yetib borib, tuproq namunasini oling.',
    hint: 'Stansiya sharqiy tomonda, namuna esa shimoli-g‘arbda.',
    prerequisites: ['mars_crater'], unlockPlanet: 'mars',
    objectives: [
      { id: 'mars_s1', type: 'visit', target: 'mars_station', label: 'Stansiyaga yetib borish' },
      { id: 'mars_s2', type: 'sample', target: 'mars_soil', label: 'Tuproq namunasi' },
    ],
  },

  // ── Chapter II — Giants and their moons ──────────────────────────────────
  {
    id: 'phobos_stickney', title: 'Fobos Stickney krateri', planet: 'phobos', chapter: 'moons', order: 11,
    summary: 'Mars yo‘ldoshi Fobosdagi eng katta zarba kraterini qayd eting.',
    hint: 'Fobos juda kichik — past tortishishda sakrash uzoq davom etadi.',
    prerequisites: ['mars_crater'], unlockPlanet: 'phobos',
    objectives: [{ id: 'ph1', type: 'visit', target: 'phobos_stickney', label: 'Stickney krateri' }],
  },
  {
    id: 'deimos_regolith', title: 'Deimos chang qatlami', planet: 'deimos', chapter: 'moons', order: 12,
    summary: 'Deimos yuzidagi regolit namunasini oling.',
    hint: 'Deimos tortishishi juda kichik; harakat sekin va ehtiyotkor bo‘lsin.',
    prerequisites: ['phobos_stickney'], unlockPlanet: 'deimos',
    objectives: [{ id: 'de1', type: 'sample', target: 'deimos_regolith', label: 'Regolit namunasi' }],
  },
  {
    id: 'jupiter_orbit', title: 'Yupiter orbital kuzatuvi', planet: 'jupiter', chapter: 'moons', order: 13,
    summary: 'Yupiter orbitasiga yetib borib, gaz giganti kuzatuvini yakunlang.',
    hint: 'Gaz gigantiga qo‘nish mumkin emas — faqat orbital kuzatuv.',
    prerequisites: ['mars_station'],
    objectives: [{ id: 'jo1', type: 'event', target: 'orbit:jupiter', label: 'Yupiter orbitasiga yetish' }],
  },
  {
    id: 'europa_ice', title: 'Yevropa muz tadqiqoti', planet: 'europa', chapter: 'moons', order: 14,
    summary: 'Muz yorig‘ini o‘rganing va muz namunasini oling.',
    hint: 'Yevropa Yupiter yo‘ldoshi — xaritadan tanlab qo‘ning.',
    prerequisites: ['jupiter_orbit'], unlockPlanet: 'europa',
    objectives: [
      { id: 'ei1', type: 'visit', target: 'europa_fracture', label: 'Muz yorig‘iga yetib borish' },
      { id: 'ei2', type: 'sample', target: 'europa_ice', label: 'Muz namunasi' },
    ],
  },
  {
    id: 'ganymede_ice', title: 'Ganimed chiziqli relyefi', planet: 'ganymede', chapter: 'moons', order: 15,
    summary: 'Ganimed muz jarliklarini qayd etib, muz namunasini oling.',
    hint: 'Ganimed Quyosh tizimidagi eng katta oy.',
    prerequisites: ['europa_ice'], unlockPlanet: 'ganymede',
    objectives: [
      { id: 'gi1', type: 'visit', target: 'ganymede_grooves', label: 'Muz jarliklari' },
      { id: 'gi2', type: 'sample', target: 'ganymede_ice', label: 'Muz namunasi' },
    ],
  },
  {
    id: 'callisto_valhalla', title: 'Kallisto Valhalla tizimi', planet: 'callisto', chapter: 'moons', order: 16,
    summary: 'Katta zarba tizimi halqalarini o‘rganing.',
    hint: 'Kallisto yuzi Quyosh tizimidagi eng qadimgi sirtlardan biri.',
    prerequisites: ['ganymede_ice'], unlockPlanet: 'callisto',
    objectives: [{ id: 'ci1', type: 'visit', target: 'callisto_valhalla', label: 'Valhalla halqalari' }],
  },
  {
    id: 'saturn_orbit', title: 'Saturn halqalari kuzatuvi', planet: 'saturn', chapter: 'moons', order: 17,
    summary: 'Saturn orbitasiga yetib, halqa tizimini qayd eting.',
    hint: 'Saturn qattiq sirtga ega emas — orbital kuzatuv rejimidan foydalaning.',
    prerequisites: ['callisto_valhalla'],
    objectives: [{ id: 'so1', type: 'event', target: 'orbit:saturn', label: 'Saturn orbitasini kuzatish' }],
  },
  {
    id: 'titan_lake', title: 'Titan metan ko‘li', planet: 'titan', chapter: 'moons', order: 18,
    summary: 'Metan ko‘li qirg‘og‘iga yetib, atmosfera namunasini oling.',
    hint: 'Titan Saturn yo‘ldoshi. Atmosfera qalin, ko‘rinish cheklangan.',
    prerequisites: ['saturn_orbit'], unlockPlanet: 'titan',
    objectives: [
      { id: 'tl1', type: 'visit', target: 'titan_lake', label: 'Metan ko‘liga yetib borish' },
      { id: 'tl2', type: 'sample', target: 'titan_methane', label: 'Atmosfera namunasi' },
    ],
    reward: { unlockShipId: 'titan' },
  },
  {
    id: 'enceladus_plume', title: 'Enkelad suv buluti', planet: 'enceladus', chapter: 'moons', order: 19,
    summary: 'Janubiy qutbdagi suv bug‘i va organik zarralarni qayd eting.',
    hint: 'Enkelad kichik, past tortishishli muziy yo‘ldosh.',
    prerequisites: ['titan_lake'], unlockPlanet: 'enceladus',
    objectives: [{ id: 'ep1', type: 'sample', target: 'enceladus_water', label: 'Suv bug‘i namunasi' }],
  },

  // ── Chapter III — Voyager Initiative ─────────────────────────────────────
  {
    id: 'ceres_occator', title: 'Ceres Occator tuzlari', planet: 'ceres', chapter: 'deep', order: 20,
    summary: 'Occator krateridagi yorqin natriy karbonat konlarini o‘rganing.',
    hint: 'Ceres — asteroid kamaridagi mitti sayyora.',
    prerequisites: ['enceladus_plume'], unlockPlanet: 'ceres',
    objectives: [{ id: 'co1', type: 'sample', target: 'ceres_salt', label: 'Tuz namunasi' }],
  },
  {
    id: 'uranus_orbit', title: 'Uran orbital kuzatuvi', planet: 'uranus', chapter: 'deep', order: 21,
    summary: 'Uran atmosferasi va halqalarini orbital masofadan kuzating.',
    hint: 'Uran 98° axial qiyshayishga ega; ular halqalarini tik holatda ko‘rasiz.',
    prerequisites: ['ceres_occator'],
    objectives: [{ id: 'uo1', type: 'event', target: 'orbit:uranus', label: 'Uran orbitasini kuzatish' }],
  },
  {
    id: 'neptune_orbit', title: 'Neptun bo‘ron kuzatuvi', planet: 'neptune', chapter: 'deep', order: 22,
    summary: 'Neptun atmosferasidagi eng tez shamollarni qayd eting.',
    hint: 'Neptun qattiq sirtga ega emas — orbital kuzatuv talab qilinadi.',
    prerequisites: ['uranus_orbit'],
    objectives: [{ id: 'no1', type: 'event', target: 'orbit:neptune', label: 'Neptun orbitasini kuzatish' }],
  },
  {
    id: 'pluto_sputnik', title: 'Pluton Sputnik tekisligi', planet: 'pluto', chapter: 'deep', order: 23,
    summary: 'Plutondagi azot muzi tekisligiga qo‘nib tadqiqot olib boring.',
    hint: 'Pluton juda uzoq va sovuq; marshrutni xaritadan tanlang.',
    prerequisites: ['neptune_orbit'], unlockPlanet: 'pluto',
    objectives: [{ id: 'ps1', type: 'visit', target: 'pluto_sputnik', label: 'Sputnik tekisligi' }],
    reward: { unlockShipId: 'orion' },
  },
  {
    id: 'voyager_initiative', title: 'PROJECT: VOYAGER INITIATIVE', planet: 'space', chapter: 'deep', order: 24,
    summary: 'Kamida 6 jismga qo‘nib, 6 namuna to‘plang va Neptun kuzatuvini yakunlang.',
    hint: 'Bu yakuniy missiya oldingi tadqiqot natijalari yig‘indisi bilan bajariladi.',
    prerequisites: ['pluto_sputnik'],
    objectives: [
      { id: 'vi1', type: 'event', target: 'survey:landings', count: 6, label: '6 jismga qo‘nish' },
      { id: 'vi2', type: 'event', target: 'survey:samples', count: 6, label: '6 namuna to‘plash' },
      { id: 'vi3', type: 'event', target: 'orbit:neptune', label: 'Neptun kuzatuvi' },
    ],
  },
];

export const MISSIONS: MissionData[] = SEEDS.map((seed) => ({
  difficulty: seed.order <= 8 ? 'OSON' : seed.order <= 17 ? "O'RTA" : 'MURAKKAB',
  xp: 90 + seed.objectives.length * 55 + Math.floor(seed.order / 3) * 15,
  ...seed,
}));

export const MISSION_MAP: Record<string, MissionData> = Object.fromEntries(MISSIONS.map((m) => [m.id, m]));
