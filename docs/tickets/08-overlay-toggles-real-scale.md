# 08: Overlay toggles + Real scale

**What to build:** ผู้ใช้เปิด/ปิด orbit lines และ labels ได้ และกดสลับไป Real scale เพื่อเห็นว่าอวกาศกว้างและว่างแค่ไหน โดยการเปลี่ยนสเกลค่อย ๆ animate

**Blocked by:** 02

**Acceptance criteria:**

- [ ] แถบ toggle มุมขวาบน: Orbit lines, Labels, Real scale ค่าเริ่มต้นเปิดทุกอย่างยกเว้น Real scale
- [ ] Scale mapper รับค่า blend 0–1 ระหว่าง compressed และ real
- [ ] สลับ Real scale แล้วขนาดดาวและระยะทาง animate ประมาณ 1.5 วินาที ทั้งสองทิศทาง
- [ ] ใน Real scale มี label และ marker จุดเล็กแสดงตลอด ดาวไม่หายไปจากจอ
- [ ] กล้องที่กำลังติดตามดาวอยู่ยังติดตามต่อระหว่างและหลังการสลับ
- [ ] ดวงจันทร์และวัตถุอื่นที่ใช้ Scale mapper เปลี่ยนสเกลตามโดยอัตโนมัติ
