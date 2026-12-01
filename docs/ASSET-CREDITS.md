# ASTROX — aktivlar va manbalar

ASTROX NASA rasmiy mahsuloti emas. Quyidagi manbalar ochiq ma’lumot va/yoki ochiq litsenziyalangan tasvirlarga asoslangan. NASA/JPL/ESA/USGS nomlari faqat manba va e’tirof uchun keltirilgan.

## Sayyora teksturalari

### Asosiy jismlar
- `earth_day_4096.jpg`, `earth_night_4096.jpg`, `earth_clouds_1024.png`, `earth_normal_2048.jpg`, `earth_specular_2048.jpg` — NASA Earth Observatory / Visible Earth hosilali xaritalar, `mrdoob/three.js` va `jeromeetienne/threex.planets` namunalaridan olingan nusxalar.
- `marsmap1k.jpg`, `marsbump1k.jpg`, `ss_mars.jpg` — NASA/USGS Mars global xaritalari.
- `mercurymap.jpg`, `mercurybump.jpg`, `ss_mercury.jpg` — NASA MESSENGER / USGS asosidagi xarita.
- `venusmap.jpg`, `venusbump.jpg`, `ss_venus.jpg`, `ss_venus_surface.jpg` — NASA Magellan / ESA Venus Express asosidagi tasvirlar.
- `jupitermap.jpg`, `ss_jupiter.jpg` — NASA Voyager/Galileo/Juno asosidagi xarita.
- `saturnmap.jpg`, `saturnringcolor.jpg`, `ss_saturn.jpg`, `ss_saturn_rings.png`, `uranusringcolour.jpg` — NASA Voyager/Cassini asosidagi xarita va halqa tasvirlari.
- `uranusmap.jpg`, `neptunemap.jpg`, `ss_uranus.jpg`, `ss_neptune.jpg` — NASA Voyager asosidagi xaritalar.
- `moonmap1k.jpg`, `moon_1024.jpg`, `ss_moon.jpg` — NASA Lunar Reconnaissance Orbiter / USGS asosidagi oy xaritasi.
- `sunmap.jpg`, `ss_sun.jpg` — NASA SDO/SOHO asosidagi Quyosh tasviri.

### Qo‘shimcha jismlar
Batafsil SPDX ma’lumotlari `public/textures/planets/ADDITIONAL-CREDITS.txt` va `LICENSE-*.txt` fayllarida saqlanadi:

- `phobos.jpg` — Phil Stooke Small Bodies Maps, NASA PDS; CC BY 3.0.
- `deimos.jpg` — Phil Stooke Small Bodies Maps, NASA PDS; CC0 1.0.
- `ganymede.jpg` — NASA/JPL-Caltech/ASI/USGS, Bjorn Jonsson, Brian Swift, Askaniy Anpilogov; CC BY 3.0.
- `titan.jpg` — Cassini/VIMS va Huygens ma’lumotlari asosida Askaniy Anpilogov va boshqalar; CC BY 3.0.
- `enceladus.jpg` — Cassini rang xaritasi, Paul Schenk; NASA hosilali.
- `ceres.jpg` — NASA Dawn rang-filtr kompoziti.
- `europa.jpg`, `callisto.jpg` — MIT-litsenziyalangan `artastra@1.0.8`.
- `ss_pluto.jpg` — Solar System Scope / INOVE; CC BY 4.0.
- `ss_2k_stars_milky_way.jpg` — yuqori aniqlikdagi yulduzlar fon xaritasi; faqat fon sifatida ishlatiladi.

## 3D modellar
Kema, astronavt, rover, stansiya va relyef modellari tijorat yoki rigglangan tashqi modellar o‘rniga protseduraviy Three.js geometry bilan yaratilgan. Bu real kosmik apparatlaraning aniq nusxasi emas; ular ta’limiy vizual rekonstruksiyadir.

## Audio
Barcha ovozlar Web Audio API orqali sintez qilinadi. Tashqi audio fayli va litsenziyasi talab qilinmaydi; `AudioContext` faqat aniq foydalanuvchi harakatidan keyin yaratiladi, avtomatik ijro yo‘q.

Parvoz, qo‘nish, orbita va sirt sahnalari uchun alohida dron/shovqin profillari mavjud. Shamol qatlami jism atmosferasi va vizual chang profilinga qarab kuchayadi; bular haqiqiy yozuv emas, balki original sintez qilingan muhit tovushlaridir.
