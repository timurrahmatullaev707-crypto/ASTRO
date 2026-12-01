# ASTROX — ustuvor nuqsonlar hisoboti

Ushbu hujjat 1-bosqich auditining natijasi va keyingi tuzatishlarning holati. Har bir band manba kodidagi haqiqiy sababga ishora qiladi.

Belgilar: **✅** kodda tuzatildi va kamida `typecheck`/`lint` dan o‘tdi · **◐** qisman yoki vizual tasdiqlash cheklangan · **⏳** hali bajarilmagan.

## P0 — Kritik xatolar

| Holat | Muammo | Tuzatish |
| --- | --- | --- |
| ✅ | Gaz gigantlariga yolg‘on qattiq sirt ko‘rsatilgan | `Landing.tsx` endi `walkable === false` jismlar uchun `OrbitalScene` ni ishlatadi; relyef, qo‘nish maydoni va sirt kamerasi yo‘q. |
| ✅ | Qo‘nish/orbital kuzatuvdan keyin telemetriya to‘xtagan | `returnToFlight()` qo‘nish va kuzatuv tugmalariga ulandi; `FlightScene` yaqinlik skanerini qayta nashr etadi. |
| ✅ | Faqat bitta manzilga qo‘nish | `spawnForDestination()` manzil yonida spawn qiladi; `scanNearbyBodies()` barcha 18 jismni skanerlaydi; HUD har safar eng yaqin yaroqli jismga qarab harakat tugmasini yaratadi. |
| ✅ | `Tab` va takroriy `keydown` muammolari | `useKeyPress` `event.repeat` ni filtrlaydi; `useGameKeys` `Tab` ning brauzer xatti-harakatini bloklamaydi. |
| ✅ | Sayyora LOD tanlanmagan | `SolarSystemCanvas` / `FlightScene` masofa va sifatga qarab `lazy`/`detail` tarmoqlarini ishlatadi; teksturalar kechiktiriladi. |
| ✅ | Yulduz kemasi oldinga teskari qaragan | `FlightScene` oldinga vektorni kema burni `-Z` ga moslashtirdi va spawn paytida burni manzilga qaratadi. |
| ✅ | Shikastlangan qo‘nish tugmasi | `SurfaceHUD` endi soxtа `KeyboardEvent` emas, `astrox:exit-rover` custom eventini yuboradi. |

## P1 — Planetarning vizual realizmi

- ✅ **Rang boshqaruvi** — `SceneCanvas` ACES tone mapping va sRGB output ishlatadi; planet shaderlariga `tonemapping_fragment` / `colorspace_fragment` qo‘shildi.
- ✅ **Ma’lumot xaritalari** — albedo/bulut/halqa sRGB, bump/normal/specular chiziqli sifatida o‘qiladi; Yer specular xaritasi roughness ga aylantiriladi.
- ✅ **Halqa UV** — halqa shaderi radiusga asoslangan UV oladi; ilgari teksturaning bitta chizig‘iga yiqilgan halqa tuzilmasi tiklandi.
- ✅ **PBR yuzasi** — `MeshStandardMaterial` map/normalMap/roughnessMap/bumpMap/displacementMap bilan ishlaydi; mavjud xaritalar jismga qarab tanlanadi.
- ✅ **Displacement** — relyefli jismlarda modest displacement va quality asosida 56–144 segment ishlatiladi. Bu haqiqiy topografik mesh emas, balki mavjud bump xaritasidan olingan vizual relyef.
- ✅ **Yoritish** — barcha sahnalar `SharedSunLight` va umumiy `SUN_DIRECTION` ishlatadi; LOW dan tashqari rejimlarda soyalar yoqilgan; HIGH/ULTRA da bloom mavjud.
- ◐ **Atmosfera** — rim/scattering shadersi, bulut va tungi chiroqlar qatlamlari bor, ammo ko‘p qatlamli fizik radiative transfer simulyatsiyasi yo‘q.
- ◐ **Streaming** — LOD va kechiktirilgan tekstura yuklash ishlaydi; haqiqiy asset streaming/chunk tizimi yo‘q.

## P2 — Har bir jism uchun alohida muhit

- ✅ `terrain.ts` jism turiga qarab krater, kanyon, vulqon, muz va chang profillarini ishlatadi; tosh/tosiq soni sifatga bog‘liq.
- ✅ `surfaceVisuals.ts` osmon, tuman, chang, yoritish, tekstura takrorlanishi va rang parametrlarini bitta joyda saqlaydi; qo‘nish va sirt sahnasi bir profilni ishlatadi.
- ✅ Gaz/ice gigantlari (Yupiter, Saturn, Uran, Neptun) faqat orbital kuzatuvga ega.
- ◐ Venera va Titan robotik lander rejimi alohida ishlanmagan: ular hozircha protseduraviy astronavt bilan tadqiq qilinadi.
- ◐ Yuqori aniqlikdagi topografik relyef va real krater geometry o‘rniga procedural balandlik maydoni ishlatiladi.

## P3 — O‘yin chuqurligi

- ✅ Missiyalar 9 dan 24 gacha kengaytirildi: 3 bob, tartib, old shartlar, XP va kema ochish mukofotlari mavjud.
- ✅ Faol missiya saqlanadi; parvoz va sirt HUD larida haqiqiy event progressi ko‘rsatiladi.
- ✅ 5 kemaga XP evaziga ochish va 4 turdagi modernizatsiya qo‘shildi; tezlik/yoqilg‘i/xarakat parametrlari parvoz fizikasiga ta’sir qiladi.
- ✅ 8 yutuq, 5 baza moduli, 240 tagacha yoziladigan ilmiy jurnal va versiyali `localStorage` migratsiyasi qo‘shildi.
- ✅ Statistika sintetik foiz o‘rniga haqiqiy qo‘nish va tadqiqot nuqtalari asosida hisoblanadi.
- ✅ Qayta yuklashda eski saqlangan `shipId` qulflangan kemaniko‘rsatib qolsa, `merge` uni `explorer` ga qaytaradi; boshqa progress saqlanib qoladi.
- ◐ To‘liq kampaniya oxirigacha brauzerda o‘ynalib chiqilmagan; faqat alohida mexanikalar tekshirildi.

## P4 — Boshqaruv va qulaylik

- ✅ ULTRA rejimi qo‘shildi; DPR, antialias, bloom va tekstura sifati rejimga bog‘liq.
- ✅ Birinchi/uchinchi shaxs kameralari, `V` tugmasi va HUD dagi kamera tugmasi ishlaydi.
- ✅ Astronavt yurish/yugurish/sakrash/tushish animatsiyasi, rover tezlanish/sekinlashish, relyefga mos±tilt va to‘siq bilan to‘qnashuv mavjud.
- ✅ Dvigatel ovozi sahna o‘chganda o‘chiriladi; xarita `M`/`Escape` bilan ochiladi va yopiladi.
- ✅ Birinchi parvoz va birinchi qo‘nish uchun kontekstual o‘zbekcha maslahatlar qo‘shildi; tutorial 6 bosqichga kengaytirildi.
- ◐ Skaner uchun alohida qo‘l animatsiyasi va roverning to‘liq suspenziya simulyatsiyasi yo‘q; relyefga mos egilish vizual darajada amalga oshirilgan.

## P5 — Audio va testlash

- ✅ Audio faqat foydalanuvchi harakatidan keyin yoqiladi; ovoz yo‘q/mute va volume saqlanadi.
- ✅ Parvoz, qo‘nish, orbita va sirt uchun alohida sintez qilingan muhit profillari qo‘shildi; atmosferaga qarab shovqin qatlami kuchayadi.
- ✅ ASTROGUIDE mahalliy javob sababini (`not_configured` / `endpoint_error`) ko‘rsatadi va har doim “Mahalliy bilim bazasi” belgisini chiqaradi.
- ◐ Avtomatlashtirilgan test skrypti yo‘q; tasdiqlash `typecheck`, `lint`, `build`, DOM/state tekshiruvlari va qo‘lda brauzer yuritish orqali olib borildi. Audio profillari kod darajasida tasdiqlangan, ammo quloq bilan tinglab tekshirilmagan.

## Brauzerda tasdiqlangan holatlar

`http://localhost:5174/` da 14 marshrut (`/`, `/koinot`, `/sayyoralar`, `/kema`, `/missiyalar`, `/xarita`, `/tadqiqotlar`, `/astroguide`, `/modullar`, `/statistikalar`, `/sozlamalar`, `/parvoz`, `/qonish`, `/sirt`) o‘z belgilari bilan ochildi; error darajasidagi konsol xabari yo‘q. 18 jism ko‘rinadi, `Titan` qidiruvi to‘g‘ri filtrlanadi, jism panellari to‘liq o‘zbekcha matnga ega, `HIGH` sifat sozlamasi qayta yuklashdan keyin saqlanib qoldi.

Yakuniy DOM/state yurituvida quyidagilar tasdiqlandi: 3 bob va 24 missiya ko‘rinadi; faol missiya va XP saqlanadi; hangarda qulflangan kemalar `XP bilan ochish` holatida, `gyro_array` sotib olingach chaqqonlik `92 → 104` bo‘lib, XP `340 → 200` ga kamaydi va `localStorage` ga yozildi; baza moduli qurilgach `baseModules: ['habitat']` saqlanadi; ASTROGUIDE “Mahalliy bilim bazasi” va sozlanmaganlik izohini ko‘rsatib, haqiqiy Mars ma’lumoti bilan javob berdi; sirt HUD da birinchi qo‘nish maslahati ko‘rinadi; parvoz skaneri 18 jismni o‘qib, eng yaqin jism sifatida Kallistoni aniqladi va `KALLISTOGA QO‘NISH` tugmasini yaratdi; Yupiter uchun `/qonish` da `ORBITAL KUZATUV`, “qattiq sirt yo‘q” matni va relyefsiz orbital sahna ko‘rsatildi.

Qayta yuklashdan keyin eski saqlangan qulflangan `orion` tanlovi `explorer` ga qaytdi. Qo‘nish ketma-ketligi va animatsiyalarning oxirigacha borishi offscreen `requestAnimationFrame` cheklovi tufayli vizual kuzatilmadi; DOM holati va sahna tanlash tasdiqlandi. Audio chiqishi va to‘liq o‘yin tsikli qo‘lda tinglab/o‘ynab tekshirilmagan.
