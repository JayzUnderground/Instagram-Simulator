# Instagram จำลอง + Character AI (Render)

## รันในเครื่อง
`npm i` → ตั้งค่าตาม `.env.example` (ต้องมี Postgres) → `node --env-file=.env server.js`

## Deploy บน Render
1. push โฟลเดอร์นี้ขึ้น GitHub (ไฟล์ `render.yaml` ต้องอยู่ชั้นนอกสุดของ repo)
2. Render → New → Blueprint (หรือสร้าง Postgres + Web Service เอง ตั้ง Build `npm install` / Start `node server.js`)
3. ตั้ง Environment: `DATABASE_URL`, `SESSION_SECRET`, `NODE_ENV=production`, `ANTHROPIC_API_KEY` (ไม่ต้องมี Google แล้ว)

## ล็อกอิน
สมัคร/ล็อกอินด้วยชื่อผู้ใช้ + รหัสผ่าน (รหัสผ่านเก็บแบบ scrypt) จำกัด 20 ครั้ง/10 นาทีต่อ IP ยังไม่มีระบบรีเซ็ตรหัสผ่าน
ปุ่ม Character AI อยู่ที่ ตั้งค่า → ฟีเจอร์ AI → Character AI
