# Instagram จำลอง + Character AI (Render)

## รันในเครื่อง
`npm i` → ตั้งค่าตาม `.env.example` (ใช้ Postgres ในเครื่อง) → `node --env-file=.env server.js`

## Google Login
1. Google Cloud Console → APIs & Services → Credentials → Create OAuth client ID → **Web application**
2. Authorized JavaScript origins: `https://<ชื่อเซอร์วิส>.onrender.com` (และ `http://localhost:3000` ตอนทดสอบ)
3. เอา Client ID ไปใส่ `GOOGLE_CLIENT_ID`

## Deploy บน Render
1. push โฟลเดอร์นี้ขึ้น GitHub
2. Render → New → **Blueprint** → เลือก repo (อ่าน `render.yaml` สร้างเว็บ + Postgres ให้)
3. กรอก `GOOGLE_CLIENT_ID` และ `ANTHROPIC_API_KEY` (หรือคีย์ของผู้ให้บริการที่ใช้ร่วมกับ `LLM_BASE_URL`)
4. ตารางสร้างอัตโนมัติตอนเริ่มเซิร์ฟเวอร์

หมายเหตุ: แผนฟรีของ Render เว็บหลับเมื่อไม่มีคนใช้ และ Postgres ฟรีหมดอายุภายใน 30 วัน ถ้าใช้จริงควรอัปเกรด

## API สรุป
`POST /api/auth/google` · `GET /api/me` · `GET/POST /api/characters` · `GET /api/characters/:handle` · `PUT/DELETE /api/characters/:id` · `POST /api/characters/:id/posts` · `DELETE /api/posts/:id` · `GET/POST /api/characters/:id/chat` (สตรีม)

เพิ่มเติม: `POST /api/characters/:id/follow` (กดติดตาม/เลิกติดตาม) · ยอดผู้ติดตามที่แสดง = ตัวเลขตั้งต้นของผู้สร้าง + คนที่กดติดตามจริง · จำกัด 120 คำขอ/นาทีต่อ IP (ในหน่วยความจำ ใช้ได้กับเซิร์ฟเวอร์เครื่องเดียว) · `/healthz` สำหรับ health check

ความจำ AI: ทุกๆ 3 ข้อความ เซิร์ฟเวอร์จะให้โมเดลสรุปข้อเท็จจริงเกี่ยวกับผู้ใช้เก็บในตาราง `memories` (แยกตามผู้ใช้+ตัวละคร สูงสุด 40 ข้อ) แล้วใส่ใน system prompt รอบถัดไป · `GET/DELETE /api/characters/:id/memories` · `DELETE /api/memories/:id`
