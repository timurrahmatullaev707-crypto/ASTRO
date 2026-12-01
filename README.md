# ASTROX — Explore Beyond the Universe

Interaktiv 3D Quyosh tizimi, kemada parvoz, sayyora sirtida tadqiqot, missiyalar va o‘zbekcha AI yordamchisi. Barcha ko‘rinadigan matn o‘zbek tilida.

> **Demo kuni rejimi.** Ilk ochilishda oddiy 3 qadamli demo yoqilgan: `jismni tanla → qo‘n → namuna ol`. Kema, missiya, modul, statistika va AstroGuide bo‘limlari yashirin. **Sozlamalar → Kengaytirilgan** bilan to‘liq rejimga o‘tish mumkin. Qo‘llanma: [`docs/DEMO-GUIDE.md`](docs/DEMO-GUIDE.md).

## Ishga tushirish

Talablar: Node.js 18+ va WebGL-ni qo‘llab-quvvatlaydigan zamonaviy brauzer.

```bash
npm install
npm run dev
```

Brauzerda `http://localhost:5173` ni oching. Birinchi yuklashda sayyora teksturalari yuklanadi va foydalanuvchi harakati bilan ovoz tizimi faollashtiriladi (ovoz avtomatik ijro etilmaydi).

Tekshirish:

```bash
npm run typecheck
npm run lint
npm run build
npm run preview
```

## Boshqaruv

| Parvoz | Sirt tadqiqoti |
| --- | --- |
| `W` / `S` — oldinga / orqaga tortish | `WASD` — harakat |
| `A` / `D` — burilish | `Space` — sakrash |
| `Q` / `E` — aylanish | `Shift` — yugurish |
| `Space` — tortish kuchini oshirish | `E` — namuna olish / o‘zaro ta’sir |
| `Shift` — boost | `R` — roverga o‘tirish / chiqish |
| `C` — kamera rejimi | `V` — birinchi/uchinchi shaxs kamerasi |
| `M` — xarita | Maus — kamera |
| `Esc` — pauza | `M` — xarita |
| | `Esc` — pauza |

Sichqoncha bilan tortib kamerani aylantirish, g‘ildirak bilan yaqinlashish mumkin. Yer ustiga qo‘nish tugallangach sirt rejimiga avtomatik o‘tiladi; istasangiz tasdiqlash tugmasi bilan ham chiqish mumkin.

## Modullar

- **Koinot / Xarita** — 18 jism (8 sayyora, Oy, Fobos, Deymos, Yevropa, Ganimed, Kallisto, Titan, Enkelad, Serera va Pluton), real teksturalar, orbital harakat, 3D tanlash va qidiruv, vaqt masshtabi.
- **Sayyoralar** — barcha 18 jism bo‘yicha to‘liq o‘zbekcha ilmiy ma’lumotlar, tarix, missiyalar, xavflar va faktlar katalogi.
- **Kema angari** — 5 xil protseduraviy kema, rang/nom sozlash, kamera burchaklari.
- **Parvoz** — inertial fizika, yoqilg‘i, telemetriya, kokpit/tashqi kamera, barcha jismlarni skanerlovchi dinamik yaqinlik tizimi va qidiruvchi navigatsiya xaritasi. Eng yaqin jismga qarab qo‘nish yoki orbital kuzatuv tugmasi avtomatik chiqadi.
- **Qo‘nish** — yondashuv, atmosferali/atmosferasiz tushish, asta-sekin sekinlashish, relyefga mos tegish, chang va dvigatel effektlari, tasdiqlash. Gaz va muz gigantlarida sirt ko‘rsatilmaydi: faqat atmosfera/orbital kuzatuv sahni ishlatiladi.
- **Sirt** — yagona relyef/textura/yoritish modeli asosida harakat, tortishishga mos sakrash, yurish/yugurish/sakrash animatsiyasi, to‘siqlar, namunalar, rover, stansiya va silliq uchinchi-shaxs kamerasi.
- **Missiyalar / Tadqiqotlar / Statistikalar** — faqat haqiqiy harakatlar bilan ochiladigan vazifalar, XP va jurnal.
- **ASTROGUIDE** — o‘zbekcha javoblar; server sozlanmagan bo‘lsa mahalliy bilim bazasi ishlatiladi (UI da aniq ko‘rsatiladi).
- **Sozlamalar** — grafika sifati, ovoz, vaqt masshtabi, ma’lumotlarni tiklash.

Natijalar `localStorage` da saqlanadi.

## AI yordamchisi (ixtiyoriy)

`VITE_ASTROGUIDE_ENDPOINT` berilmasa, yordamchi mahalliy bilim bazasidan javob beradi — bu haqiqiy AI emas va interfeysda shunday ko‘rsatiladi.

Server orqali haqiqiy AI ulash uchun:

```bash
cp .env.example .env
# .env ichida ASTROGUIDE_API_KEY va kerak bo‘lsa ASTROGUIDE_BASE_URL / MODEL ni to‘ldiring
npm run ai:server
```

Keyin `.env` da `VITE_ASTROGUIDE_ENDPOINT=http://localhost:8787/api/astroguide` qoldirib, `npm run dev` ni qayta ishga tushiring. Server (Node, `server/astroguide.mjs`) kalitni faqat server tomonida saqlaydi, OpenAI-mos `/chat/completions` API ga murojaat qiladi va `POST /api/astroguide` manzilida `{ "reply": "...", "source": "ai" }` qaytaradi. `ASTROGUIDE_CORS_ORIGIN` bilan ishlab chiqarishda ruxsat etilgan domenni cheklang. Kalitni hech qachon `VITE_` prefiksi bilan frontendga yubormang.

## Ma’lumotlar va huquqiy ma’lumot

- Fizik ko‘rsatkichlar (diametr, massa, tortishish, harorat, orbita davri) NASA, USGS va ESA ochiq ma’lumotlariga asoslangan.
- Teksturalar: NASA hosilali tasvirlar (`mrdoob/three.js`, `jeromeetienne/threex.planets` namunalaridan), `CelestiaProject/CelestiaContent`, MIT litsenziyali `artastra@1.0.8` va Solar System Scope CC BY 4.0 tekshiralari (`GemB1123/gemb-planet-textures`). Qo‘shimcha jismlar manbalari `public/textures/planets/ADDITIONAL-CREDITS.txt` va SPDX fayllarida keltirilgan.
- Kema, astronavt, rover va sirt relyefi tijorat 3D modellar o‘rniga protseduraviy geometry bilan yaratilgan.
- Ovozlar Web Audio orqali sintez qilinadi; hech qanday ovoz fayli talab qilinmaydi.

## Cheklovlar

- Orbital harakat va tezliklar vizual maqsadlarda soddalashtirilgan; haqiqiy astronomik qiymatlar ma’lumot panellarida keltirilgan.
- Qo‘nish va sirt muhiti ta’limiy rekonstruksiya hisoblanadi; haqiqiy fizik simulyatsiya yoki real namuna tahlili emas.
- Gaz va muz gigantlarida qattiq sirt yo‘q, shuning uchun faqat orbital kuzatuv mavjud.
- AI javoblari xatolarga ega bo‘lishi mumkin; muhim ma’lumotlarni NASA/USGS manbalari bilan tekshiring.
- WebGL mavjud bo‘lmaganda 3D sahna o‘rniga tushuntirish ekrani ko‘rsatiladi, sayyora ma’lumotlari katalogda ochiq qoladi.
