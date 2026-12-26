# แบบฐานข้อมูล (Firestore)

> **ต้องปรับก่อนใช้:** เอกสารนี้เขียนตอนที่ยังล็อกอินด้วยเบอร์และ OTP ตอนนี้ผู้ร่วมบุญไม่ต้องล็อกอิน และเพิ่มกุญแจบุญกับการคืนเงินแล้ว กติกาล่าสุดดูที่ `src/domain/flow.ts`

สถานะ: **แบบร่าง ยังไม่ได้ต่อกับแอปและยังไม่ได้ทดสอบกับ Firestore** ตอนนี้แอปเก็บข้อมูลในเบราว์เซอร์

## หลักการ

1. แอปในมือถือ **เขียนฐานข้อมูลตรงๆ ไม่ได้** ทุกคำสั่งผ่าน Cloud Functions ที่ใช้กติกาชุดเดียวกับ `src/domain/flow.ts`
2. ข้อมูลเงินเปิดให้ทุกคนอ่าน ข้อมูลส่วนตัวอ่านได้เฉพาะเจ้าของกับเจ้าหน้าที่
3. หนึ่งคำสั่งทำใน transaction เดียว ยอดเงิน สมุดบัญชี และคำขอจึงเปลี่ยนพร้อมกันเสมอ
4. สมุดบัญชีเพิ่มได้อย่างเดียว แก้หรือลบไม่ได้

## ตาราง

| ที่เก็บ | เก็บอะไร | ใครอ่านได้ |
| --- | --- | --- |
| `users/{uid}` | ชื่อ เบอร์ บทบาท เวลาที่ยินยอม | เจ้าของ, เจ้าหน้าที่ |
| `projects/{id}` | งานบุญ แผนงบ จำนวนผู้ร่วมบุญ รหัสบัญชีล่าสุด | ทุกคน |
| `projects/{id}/ledger/{เลข}` | เงินเข้าออก รหัสกันแก้ | ทุกคน |
| `donations/{id}` | ใครร่วมบุญเท่าไร วิธียินยอม | เจ้าของ, ผู้ตรวจสอบ |
| `requests/{id}` | คำขอใช้เงิน ผลรวมคะแนน ขั้นตอน | ทุกคน |
| `requests/{id}/votes/{uid}` | เสียงของแต่ละคน | เจ้าของเท่านั้น |
| `requests/{id}/eligible/{uid}` | รายชื่อผู้มีสิทธิ์ ณ ตอนเปิดโหวต | เจ้าของเท่านั้น |
| `evidence/{requestId}` | ยอดเทียบ รูป ใบเสร็จที่ปิดข้อมูลแล้ว | ทุกคน |
| `notices/{id}` | แจ้งเตือนของงานบุญ | ทุกคน |
| `users/{uid}/notices/{id}` | แจ้งเตือนส่วนตัว | เจ้าของ |

## ใครทำอะไรได้

| การกระทำ | ผู้ร่วมบุญ | เจ้าหน้าที่ | กรรมการ | ผู้ตรวจสอบ |
| --- | :-: | :-: | :-: | :-: |
| ร่วมบุญ โหวต | ได้ | - | - | - |
| ขอใช้เงิน บันทึกโอน ส่งใบเสร็จ | - | ได้ | - | - |
| อนุมัติหรือไม่อนุมัติ (ครบ 2 คน) | - | - | ได้ | - |
| ตรวจผ่านหรือส่งกลับ | - | - | - | ได้ |
| แจ้งเรื่องผิดปกติ | ได้ | ได้ | ได้ | ได้ |

บทบาทเก็บใน custom claims ของ Firebase Auth ผู้ใช้เปลี่ยนเองไม่ได้ คนที่สมัครเองเป็นผู้ร่วมบุญเสมอ

## กฎความปลอดภัย (ร่าง)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    function me(uid) { return request.auth != null && request.auth.uid == uid; }
    function role(r) { return request.auth != null && request.auth.token.role == r; }

    match /projects/{id} { allow read: if true;
      match /ledger/{n} { allow read: if true; } }
    match /requests/{id} { allow read: if true;
      match /votes/{uid} { allow read: if me(uid); }
      match /eligible/{uid} { allow read: if me(uid); } }
    match /evidence/{id} { allow read: if true; }
    match /notices/{id} { allow read: if true; }
    match /users/{uid} { allow read: if me(uid) || role('staff');
      match /notices/{id} { allow read: if me(uid); } }
    match /donations/{id} {
      allow read: if request.auth != null && (resource.data.uid == request.auth.uid || role('auditor')); }
    // ไม่มี allow write ที่ไหนเลย เขียนได้เฉพาะ Cloud Functions
  }
}
```

## เรื่องที่ต้องระวัง

- เบอร์โทรเปลี่ยนเจ้าของได้ และคนหนึ่งมีหลายเบอร์ได้ "1 เบอร์ 1 เสียง" จึงไม่เท่ากับ "1 คน 1 เสียง" เสมอไป
- บัญชีเจ้าหน้าที่ กรรมการ และผู้ตรวจสอบ ควรมีการยืนยันชั้นที่สองนอกจาก SMS
