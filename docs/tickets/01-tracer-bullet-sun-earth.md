# 01: Tracer bullet — ดวงอาทิตย์ + โลก ณ วันนี้

**What to build:** เปิดเว็บแล้วเห็นดวงอาทิตย์และโลกในตำแหน่งจริงของวันนี้ หมุน/ซูมกล้องได้ ticket นี้วางโครงทุกชั้นครั้งแรก: โปรเจกต์, Body catalogue (เฉพาะโลก), Ephemeris engine, Scale mapper (compressed), Simulation store, scene และ test เทียบ JPL Horizons

**Blocked by:** None (can start immediately)

**Acceptance criteria:**

- [ ] โปรเจกต์ Vite + React + TypeScript + React Three Fiber + drei + Tailwind v4 + Zustand + Vitest สร้างที่ ~/WorkSpace/solar-system และ `git init` แล้ว
- [ ] `npm run dev` เปิดเว็บได้ และ `npm run build` ได้ static site โดยไม่มี error
- [ ] Ephemeris engine รับ body id + Julian Date แล้วคืนตำแหน่ง heliocentric (AU, ecliptic J2000), ความเร็วโคจร (km/s) และระยะจากดวงอาทิตย์ โดยใช้ JPL Standish Table 1 และแก้สมการเคปเลอร์ด้วย Newton–Raphson
- [ ] Engine ไม่พึ่ง React หรือ three.js
- [ ] Vitest: ตำแหน่งโลกที่ 3 วันที่ (เช่น J2000, 1900, 2040) ตรงกับ JPL Horizons คลาดไม่เกิน ~1°
- [ ] Scale mapper แปลงแกน ecliptic (Z-up) เป็น three.js (Y-up) ที่จุดเดียว
- [ ] Simulation store เก็บเวลาจำลองเป็น Julian Date เริ่มต้นที่วันนี้
- [ ] Scene มีดวงอาทิตย์ (emissive) และโลก (ทรงกลมสีพื้น) วางตามตำแหน่งที่ engine คำนวณ พร้อม OrbitControls (ลากหมุน, scroll ซูม, คลิกขวา pan)
