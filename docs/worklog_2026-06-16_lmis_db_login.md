# Work Log: LMIS DB Connection and Email Login

วันที่ทำงาน: 2026-06-16

## สรุปงาน

- ศึกษา source เดิมจาก `LMIS61-master` และ `LMIS61-DB-master`
- ถอดรูปแบบการเชื่อม Oracle จาก `DataConnection.cs`
- ถอด flow login ด้วยอีเมล ทอ. จาก `Login.aspx.cs`, `LoginProcess.cs`, และ `fnd_user_pkg.authenticate_user`
- เพิ่ม backend read-only API สำหรับ LMIS จริงที่ `server/lmis-api.mjs`
- เพิ่ม Oracle adapter ที่ `server/lmis-oracle.mjs`
- เพิ่ม client repository ที่เรียก `NEXT_PUBLIC_LMIS_API_BASE_URL` และ fallback ไปยังข้อมูลตัวอย่างเมื่อ API ไม่พร้อม
- ปรับ login ให้กรอกเฉพาะชื่ออีเมล เช่น `somchai` โดยไม่ต้องใส่ `@rtaf.mi.th`
- ปรับภาษาไทยในหน้า login, navigation, dashboard, queue detail, approval center, search/detail/history/profile
- เพิ่ม banner แสดงแหล่งข้อมูลว่าอยู่ในโหมด LMIS API หรือข้อมูลตัวอย่างสำรอง
- เพิ่ม `.env.example`, `npm run api:lmis`, และ dependency `oracledb`
- อัปเดต README และเพิ่มเอกสารองค์ความรู้ `docs/lmis_real_db_connection_knowledge.md`

## ไฟล์หลักที่เปลี่ยน

- `src/app/page.tsx`
- `src/lib/lmisAuth.ts`
- `src/lib/lmisRepository.ts`
- `src/lib/types.ts`
- `src/components/mobile/DataSourceBanner.tsx`
- `src/components/mobile/BottomNav.tsx`
- `src/components/todo/TodoDashboard.tsx`
- `src/components/todo/TodoQueueDetail.tsx`
- `src/components/todo/ApprovalCenter.tsx`
- `server/lmis-api.mjs`
- `server/lmis-oracle.mjs`
- `.env.example`
- `README.md`
- `docs/lmis_real_db_connection_knowledge.md`

## ผลตรวจสอบ

- `node --check server/lmis-api.mjs` ผ่าน
- `node --check server/lmis-oracle.mjs` ผ่าน
- `npm run lint` ผ่าน
- `npm run build` ผ่าน และ export static สำเร็จ
- local HTTP smoke test ผ่าน โดย dev server ตอบหน้า `LMIS INVS Mobile`
- `git diff --check` ผ่าน ไม่มี whitespace error ที่ต้องแก้

## หมายเหตุ

- Browser plugin verification ถูก Windows sandbox บล็อกที่ขั้นตอนเชื่อม in-app browser ด้วย error ระดับ runtime `CreateProcessAsUserW failed: 5` จึงใช้ local HTTP smoke test แทน
- ยังไม่ได้ใส่ credential จริงใน repository ตามหลักความปลอดภัย
- การอนุมัติ/ปฏิเสธ/ส่งกลับแก้ไขยังเป็นหน้ารวมแบบ read-only หากจะเปิดใช้คำสั่งจริงต้องเพิ่ม audited command API แยกจาก endpoint อ่านข้อมูล
