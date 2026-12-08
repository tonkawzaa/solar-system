# 10: URL sync + keyboard shortcuts

**What to build:** ผู้ใช้แชร์ลิงก์ที่เปิดแล้วเห็นวันที่และดาวเดียวกัน และควบคุมทุกอย่างหลักได้จากคีย์บอร์ด

**Blocked by:** 03, 04, 08

**Acceptance criteria:**

- [ ] เปิด `?date=YYYY-MM-DD&focus=<body id>` แล้วกระโดดไปวันที่นั้นและบินไปหาดาวนั้น
- [ ] ค่าที่ไม่ถูกต้องหรือนอกช่วง 1800–2050 fallback เป็นวันนี้และมุมมองภาพรวม ไม่ crash
- [ ] URL อัปเดตด้วย history.replaceState แบบ debounce เมื่อ pause, เลือกวันที่ หรือเปลี่ยน focus ไม่เขียนทุก frame
- [ ] Shortcuts: Space = play/pause, 0 = Sun, 1–8 = ดาวเคราะห์, Esc = ภาพรวม, ←/→ = ลด/เพิ่มความเร็ว, R = Real scale
- [ ] Shortcuts ไม่ทำงานขณะพิมพ์ในช่อง input (เช่น date picker)
