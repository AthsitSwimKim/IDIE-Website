# รายงานการตรวจสอบช่องโหว่และความปลอดภัยเว็บไซต์ (Security Audit Report)

- **โครงการ:** IDIE Website (`D:\IDIE Website Claude`)
- **วันที่ตรวจสอบ:** 15 ธันวาคม 2026
- **ขอบเขตการตรวจสอบ:**
  - Frontend (React + TypeScript + Vite ใน `src/` และ `scripts/`)
  - Backend Node.js / Express (`server/`)
  - Backend PHP / IIS (`php-server/httpdocs/`)
  - ไฟล์โครงสร้างและการ Deploy (`Dockerfile`, `docker-compose*.yml`, `Caddyfile`, `.dockerignore`, `web.config`)

---

## สรุปภาพรวม (Executive Summary)

โดยรวมโครงการมีการออกแบบความปลอดภัยพื้นฐานที่ดีหลายจุด เช่น:
- ใช้ Parameterized Query ทุกจุดทั้งฝั่ง Node.js (`mysql2`) และ PHP (`PDO` พร้อม `ATTR_EMULATE_PREPARES => false`) ป้องกัน SQL Injection
- แปลงและเข้ารหัสรูปภาพอัปโหลดใหม่ทั้งหมด (WebP/PNG/JPEG) พร้อมตั้งชื่อไฟล์แบบสุ่ม ป้องกัน Web Shell upload และตัดข้อมูล EXIF
- หน้าแสดงผล Markdown แปลงเป็น React Element โดยตรงโดยไม่ใช้ `dangerouslySetInnerHTML` ป้องกัน Stored XSS
- ฝั่ง PHP มีการตรวจ CSRF (`Origin`, `Sec-Fetch-Site`, `X-CSRF-Token`), Rate Limit บนฐานข้อมูล และตรวจสอบ `password_version` ทุกคำขอ

อย่างไรก็ตาม พบช่องโหว่และจุดที่ควรปรับปรุงรวม **11 รายการ** แบ่งเป็น:
- **ความเสี่ยงสูง (High):** 3 รายการ
- **ความเสี่ยงปานกลาง (Medium):** 5 รายการ
- **ความเสี่ยงต่ำ / เสริมความแข็งแกร่ง (Low / Hardening):** 3 รายการ

| # | ระดับ | หัวข้อ | ส่วนที่ได้รับผลกระทบ |
|---|---|---|---|
| 1 | **High** | ไม่มี Rate Limit ที่หน้า Login และมี Timing Side-Channel เดาชื่อผู้ใช้ | Node.js Backend |
| 2 | **High** | เปลี่ยนรหัสผ่านตัวเองข้ามการตรวจรหัสผ่านเดิมได้ผ่าน `/:id/password` | Node.js Backend |
| 3 | **High** | ขาดการป้องกัน CSRF (Origin / Sec-Fetch-Site / CSRF Token) | Node.js Backend |
| 4 | **Medium** | ขาด HTTP Security Headers สำคัญ (CSP, HSTS, X-Frame-Options, ฯลฯ) | IIS (`web.config`), Caddy, Node.js |
| 5 | **Medium** | `api/setup.php` เปิดเผยสถานะระบบโดยไม่ต้องล็อกอิน และไม่มี Rate Limit | PHP Backend |
| 6 | **Medium** | ไม่ได้ตรวจรูปแบบ URL ในฟิลด์ `srcSet` (แทรก URL ภายนอกได้) | Node.js Backend |
| 7 | **Medium** | ความเสี่ยง Email Header / Reply-To Injection ในฟอร์มติดต่อ | Node.js / PHP Backend |
| 8 | **Medium** | การเพิกถอนเซสชันอาศัย `LIKE` บน JSON และไม่ตรวจสถานะบัญชีซ้ำ | Node.js Backend |
| 9 | **Low** | ลิงก์ใน Markdown ยอมรับ Protocol-Relative URL (`//evil.example`) | Frontend (`src/`) |
| 10 | **Low** | Docker Build Context มีไฟล์ลับจาก `tmp/`, รันด้วย `root`, และเปิดพอร์ต `0.0.0.0` | Docker / Dev Ops |
| 11 | **Low** | Bcrypt Cost Factor ไม่สม่ำเสมอระหว่าง `setup.php` กับ `accounts.php` | PHP Backend |

---

## รายละเอียดช่องโหว่และแนวทางแก้ไข

### ระดับความเสี่ยงสูง (High)

#### 1. ฝั่ง Node.js ไม่มี Rate Limit ที่หน้า Login และมี Timing Side-Channel เดาชื่อผู้ใช้
- **ตำแหน่ง:** `server/src/routes/auth.ts` (บรรทัด 18–62)
- **รายละเอียดปัญหา:**
  1. `POST /api/auth/login` ไม่มีการจำกัดจำนวนครั้งต่อ IP หรือต่อชื่อผู้ใช้ (ต่างจากฝั่ง PHP ที่มี `rate_limit`) ทำให้ผู้โจมตีสามารถยิงสุ่มรหัสผ่าน (Brute-Force / Credential Stuffing) ได้ไม่จำกัด
  2. บรรทัด 36 (`if (!user || !(await verifyPassword(parsed.data.password, user.password_hash)))`) จะข้ามการคำนวณ `scrypt` ทันทีเมื่อไม่พบ `user` ทำให้เวลาตอบกลับต่างกันชัดเจน (~1ms สำหรับชื่อที่ไม่มีจริง vs ~50–100ms สำหรับชื่อที่มีจริง) ทำให้สามารถไล่เช็กรายชื่อบัญชีแอดมินได้
- **ผลกระทบ:** ผู้โจมตีระบุชื่อผู้ใช้แอดมินและสุ่มรหัสผ่านได้จนกว่าจะสำเร็จ
- **แนวทางแก้ไข:**
  - เพิ่ม Rate Limit ทั้งตาม IP และตาม `username` (เช่น จำกัด 10 ครั้งต่อ 15 นาทีต่อ IP และ 20 ครั้งต่อ 15 นาทีต่อชื่อผู้ใช้)
  - เมื่อไม่พบ `user` ให้เรียก `verifyPassword()` เทียบกับ dummy scrypt hash เสมอ เพื่อให้เวลาตอบกลับใกล้เคียงกันทุกกรณี

#### 2. ฝั่ง Node.js เปลี่ยนรหัสผ่านตัวเองข้ามการตรวจรหัสผ่านเดิมได้
- **ตำแหน่ง:** `server/src/routes/users.ts` (บรรทัด 180–204)
- **รายละเอียดปัญหา:**
  - แม้ `POST /api/admin/users/me/password` จะบังคับตรวจ `currentPassword` แต่ `POST /api/admin/users/:id/password` ไม่ได้บังคับตรวจรหัสผ่านเดิมแม้ `:id` จะเป็น ID ของตัวเอง และบรรทัด 200 ยังออก session ใหม่ให้ด้วย (`if (id === actor.id) await reissueSession(req)`)
  - *(หมายเหตุ: ฝั่ง PHP ป้องกันปัญหานี้ไว้แล้วใน `php-server/httpdocs/api/lib/accounts.php` บรรทัด 38–41)*
- **ผลกระทบ:** หากแอดมินเปิดหน้าเครื่องทิ้งไว้หรือ session ถูกเข้าถึงชั่วคราว ผู้อื่นสามารถยึดบัญชีถาวรได้โดยไม่ต้องรู้รหัสผ่านเดิม
- **แนวทางแก้ไข:**
  - ใน `POST /:id/password` ให้ปฏิเสธคำขอเมื่อ `id === actor.id` (บังคับให้ใช้ `/me/password`) หรือบังคับตรวจ `currentPassword` เมื่อ `id === actor.id`

#### 3. ฝั่ง Node.js ขาดการป้องกัน CSRF (Origin / Sec-Fetch-Site / CSRF Token)
- **ตำแหน่ง:** `server/src/index.ts` (บรรทัด 63–93, 125–148)
- **รายละเอียดปัญหา:**
  - ฝั่ง Node.js พึ่งพาเพียง `cookie.sameSite = 'lax'` โดยไม่มีการตรวจ `Origin`, `Sec-Fetch-Site` หรือ CSRF Token สำหรับคำขอที่เปลี่ยนสถานะ (`POST`, `PUT`, `DELETE`)
  - Endpoint `POST /api/admin/uploads` รับ `multipart/form-data` ซึ่งเป็น simple request ที่ส่งผ่าน HTML `<form>` ข้ามไซต์ได้ นอกจากนี้ `SameSite=Lax` ไม่ป้องกันกรณีมี subdomain อื่นภายใต้โดเมนเดียวกันถูกยึด หรือช่วง Lax+POST grace window หลังล็อกอิน
- **ผลกระทบ:** ผู้โจมตีอาจหลอกให้แอดมินที่ล็อกอินอยู่ส่งคำขอเปลี่ยนแปลงข้อมูลหรืออัปโหลดไฟล์โดยไม่รู้ตัว
- **แนวทางแก้ไข:**
  - เพิ่ม middleware ตรวจ `Origin` / `Sec-Fetch-Site` และใช้ `X-CSRF-Token` บนทุกคำขอที่ไม่ใช่ `GET`/`HEAD` (ตามแบบที่ฝั่ง PHP ทำไว้ใน `php-server/httpdocs/api/lib/bootstrap.php` บรรทัด 47–64)

---

### ระดับความเสี่ยงปานกลาง (Medium)

#### 4. ขาด HTTP Security Headers สำคัญบน IIS (`web.config`), Caddy และ Node.js
- **ตำแหน่ง:**
  - `php-server/httpdocs/web.config` (บรรทัด 1–70)
  - `server/src/index.ts` (บรรทัด 45)
  - `Caddyfile` (บรรทัด 10–18)
- **รายละเอียดปัญหา:**
  - `php-server/httpdocs/web.config` ไม่มี `<httpProtocol><customHeaders>` ทำให้หน้า HTML และหน้าแอดมินบน IIS ขาด:
    - `Strict-Transport-Security` (HSTS)
    - `Content-Security-Policy` (CSP)
    - `X-Frame-Options: DENY` (เสี่ยงต่อการถูก Clickjacking)
    - `X-Content-Type-Options: nosniff` (มีเฉพาะใน JSON response ของ PHP API แต่ไม่มีในหน้า HTML/static)
    - `Referrer-Policy: strict-origin-when-cross-origin`
  - ฝั่ง Node.js ปิด CSP ไว้ทั้งหมด (`helmet({ contentSecurityPolicy: false })`)
- **แนวทางแก้ไข:**
  - เพิ่ม `<httpProtocol><customHeaders>` ใน `php-server/httpdocs/web.config` และเพิ่ม header ใน `Caddyfile`
  - เปิดใช้ CSP ใน `helmet()` โดยอนุญาตเฉพาะแหล่งที่จำเป็นจริง (เช่น `frame-src https://www.google.com https://maps.google.com`, `img-src 'self' data:`)

#### 5. ไฟล์ `api/setup.php` (ฝั่ง PHP) เปิดเผยข้อมูลระบบโดยไม่ต้องยืนยันตัวตน และไม่มี Rate Limit
- **ตำแหน่ง:** `php-server/httpdocs/api/setup.php` (บรรทัด 25–65)
- **รายละเอียดปัญหา:**
  - `GET /api/setup.php` สามารถเข้าถึงได้ตลอดเวลาแม้ติดตั้งเสร็จแล้ว และแสดงรายละเอียดโครงสร้างเซิร์ฟเวอร์ (เวอร์ชัน PHP, extension ที่ติดตั้ง, สิทธิ์เขียนโฟลเดอร์ `idie-private`/`uploads`, สถานะและ error code ของ MariaDB)
  - `POST /api/setup.php` ไม่มี `rate_limit()` ก่อนตรวจ `setupToken` (บรรทัด 44–45)
- **ผลกระทบ:** รั่วไหลข้อมูลโครงสร้างระบบ (Information Disclosure) และเสี่ยงถูกสุ่ม `setupToken` หากเปิดค้างไว้ก่อนติดตั้งเสร็จ
- **แนวทางแก้ไข:**
  - ตรวจสอบตั้งแต่ต้นไฟล์ว่ามีการติดตั้งแล้วหรือไม่ (`php_installation` หรือมีบัญชีใน `users`) หากติดตั้งแล้วให้ตอบ `404` ทันที
  - เพิ่ม `rate_limit('setup:'.request_ip(), 5, 900)` ก่อนตรวจ `setupToken` และลบไฟล์ `api/setup.php` ออกจากเซิร์ฟเวอร์ทันทีหลังติดตั้งเสร็จ

#### 6. ฝั่ง Node.js ไม่ได้ตรวจรูปแบบ URL ในฟิลด์ `srcSet`
- **ตำแหน่ง:** `server/src/schemas.ts` (บรรทัด 50–56)
- **รายละเอียดปัญหา:**
  - `imageAsset.src` ถูกตรวจด้วย `uploadPath` (`/uploads/...`) แต่ `imageAsset.srcSet` ตรวจเพียง `z.string().trim().max(600).optional()`
  - ทำให้สามารถบันทึก URL ภายนอกลงใน `srcSet` ได้ ซึ่งเบราว์เซอร์จะเลือกโหลด `srcSet` แทน `src` บนหน้าสาธารณะ
  - *(ฝั่ง PHP ตรวจทุกพาธใน `srcSet` ไว้แล้วใน `php-server/httpdocs/api/lib/validation.php` บรรทัด 24–28)*
- **แนวทางแก้ไข:**
  - เพิ่มการแยกและตรวจสอบทุก entry ใน `srcSet` ด้วย regex ให้รับเฉพาะพาธใต้ `/uploads/` ที่ถูกต้อง

#### 7. ความเสี่ยง Email Header / Reply-To Injection ในฟอร์มติดต่อ
- **ตำแหน่ง:** `server/src/mailer.ts` (บรรทัด 78–79) และ `php-server/httpdocs/api/lib/contact.php` (บรรทัด 21–22)
- **รายละเอียดปัญหา:**
  - ฝั่ง Node.js ต่อสตริงตรง ๆ เป็น `replyTo: \`${inquiry.name} <${inquiry.email}>\`` หาก `inquiry.name` มีอักขระพิเศษอย่าง `,`, `<`, `>`, `;` อาจทำให้เพิ่มอีเมลอื่นลงในฟิลด์ `Reply-To` ได้
  - ทั้ง Node.js และ PHP ยังไม่ได้กรองอักขระขึ้นบรรทัดใหม่ (`\r`, `\n`) ออกจากฟิลด์ `name` และ `subject` ในชั้น validation (อาศัยไลบรารีส่งเมลกรองให้อย่างเดียว)
- **แนวทางแก้ไข:**
  - ฝั่ง Node.js เปลี่ยนเป็น object: `replyTo: { name: inquiry.name, address: inquiry.email }`
  - กรองหรือปฏิเสธอักขระ `\r`, `\n` และ control characters ในฟิลด์ `name` และ `subject` ทั้งสองฝั่ง

#### 8. การเพิกถอนเซสชันฝั่ง Node.js อาศัย `LIKE` บน JSON และไม่ตรวจสถานะบัญชีซ้ำ
- **ตำแหน่ง:** `server/src/routes/users.ts` (บรรทัด 56–60) และ `server/src/auth.ts` (บรรทัด 91–97)
- **รายละเอียดปัญหา:**
  - `revokeSessions()` ใช้ `DELETE FROM sessions WHERE data LIKE CONCAT('%"user":{"id":', ?, ',%')` ซึ่งเปราะบางต่อลำดับคีย์ JSON และอาจเกิด race condition เมื่อคำขอที่ค้างอยู่เขียน session กลับลงฐานข้อมูลหลังการลบ
  - `requireAuth()` ไม่ได้ตรวจกับตาราง `users` ว่าบัญชียังอยู่หรือเปลี่ยนรหัสผ่านไปแล้วหรือไม่ (ต่างจากฝั่ง PHP ใน `bootstrap.php` บรรทัด 78–79)
- **แนวทางแก้ไข:**
  - เก็บ `passwordVersion` (SHA-256 ของ `password_hash`) ใน session และตรวจสอบกับตาราง `users` ใน `requireAuth()` หรือแยกคอลัมน์ `user_id` ในตาราง `sessions`

---

### ระดับความเสี่ยงต่ำ / การเสริมความแข็งแกร่ง (Low / Hardening)

#### 9. ลิงก์ใน Markdown ยอมรับ Protocol-Relative URL (`//evil.example`)
- **ตำแหน่ง:** `src/utils/markdown.tsx` (บรรทัด 20–25, 49)
- **รายละเอียดปัญหา:**
  - `safeHref()` อนุญาตค่าที่ขึ้นต้นด้วย `/` ทำให้ลิงก์รูปแบบ `//evil.example` ผ่านการตรวจ และไม่เข้าเงื่อนไข `external` (`/^https?:\/\//i`) จึงถูกเรนเดอร์เป็นลิงก์ภายในโดยไม่มี `target="_blank" rel="noopener noreferrer"`
- **แนวทางแก้ไข:**
  - เปลี่ยนบรรทัด 22 เป็น: `if ((value.startsWith('/') && !value.startsWith('//')) || value.startsWith('#')) return value`

#### 10. การตั้งค่า Docker และไฟล์ความลับใน Build Context
- **ตำแหน่ง:** `.dockerignore`, `Dockerfile`, `server/Dockerfile`, `docker-compose.yml`
- **รายละเอียดปัญหา:**
  1. `.dockerignore` ไม่ได้ตัด `tmp/` และ `php-server/` ออก โดยใน `tmp/` มีไฟล์สำคัญ (`LOCAL-SETUP-KEY.txt`, `config.php`, `mailpit-key.pem`) ซึ่งจะถูกส่งเข้า Docker build context และคัดลอกเข้า build stage ตอน `COPY . .`
  2. ทั้ง `Dockerfile` และ `server/Dockerfile` รันโปรเซส Node.js ด้วยสิทธิ์ `root` (ไม่มี `USER node`)
  3. `docker-compose.yml` ผูกพอร์ต MySQL (`3307:3306`) และ API (`3001:3001`) บนทุก interface (`0.0.0.0`) แทนที่จะจำกัดเฉพาะ `127.0.0.1`
- **แนวทางแก้ไข:**
  - เพิ่ม `tmp`, `php-server`, `assets-src` ใน `.dockerignore`
  - เพิ่ม `USER node` (พร้อมตั้งสิทธิ์โฟลเดอร์ `uploads`) ใน `Dockerfile` และ `server/Dockerfile`
  - เปลี่ยนพอร์ตใน `docker-compose.yml` เป็น `127.0.0.1:${DB_PORT:-3307}:3306` และ `127.0.0.1:${PORT:-3001}:3001`

#### 11. ความสม่ำเสมอของ Bcrypt Cost Factor (ฝั่ง PHP)
- **ตำแหน่ง:** `php-server/httpdocs/api/lib/accounts.php` (บรรทัด 31, 42) เทียบกับ `php-server/httpdocs/api/setup.php` (บรรทัด 58)
- **รายละเอียดปัญหา:** `setup.php` ใช้ `['cost' => 12]` แต่ `accounts.php` ใช้ค่าเริ่มต้น (`cost = 10`) ตอนสร้างผู้ใช้ใหม่หรือเปลี่ยนรหัสผ่าน
- **แนวทางแก้ไข:** กำหนด `['cost' => 12]` ให้เหมือนกันทุกจุดที่มีการเรียก `password_hash()`

---

## ลำดับความสำคัญในการดำเนินการแนะนำ

1. **หากใช้งานฝั่ง PHP / RapidCloud เป็น Production หลัก:**
   - เร่งแก้ไขข้อ **4** (Security Headers ใน `web.config`), ข้อ **5** (ปิด `setup.php` หลังติดตั้ง + เพิ่ม Rate Limit), ข้อ **7** (กรอง control chars ในฟอร์มติดต่อ), ข้อ **9** (Markdown `//` URL), และข้อ **11** (Bcrypt cost 12)
2. **หากใช้งานฝั่ง Node.js / Docker:**
   - เร่งแก้ไขข้อ **1** (Login Rate Limit + Timing Fix), ข้อ **2** (Own-Password Bypass), ข้อ **3** (CSRF Protection), ข้อ **4** (CSP/Headers), ข้อ **6** (`srcSet` Validation), ข้อ **7** (`replyTo` Object), ข้อ **8** (Session Validation), และข้อ **10** (Docker Hardening)
