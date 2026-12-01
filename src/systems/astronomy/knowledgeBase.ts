import { BODY_MAP, PLANETS } from '@/data/planets';
import type { BodyId } from '@/types';

interface KBEntry {
  keywords: string[];
  answer: () => string;
}

const planetAnswers = PLANETS.map((planet) => ({
  keywords: [planet.name.toLowerCase(), planet.latin.toLowerCase(), planet.id],
  answer: () =>
    `${planet.name} (${planet.latin}) — ${planet.description}\n\n` +
    `Diametri: ${planet.diameterKm.toLocaleString('uz-UZ')} km. Massasi: ${planet.massText}. ` +
    `Tortishish kuchi: ${planet.gravity} m/s². Sirt harorati: ${planet.tempMin}°C dan ${planet.tempMax}°C gacha. ` +
    `Atmosfera: ${planet.atmosphere}. Quyoshdan masofa: ${planet.distanceAu} AU.\n\n` +
    `${planet.note ? `Eslatma: ${planet.note}\n\n` : ''}` +
    `Qiziqarli faktlar: ${planet.facts.join('; ')}.`,
}));

const entries: KBEntry[] = [
  ...planetAnswers,
  {
    keywords: ['assalom', 'salom', 'hi', 'kim', 'nima qila', 'astroguide'],
    answer: () => 'Assalomu alaykum! Men ASTROX astronomiya yordamchisi. Sayyoralar, orbitlar, parvoz boshqaruvi va missiyalar haqida savol bering. Masalan: “Mars haqida gapirib ber”, “Parvoz qanday boshqariladi?” yoki “Yevropada hayot bormi?”',
  },
  {
    keywords: ['parvoz', 'boshqar', 'w a s d', 'kema boshqar', 'tugma', 'control'],
    answer: () => 'Parvoz boshqaruvi: W — oldinga, S — orqaga, A/D — burilish, Q/E — aylanish (roll), SPACE — tortish kuchini oshirish, SHIFT — tezlashtirish (boost), C — kamera rejimi, M — xarita, ESC — pauza. Kema tezlik va yoqilg‘i ko‘rsatkichlarini HUD panelidan kuzatishingiz mumkin.',
  },
  {
    keywords: ['sirt', 'astronavt', 'yurish', 'rover', 'namuna', 'missiya qanday'],
    answer: () => 'Sirt tadqiqotida WASD bilan harakatlanasiz, SPACE bilan sakraysiz, SHIFT bilan yugurasiz. Belgilangan tadqiqot nuqtasiga yaqinlashib E tugmasi bilan namuna olasiz va missiya bajariladi. Roverga yaqinlashib R tugmasi bilan o‘tirib, uni boshqarishingiz mumkin.',
  },
  {
    keywords: ['qora tuynuk', 'qora tuynuklar', 'black hole'],
    answer: () => 'Qora tuynuk — tortishish kuchi shunchalik kuchli bo‘lgan kosmos sohasi hatto yorug‘lik ham undan qochib qutula olmaydi. Ular yulduzlar gravitatsion qulashidan hosil bo‘ladi. Hodisa gorizonti — qaytish imkoni yo‘q chegara. ASTROXda qora tuynuklar simulyatsiya qilinmaydi; ular haqidagi ma’lumot faqat ma’rifiy maqsadga xizmat qiladi.',
  },
  {
    keywords: ['yulduz', 'quyosh', 'star', 'sun'],
    answer: () => 'Quyosh — bizning yulduzimiz, G2V tipidagi sariq mitti yulduz. Uning massasi Quyosh tizimi massasining 99,8% ni tashkil qiladi. Yadroda vodorod geliyga aylanadi va energiya ajraladi. Sayyoralar uning atrofida gravitatsiya tufayli orbitada harakatlanadi.',
  },
  {
    keywords: ['orbita', 'aylanish', 'masofa', 'au'],
    answer: () => 'AU (astronomik birlik) — Yer bilan Quyosh o‘rtasidagi o‘rtacha masofa, taxminan 149,6 million km. Sayyoralar Quyosh atrofida elliptik orbitada harakatlanadi. ASTROXdagi orbitalar va vaqt masshtabi vizual ko‘rgazma uchun soddalashtirilgan; haqiqiy orbital elementlar uchun NASA/JPL ma’lumotlaridan foydalaning.',
  },
  {
    keywords: ['hayot', 'suv', 'yevropa okean', 'ocean'],
    answer: () => 'Yevropa muz qatlami ostida suv okeani mavjud bo‘lishi ehtimoli bor — bu ilmiy faraz bo‘lib, hozircha to‘g‘ridan-to‘g‘ri tasdiqlanmagan. NASAning Europa Clipper missiyasi bu savolga javob izlaydi. ASTROXdagi Yevropa sirti ilmiy ma’lumotlar asosida yaratilgan vizual rekonstruksiya, haqiqiy surat emas.',
  },
  {
    keywords: ['titan', 'metan', 'ko‘l', 'lake'],
    answer: () => 'Titan — Saturnning eng katta yo‘ldoshi. Yerdan keyin zich atmosferaga ega yagona osmon jismi; atmosferasi asosan azot va metandan iborat. Harorat ≈−179°C bo‘lgani uchun metan suyuq holatda mavjud bo‘lib, ko‘l va daryolar hosil qiladi. Cassini–Huygens missiyasi uning sirtiga qo‘ngan.',
  },
  {
    keywords: ['xarit', 'sayyora tanla', 'qo‘nish', 'landing'],
    answer: () => 'Xarita bo‘limidan sayyorani tanlang, so‘ngra kema boshqaruvida unga qarab uching va yaqinlashganda “Qo‘nish” tugmasini bosing. Gaz gigantlari (Yupiter, Saturn, Uran, Neptun) va Venerada qattiq sirtga qo‘nish mumkin emas — ular uchun orbital missiyalar mavjud. Qo‘nish mumkin bo‘lgan jismlar: Mars, Oy, Yer, Yevropa va Titan.',
  },
  {
    keywords: ['ilmiy', 'manba', 'nasa', 'haqiqiy', 'aniqlik', 'litsenziya'],
    answer: () => 'Ma’lumotlar NASA, USGS va ESA kabi manbalarning ochiq ma’lumotlariga asoslangan. Teksturalar NASA hosilasi hamda Solar System Scope (CC BY 4.0) resurslaridan olingan. 3D sirtlar, orbital vaqt va qo‘nish jarayonlari ta’limiy vizual approximatsiyadir va haqiqiy vaqt rejimidagi nusxa emas.',
  },
];

function score(query: string, keywords: string[]): number {
  let total = 0;
  for (const keyword of keywords) {
    if (query.includes(keyword)) total += keyword.length > 4 ? 3 : 1;
  }
  return total;
}

export function localAnswer(question: string): { text: string; usedFallback: true } {
  const query = question.toLowerCase().trim();
  let best: KBEntry | null = null;
  let bestScore = 0;
  for (const entry of entries) {
    const current = score(query, entry.keywords);
    if (current > bestScore) {
      best = entry;
      bestScore = current;
    }
  }
  if (!best || bestScore === 0) {
    const ids: BodyId[] = PLANETS.map((p) => p.id);
    const suggested = ids.slice(0, 5).map((id) => BODY_MAP[id].name).join(', ');
    return {
      usedFallback: true,
      text: `Bu savolga mahalliy bilim bazamda aniq javob topa olmadim. Sayyoralar (${suggested}), orbitalar, parvoz boshqaruvi, missiyalar va ilmiy manbalar haqida so‘rashingiz mumkin. Agar server AI integratsiyasi sozlangan bo‘lsa, kengroq savollarga ham javob beraman.`,
    };
  }
  return { text: best.answer(), usedFallback: true };
}
