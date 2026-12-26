<!--
ชื่อ PR / PR title: "English / ไทย" เช่น "Add refund reminder / เพิ่มเตือนการคืนเงิน" (ไม่เกินประมาณ 72 ตัวอักษร)
เขียนภาษาไทยก่อน แล้วเขียนเนื้อหาเดียวกันเป็นภาษาอังกฤษใต้เส้น ---
Write Thai first, then the same content in English below the --- line.
-->

## ทำอะไร

<!-- เปลี่ยนอะไร 1–2 ประโยค -->

## ทำไม

<!-- ปัญหาหรือเป้าหมาย  Closes #<เลข issue> -->

## ฝากผู้ตรวจ

<!-- จุดที่ไม่แน่ใจ, trade-off, งานที่จะทำต่อ -->

---

## What

<!-- What changes, in 1–2 sentences. -->

## Why

<!-- The problem or goal. Closes #<issue> -->

## Notes for the reviewer

<!-- Anything uncertain, trade-offs, follow-ups. -->

---

## ทดสอบอย่างไร / How I tested it

- [ ] `npm test` และ `npm run build:android` ผ่าน / pass
- [ ] `npm run check:docs` (เอกสารสองภาษา / bilingual docs)
- [ ] แก้กติกาใน `src/domain/` แล้วเพิ่มเทสต์ทั้งกรณีที่ทำได้และทำไม่ได้ / Changed a rule in `src/domain/` and added allowed and denied tests
- [ ] ดูหน้าจอที่กว้าง 320px และ 390px / Looked at the screens at 320px and 390px wide
- [ ] ไม่มีข้อมูลผู้บริจาคจริง, `google-services.json` หรือ keystore ใน PR / No real donor data, `google-services.json` or keystore in this PR

<!-- ภาพหน้าจอเมื่อแก้ UI (ใช้ข้อมูลสมมติ) / Screenshots for UI changes (made-up data only) -->
