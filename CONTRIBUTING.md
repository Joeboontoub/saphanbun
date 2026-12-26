<h1 align="center">🤝 วิธีร่วมพัฒนา <sub>(Contributing)</sub></h1>

<p align="center">
  คู่มือนี้พาตั้งแต่ clone โปรเจกต์จนถึง merge pull request และออกรุ่นใหม่<br>
  <i>This guide takes you from a fresh clone to a merged pull request and a new release.</i>
</p>

<p align="center">
  <a href="README.md"><b>← README</b></a>
  &nbsp;·&nbsp;
  <a href="SECURITY.md"><b>🔒 SECURITY.md</b></a>
  &nbsp;·&nbsp;
  <a href="AGENTS.md"><b>🤖 AGENTS.md</b></a>
  &nbsp;·&nbsp;
  <a href="#english">English ↓</a>
</p>

> ⚠️ ไฟล์นี้มีสองภาษาในไฟล์เดียว **แก้ภาษาหนึ่งต้องแก้อีกภาษาใน commit เดียวกัน**
> This file is bilingual. **Change the Thai and English sections together, in the same commit.**

---

## 🇹🇭 ภาษาไทย

> 🛑 **ห้ามใช้ข้อมูลผู้บริจาคจริง** ทั้งตอนทดสอบ ในภาพหน้าจอ issue และ PR และห้าม commit `google-services.json` หรือ keystore

### 1. ติดตั้ง

ต้องมี Node.js 24 และ Git ถ้าจะสร้างไฟล์แอปในเครื่องต้องมี Android Studio กับ JDK 21 เพิ่ม

```bash
git clone https://github.com/Joeboontoub/saphanbun.git
cd saphanbun
npm ci
npm run dev
```

| คำสั่ง | ใช้ทำอะไร |
| --- | --- |
| `npm test` | ทดสอบสิทธิ์ การโหวต การคืนเงิน และบัญชี |
| `npm run check:docs` | ตรวจว่าเอกสารมีครบสองภาษา |
| `npm run build` | ตรวจชนิดข้อมูลและสร้างเว็บ |
| `npm run build:android` | เตรียมไฟล์ให้โฟลเดอร์ `android` แล้วเปิดด้วย Android Studio ได้ |

### 2. โครงสร้างโปรเจกต์

```
src/
  config.ts     ชื่อแอป เปลี่ยนที่นี่ที่เดียว
  domain/       กติกาล้วนๆ ไม่ผูกกับหน้าจอ (flow, vote, ledger, key) พร้อมเทสต์
  state/        ข้อมูลตัวอย่าง คิวคำสั่ง และการบันทึก
  auth/         จำว่าเครื่องนี้เป็นของใคร
  native/       เสียงเตือน ปุ่มย้อนกลับ และแถบสถานะของ Android
  components/   ชิ้นส่วนหน้าจอ ไอคอน และภาพวาด
  pages/        หน้าจอ
android/        โครงแอป Android ของ Capacitor
docs/           แบบฐานข้อมูลและภาพใน README
```

### 3. การตัดสินใจด้านดีไซน์ (กรุณาคงไว้ หรือคุยกันก่อนเปลี่ยน)

| การตัดสินใจ | เหตุผล |
| --- | --- |
| ไม่ต้องสมัคร และไม่มี OTP | คนทำบุญควรทำได้ง่ายที่สุด และ OTP มีค่าส่งทุกข้อความ |
| เบอร์โทรใช้ติดต่ออย่างเดียว | เบอร์ไม่ได้ยืนยัน ใครรู้เบอร์คนอื่นต้องเข้าบัญชีเขาไม่ได้ |
| กุญแจบุญแยกจากใบบุญ | คนชอบแชร์ใบบุญ ถ้ามีกุญแจอยู่ด้วย คนอื่นจะโหวตแทนได้ |
| คืนเงินเข้าบัญชีเดิมเท่านั้น | ต่อให้มีคนขโมยบัญชีไปได้ ก็เปลี่ยนปลายทางเงินไม่ได้ |
| คนที่ไม่โหวตไม่นับว่ายินยอม | ความเงียบไม่ใช่คำอนุญาต |
| ใช้ Capacitor ห่อเว็บเป็นแอป | โค้ดชุดเดียว และได้เสียงเตือนแบบแอปจริง |
| ทุกอย่างบน GitHub มีสองภาษา (ไทยก่อน แล้วอังกฤษ) | ให้คนที่ไม่เก่งภาษาอังกฤษตามงานได้ทุกขั้น |

### 4. ขั้นตอนการแก้ไข

1. **สร้าง branch** จาก `main` ล่าสุด: `git switch main && git pull && git switch -c fix/short-description`
2. **แก้งาน** ให้มีเรื่องเดียวต่อ PR ถ้าแก้กติกาใน `src/domain/` ต้องเพิ่มเทสต์ทั้งกรณีที่ทำได้และทำไม่ได้
3. **ตรวจในเครื่อง:** `npm test && npm run check:docs && npm run build:android`
4. **Commit** บรรทัดแรกใช้รูปแบบ `English / ไทย` ขึ้นต้นด้วยคำกริยา รวมไม่เกิน ~72 ตัวอักษร เช่น
   `Add refund reminder / เพิ่มเตือนการคืนเงิน` เนื้อหาอธิบายว่า*ทำไม* เป็นภาษาไทยก่อนแล้วตามด้วยอังกฤษ
5. **Push แล้วเปิด pull request** ตั้งชื่อแบบเดียวกับ commit เขียนภาษาไทยก่อน แล้วตามด้วยอังกฤษใต้เส้น `---`
6. **Merge แบบ squash** เมื่อ CI (`check-build`) ผ่าน เพื่อให้ `main` มีหนึ่ง commit ต่อหนึ่งเรื่อง

### 5. ออกรุ่นใหม่

1. ไปที่แท็บ **Actions** เลือก "สร้างแอป Android" แล้วกด **Run workflow**
2. เมื่อเสร็จ ไฟล์จะอยู่ในหน้า Releases และลิงก์ดาวน์โหลดเดิมจะชี้รุ่นใหม่ทันที **คนอื่นโหลดได้เลย** จึงควรลองบนมือถือจริงก่อน

แอปเซ็นด้วยกุญแจใน GitHub Secrets สองค่า คือ `ANDROID_KEYSTORE_BASE64` และ `ANDROID_KEYSTORE_PASSWORD` (ชื่อ alias คือ `saphanbun`)
คนที่ fork ไปต้องสร้างกุญแจของตัวเองด้วย `keytool` เก็บไว้นอกโปรเจกต์ และสำรองไว้ ถ้ากุญแจหาย รุ่นใหม่จะลงทับรุ่นเก่าไม่ได้

---

<a id="english"></a>

## 🇬🇧 English

> 🛑 **Never use real donor data** in testing, screenshots, issues or PRs, and never commit `google-services.json` or a keystore.

### 1. Set up

You need Node.js 24 and Git. To build the APK on your own computer you also need Android Studio and JDK 21.

```bash
git clone https://github.com/Joeboontoub/saphanbun.git
cd saphanbun
npm ci
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm test` | Tests permissions, voting, refunds and the book |
| `npm run check:docs` | Checks that the docs are bilingual |
| `npm run build` | Type check and web build |
| `npm run build:android` | Prepares the `android` folder, which then opens in Android Studio |

### 2. How the project is organised

```
src/
  config.ts     the app name, set in this one place
  domain/       pure rules with no UI (flow, vote, ledger, key), with tests
  state/        demo data, the command queue and saving
  auth/         remembers whose device this is
  native/       sound alerts, back button and status bar on Android
  components/   screen parts, icons and drawings
  pages/        screens
android/        the Capacitor Android project
docs/           the database design and README images
```

### 3. Design decisions (please keep them, or discuss first)

| Decision | Why |
| --- | --- |
| No account and no OTP | Donating should be as easy as possible, and every OTP message costs money. |
| A phone number is for contact only | It is not verified; knowing someone's number must not open their account. |
| The merit key is separate from the merit slip | People share slips, and a key on one would let others vote for them. |
| Refunds go only to the original account | Even a stolen account cannot redirect the money. |
| Not voting is not consent | Silence is not permission. |
| Capacitor wraps the web app | One codebase, with real app notifications. |
| Everything on GitHub is bilingual (Thai first, then English) | Teammates who are not strong in English can follow every step. |

### 4. Making a change

1. **Create a branch** from an up-to-date `main`: `git switch main && git pull && git switch -c fix/short-description`
2. **Make the change.** One topic per PR. A change to a rule in `src/domain/` needs tests for the allowed and the denied case.
3. **Check locally:** `npm test && npm run check:docs && npm run build:android`
4. **Commit** with an `English / ไทย` subject, imperative, under ~72 characters, e.g.
   `Add refund reminder / เพิ่มเตือนการคืนเงิน`. Explain _why_ in the body, in Thai and then English.
5. **Push and open a pull request.** Title it like a commit. Write Thai first, then English below the `---` line.
6. **Squash and merge** once CI (`check-build`) passes, so `main` keeps one commit per topic.

### 5. Publishing a release

1. Open the **Actions** tab, choose "สร้างแอป Android" and press **Run workflow**.
2. When it finishes, the file is on the Releases page and the existing download link points to it at once. **Anyone can download it**, so try the change on a real phone first.

The app is signed with a key held in two GitHub secrets, `ANDROID_KEYSTORE_BASE64` and `ANDROID_KEYSTORE_PASSWORD` (the alias is `saphanbun`).
If you fork this, create your own key with `keytool`, keep it outside the project and back it up. If the key is lost, new versions cannot be installed over old ones.
