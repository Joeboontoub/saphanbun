<h1 align="center">🌉 หมอพรสะพานบุญ <sub>(MhorPorn SaPhanBun)</sub></h1>

<p align="center">
  แอปบริจาคที่ผู้บริจาคต้องยินยอมเกิน 60% ก่อนมูลนิธิใช้เงิน และตามเงินได้ทุกบาทจนถึงใบเสร็จ<br>
  <i>A donation app where more than 60% of donors must agree before the foundation spends, and every baht can be followed to its receipt.</i>
</p>

<p align="center">
  <a href="https://github.com/Joeboontoub/saphanbun/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/Joeboontoub/saphanbun/actions/workflows/ci.yml/badge.svg"></a>
  <a href="https://github.com/Joeboontoub/saphanbun/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/Joeboontoub/saphanbun?label=APK"></a>
  <img alt="Android 7+" src="https://img.shields.io/badge/Android-7.0%2B-3DDC84?logo=android&logoColor=white">
  <img alt="TypeScript 7" src="https://img.shields.io/badge/TypeScript-7-3178c6">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-149eca">
  <img alt="Capacitor 8" src="https://img.shields.io/badge/Capacitor-8-119eff">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-blue"></a>
</p>

<p align="center">
  <a href="https://github.com/Joeboontoub/saphanbun/releases/latest/download/saphanbun.apk"><b>📱 ดาวน์โหลดแอป / Download the APK</b></a>
  &nbsp;·&nbsp;
  <a href="CONTRIBUTING.md">🤝 Contributing</a>
  &nbsp;·&nbsp;
  <a href="SECURITY.md">🔒 Security</a>
  &nbsp;·&nbsp;
  <a href="AGENTS.md">🤖 AGENTS.md</a>
  &nbsp;·&nbsp;
  <a href="#english">English ↓</a>
</p>

<p align="center"><img src="docs/screens.webp" alt="หน้าแรก ใบบุญ ผลโหวต และบัญชีของงานบุญ / Home, merit slip, vote result and project ledger" width="900"></p>

> 🧪 **ต้นแบบ ใช้ข้อมูลสมมติ ไม่รับเงินจริง** และยังไม่ใช่มูลนิธิที่จดทะเบียน
> **Prototype with made-up data. It takes no real money** and is not a registered foundation.

> ⚠️ ไฟล์นี้มีสองภาษาในไฟล์เดียว **แก้ภาษาหนึ่งต้องแก้อีกภาษาใน commit เดียวกัน**
> This file is bilingual. **Change the Thai and English sections together, in the same commit.**

---

## 🇹🇭 ภาษาไทย

### คืออะไร

แอปต้นแบบสำหรับมูลนิธิ ที่ตอบคำถามเดียวของคนทำบุญ: **"เงินของฉันไปไหน"** มูลนิธิใช้เงินเองไม่ได้ ต้องขอผู้บริจาคของโครงการนั้นก่อนทุกครั้ง และทุกคนเปิดดูบัญชีกับใบเสร็จได้

### เงินเดินทางอย่างไร

```
ร่วมบุญ → มูลนิธิขอใช้เงิน → ผู้บริจาคโหวตเกิน 60% → กรรมการ 2 คนอนุมัติ → โอนให้ผู้ขาย → ใบเสร็จ → ผู้ตรวจสอบเทียบยอด
```

### ทำอะไรได้บ้าง

| ส่วน | ทำอะไร |
| --- | --- |
| ร่วมบุญ | ใส่แค่ชื่อกับเบอร์ ไม่ต้องสมัคร ไม่มีรหัสผ่าน อีเมลใส่หรือข้ามก็ได้ |
| โหวต | เลือกยินยอมตามแผนล่วงหน้า หรือโหวตเองทุกครั้ง เปลี่ยนใจได้จนปิดโหวต |
| บัญชี | เห็นเงินเข้า เงินออก และเงินคืนทุกรายการ พร้อมปุ่มตรวจว่ามีใครแก้ย้อนหลังไหม |
| ใบบุญและกุญแจบุญ | ใบบุญส่งต่อให้คนอื่นดูได้ ส่วนกุญแจบุญเก็บไว้เปิดบุญของตัวเอง |
| ขอเงินคืน | ขอได้ก่อนเงินถูกใช้ คืนเข้าบัญชีเดิมที่โอนมาเท่านั้น |
| เสียงเตือน | เสียงระฆังเรือ ดังแม้ปิดหน้าจอ (ตอนนี้เตือนจากในเครื่องตัวเอง) |

### กติกาหลัก

- ต้องได้เสียง**เกิน** 60% ของผู้มีสิทธิ์**ทั้งหมด** (60% พอดีไม่ผ่าน) คนที่ไม่ตอบไม่นับว่ายินยอม
- หนึ่งคนหนึ่งเสียง ไม่ขึ้นกับยอดบริจาค และคนของมูลนิธิร่วมบุญหรือโหวตไม่ได้
- ใบเสร็จไม่ตรงกับเงินที่โอน กดตรวจผ่านไม่ได้
- เงินเก็บเป็นสตางค์จำนวนเต็ม และบัญชีผูกรหัส SHA-256 ต่อกันทุกบรรทัด
- มีเทสต์ 66 ข้อ ทั้งกรณีที่ทำได้และทำไม่ได้

### ออกแบบให้ผู้สูงอายุใช้ได้

ตัวอักษรปกติ 18px และไม่มีเล็กกว่า 16px ปุ่มสูงอย่างน้อย 48px ทุกส่วนมีหมายเลขและหัวข้อ ตัวเลขทุกตัวมีคำกำกับ และปุ่มที่กดไม่ได้จะบอกเหตุผล

### ลองใช้

1. เปิด[ลิงก์ดาวน์โหลด](https://github.com/Joeboontoub/saphanbun/releases/latest/download/saphanbun.apk)บนมือถือ Android 7 ขึ้นไป แล้วเปิดไฟล์เพื่อติดตั้ง
2. ถ้าเครื่องถาม ให้อนุญาตการติดตั้งจากเบราว์เซอร์นั้น เพราะแอปไม่ได้อยู่ใน Play Store
3. ลองทุกหน้าที่ได้ที่ลิงก์ **"โหมดทดลอง"** ล่างสุดของหน้าแรก สลับเป็นเจ้าหน้าที่ กรรมการ และผู้ตรวจสอบได้

### รันในเครื่อง

ต้องมี Node.js 24

```bash
git clone https://github.com/Joeboontoub/saphanbun.git
cd saphanbun
npm ci
npm run dev
```

วิธีสร้างไฟล์แอปและออกรุ่นใหม่อยู่ใน [CONTRIBUTING.md](CONTRIBUTING.md)

### เทคโนโลยีที่ใช้

TypeScript 7 · React 19 · Vite 8 · Vitest · Capacitor 8 (Android) · GitHub Actions

### สิ่งที่ยังไม่มี

- **ฐานข้อมูลกลาง** ตอนนี้แต่ละเครื่องเห็นข้อมูลของตัวเอง และสิทธิ์ตรวจในเครื่อง จึงยังกันคนตั้งใจโกงไม่ได้
- พุชข้ามเครื่อง การส่งอีเมล และรูปใบเสร็จจริง
- การบังคับ 1 บัญชีธนาคารต่อ 1 เสียง และการคืนเงินที่เหลือเมื่อยกเลิกทั้งโครงการ

### ที่มาของชื่อ

"หมอพร" คือพระนามที่ชาวบ้านใช้เรียกกรมหลวงชุมพรเขตอุดมศักดิ์ โปรเจกต์นี้ตั้งใจทำถวาย และไม่ได้เกี่ยวข้องกับหน่วยงานใด การใช้ชื่อกับมูลนิธิจริงต้องขออนุญาตก่อน เปลี่ยนชื่อแอปได้ที่ `src/config.ts` ที่เดียว

### สัญญาอนุญาต

[MIT](LICENSE) มูลนิธิไหนสนใจนำไปใช้ต่อได้ฟรี ก่อนรับเงินจริงควรให้นักกฎหมายและนักบัญชีตรวจกติกาก่อน

---

<a id="english"></a>

## 🇬🇧 English

### What it is

A prototype for foundations that answers a donor's one question: **"Where did my money go?"** The foundation cannot spend on its own. It must ask that project's donors every time, and everyone can open the book and the receipts.

### How the money travels

```
Donate → foundation asks to spend → over 60% of donors agree → 2 board members approve → supplier is paid → receipt → auditor matches the amounts
```

### What it does

| Part | What it does |
| --- | --- |
| Donating | Just a name and a phone number. No account, no password; email is optional |
| Voting | Agree in advance to the published plan, or vote every time. You can change your mind until voting closes |
| Book | Every baht in, out and refunded, with a button that checks for edited history |
| Merit slip and merit key | The slip is for sharing; the key is private and opens your own donations |
| Refunds | Available until the money is spent, and only to the account it came from |
| Sound alerts | A ship's bell that rings with the screen off (for now, alerts come from the device itself) |

### Core rules

- A vote needs **more than** 60% of **all** eligible donors (exactly 60% fails). Not answering is not consent.
- One person, one vote, whatever the amount. Foundation staff cannot donate or vote.
- A receipt that does not match the payment cannot be approved.
- Money is stored as whole satang, and every line of the book is chained with SHA-256.
- 66 tests cover both allowed and denied cases.

### Designed for older people

Body text is 18px and nothing is smaller than 16px. Touch targets are at least 48px tall. Every section is numbered and titled, every number has a label, and a disabled button says why.

### Try it

1. Open the [download link](https://github.com/Joeboontoub/saphanbun/releases/latest/download/saphanbun.apk) on a phone with Android 7 or later, then open the file to install it.
2. If the phone asks, allow installs from that browser; the app is not on the Play Store.
3. Try every role from the **"โหมดทดลอง"** (demo mode) link at the bottom of the home page: staff, board member and auditor. The app itself is in Thai.

### Run it locally

You need Node.js 24.

```bash
git clone https://github.com/Joeboontoub/saphanbun.git
cd saphanbun
npm ci
npm run dev
```

Building the APK and publishing a release are covered in [CONTRIBUTING.md](CONTRIBUTING.md).

### Tech stack

TypeScript 7 · React 19 · Vite 8 · Vitest · Capacitor 8 (Android) · GitHub Actions

### Not there yet

- **A shared database.** Each device sees only its own data and checks permissions itself, so it cannot stop a determined cheat.
- Push between devices, sending email, and real receipt photos.
- Enforcing one vote per bank account, and returning what is left when a whole project is cancelled.

### About the name

"Mhor Porn" (หมอพร) is what villagers called Prince Abhakara Kiartivongse, Prince of Chumphon. This project is made in his honour and is not connected to any organisation. A real foundation would need permission to use the name; the app name is set in one place, `src/config.ts`.

### License

[MIT](LICENSE). Any foundation may use it for free. Have a lawyer and an accountant review the rules before taking real money.
