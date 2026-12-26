<h1 align="center">🔒 ความปลอดภัย <sub>(Security policy)</sub></h1>

<p align="center">
  <a href="README.md"><b>← README</b></a>
  &nbsp;·&nbsp;
  <a href="#english">English ↓</a>
</p>

> ⚠️ ไฟล์นี้มีสองภาษาในไฟล์เดียว **แก้ภาษาหนึ่งต้องแก้อีกภาษาใน commit เดียวกัน**
> This file is bilingual. **Change the Thai and English sections together, in the same commit.**

---

## 🇹🇭 ภาษาไทย

### แจ้งช่องโหว่

**อย่าเปิด issue สาธารณะ** ให้แจ้งแบบส่วนตัวที่ [Security → Report a vulnerability](https://github.com/Joeboontoub/saphanbun/security/advisories/new)
ผู้ดูแลจะตอบกลับภายใน 7 วัน และจะเปิดเผยรายละเอียดหลังจากแก้ไขแล้วเท่านั้น

### ขอบเขต

- แอปใน repo นี้ เฉพาะ `main` ล่าสุดและรุ่นล่าสุดในหน้า Releases
- เป็นต้นแบบ ใช้ข้อมูลสมมติ ไม่รับเงินจริง ชื่อ เบอร์ และอีเมลที่กรอกจะเก็บในเครื่องของผู้ใช้เท่านั้น ไม่ส่งออกไปไหน

### ไฟล์ที่ไม่อยู่ใน git

| ไฟล์ | ทำไม |
| --- | --- |
| keystore สำหรับเซ็นแอป (`*.keystore`, `*.jks`) | ใครได้ไปจะออกอัปเดตแอปปลอมในชื่อเราได้ |
| `google-services.json`, `.env*` | ค่าของแต่ละโปรเจกต์ Firebase ไม่ควรเผยแพร่ |

### ข้อจำกัดที่รู้อยู่แล้ว (รุ่นต้นแบบ)

- สิทธิ์และกติกาตรวจในเครื่องของผู้ใช้ จึงกันคนที่ตั้งใจแก้แอปไม่ได้ รุ่นใช้จริงต้องตรวจที่ฐานข้อมูลกลาง
- กุญแจบุญเก็บในเครื่องแบบไม่เข้ารหัส รุ่นใช้จริงต้องเก็บเฉพาะค่าแฮชบนเซิร์ฟเวอร์ และจำกัดจำนวนครั้งที่ลอง
- รหัสที่ผูกบัญชีจับการแก้บางรายการได้ แต่คนที่คุมเครื่องอาจคำนวณใหม่ทั้งเล่มได้
- หน้า "โหมดทดลอง" ให้ใครก็สลับเป็นกรรมการได้ รุ่นใช้จริงต้องไม่มีหน้านี้

### สิ่งที่ repo นี้ทำไว้แล้ว

| มาตรการ | ป้องกันอะไร |
| --- | --- |
| เบอร์โทรใช้เปิดบัญชีไม่ได้ และแอปไม่บอกว่าเบอร์ไหนเคยใช้แล้ว | คนอื่นใช้เบอร์เราดูประวัติทำบุญ |
| คืนเงินเข้าบัญชีเดิม และต้องมีกรรมการ 2 คนอนุมัติ | การเปลี่ยนปลายทางเงินคืน |
| CI ตรวจ checksum ของ `gradle-wrapper.jar` ก่อน build | PR ที่แอบเปลี่ยน jar เป็นไฟล์อันตราย |
| CI ของ PR ใช้สิทธิ์แค่อ่าน ไม่มี secret และล็อก action ด้วย commit SHA | action ที่ถูกแก้ไขหรือถูกยึด tag |
| กุญแจเซ็นแอปใช้ได้เฉพาะ workflow ที่ผู้ดูแลกดเอง | PR จากคนนอกเข้าถึงกุญแจ |
| Dependabot (npm และ GitHub Actions) | เวอร์ชันเก่าที่มีช่องโหว่ |

---

<a id="english"></a>

## 🇬🇧 English

### Reporting a vulnerability

**Do not open a public issue.** Report it privately at [Security → Report a vulnerability](https://github.com/Joeboontoub/saphanbun/security/advisories/new).
The maintainer replies within 7 days and discloses details only after a fix is released.

### Scope

- The app in this repository: the latest `main` and the latest version on the Releases page.
- It is a prototype with made-up data and takes no real money. The name, phone number and email you enter stay on your own device and are not sent anywhere.

### Files kept out of git

| File | Why |
| --- | --- |
| Signing keystores (`*.keystore`, `*.jks`) | Anyone holding one could ship fake updates under our name |
| `google-services.json`, `.env*` | Settings of each Firebase project; they should not be published |

### Known limitations (prototype)

- Permissions and rules are checked on the user's device, so they cannot stop someone who modifies the app. Real use needs checks in a shared database.
- The merit key is stored unencrypted on the device. Real use must keep only a hash on a server and limit the number of attempts.
- The hash chain catches a single edited entry, but whoever controls the device could recompute the whole book.
- The demo page lets anyone act as a board member. Real use must not have it.

### What this repository already does

| Measure | Protects against |
| --- | --- |
| A phone number cannot open an account, and the app never says whether a number was used before | Someone using your number to see your donations |
| Refunds go to the original account and need 2 board approvals | Redirected refunds |
| CI checks `gradle-wrapper.jar` against its official checksum before building | A pull request that swaps the jar for a malicious one |
| Pull request CI is read-only, has no secrets and pins actions to commit SHAs | A modified or hijacked action tag |
| Only the workflow the maintainer starts by hand can use the signing key | Outside pull requests reaching the key |
| Dependabot (npm and GitHub Actions) | Old versions with known vulnerabilities |
