# ASTROX — Demo kuni qo‘llanmasi

## Bitta muammo, bitta yechim

**Muammo.** O‘quvchilar Quyosh tizimini 2D rasm va jadvalda ko‘rgani uchun masofa, harakat va sirt muhitini tasavvur qila olmaydi. “Qaysi jismga qo‘nish mumkin, qayerda gaz bor, qayerda qattiq sirt bor?” degan savol ochiq qoladi.

**Yechim.** ASTROX 8 sayyorani 3D da tanlatadi, real ma’lumotini ko‘rsatadi, orbitada kuzatadi, **hammasiga qo‘ndiradi** va namunani jurnalga yozadi. Oylar va mitti jismlar demoda ko‘rinmaydi; to‘liq rejimda saqlanib qolgan.

Qisqa pitch:

> ASTROX Quyosh tizimini 2D rasm emas, 3D tajriba sifatida o‘rgatadi: **tanla → kuzat → qo‘n → namuna ol**.

## Default rejim

Ilk ochilishda **Demo rejimi yoqilgan**. Ushbu holatda:

- Boot ekrani texture yuklanishini kutmaydi; bosh ekran darhol 3D Quyosh tizimi bilan ochiladi.
- Menyuda faqat **Bosh sahifa, Koinot, Sayyoralar, Tadqiqotlar, Sozlamalar** ko‘rinadi.
- Bosh ekranda warp bilan boshlanadigan **kamera uchib kirish kinosi**, katta 3D sayyora, orqa quyosh chaqnashi, skaner halqasi, sayyora oldidan uchib o‘tadigan kema, `2D muammo → 3D yechim` va 8 sayyora tanlagichi bor.
- Kema angari, 24 missiya, yutuqlar, modullar, statistika va AstroGuide yashirin.
- Sirt HUD’ida faqat `WASD` harakat va `E` namuna ko‘rsatiladi; rover, kamera, xarita va missiya panellari yashirin.
- Ma’lumot paneli qisqa: diametr, masofa, tortishish, harorat, sirt, atmosfera va qo‘nish turi. Har bir sayyorada **Qo‘nish** yoki **Atmosferaga qo‘nish** tugmasi bor.

To‘liq rejimga qaytish: **Sozlamalar → Kengaytirilgan**. Orqaga: **Sozlamalar → Oddiy demo**. Tanlov `localStorage` da saqlanadi.

## 5 daqiqlik ssenariy

1. **Bosh sahifa.** Avval warp chiziqlari orasida ASTROX chiqadi, keyin kamera chuqur kosmosdan sayyoraga uchib kiradi: atmosfera porlashi, orqa quyosh chaqnashi, holografik skaner halqasi, lazer sweep, orbita yoyi, yo‘ldoshlar va sayyora oldidan uchib o‘tadigan kema ko‘rinadi. Yirik “Rasmda emas — 3D da his et.” sarlavhasi, 8 sayyora tanlagichi va pastda 3 qadamli yo‘l bor. Sayyora ustiga yoki tanlagichga bosib tanlov o‘zgaradi.
2. **Koinot.** Faqat 8 sayyora ko‘rinadi. Pastdagi sayyora tanlagichi yoki 3D xaritadan Marsni tanlang. Qisqa ma’lumot panelida qo‘nish turi yozilgan.
3. **Parvoz.** Skaner eng yaqin sayyorani topadi. Toshli sayyorada “...ga qo‘nish”, gaz/muz gigantida “... atmosferasiga qo‘nish” tugmasi paydo bo‘ladi.
4. **Qo‘nish.** Toshli sayyorada demo “Sirtga o‘tish” tugmasi bilan darhol sirtga chiqadi. Gaz/muz gigantida zond bulut qatlamiga tushadi va “Natijani ko‘rish” tugmasi chiqadi.
5. **Sirt / atmosfera.** Toshli sayyorda `WASD` bilan harakat qilib, belgiga yaqinlashib `E` bilan namuna oling. Gaz gigantida atmosfera namunasi avtomatik jurnalga yoziladi.
6. **Tadqiqotlar.** Qisqa jurnalda oxirgi voqealar va **“Muammo yechildi. 3D ishladi.”** degan yakuniy xulosa chiqadi.

Qattiq sirt yo‘qligi yashirilmaydi: Yupiter, Saturn, Uran va Neptunda **atmosferaga qo‘nish** ko‘rsatiladi (Galileo zondi misolida). Bu ham muammoning bir qismi — sayt qayerda yurish mumkinligini aniq o‘rgatadi.

## Demo oldidan tekshirish

```bash
npm run typecheck
npm run lint
npm run build
npm run dev
```

Brauzerda `http://localhost:5173/` ni oching. Agar eski holat saqlanib qolgan bo‘lsa, **Sozlamalar → Ma’lumotlarni tiklash** yoki `localStorage` dagi `astrox-state-v1` kalitini o‘chiring.

## Ilmiy va texnik cheklovlar

- Fizik ko‘rsatkichlar NASA/USGS/ESA ochiq ma’lumotlariga asoslangan; sirt va qo‘nish vizual rekonstruksiya.
- Namunalar faqat simulyatsiya qilingan, real tahlil yo‘q.
- Orbita va tezliklar ta’limiy masshtabda soddalashtirilgan.
- Ovoz avtomatik ijro etilmaydi; faqat foydalanuvchi harakatidan keyin yoqiladi.
