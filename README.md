# LMIS INVS Mobile

Mobile-first web application สำหรับค้นหาพัสดุ ตรวจสอบหมายเลขพัสดุ และติดตามสถานะใบเบิก INVS สำหรับผู้ใช้งาน ทอ. โปรเจกต์นี้รองรับ 2 โหมดข้อมูล:

- **LMIS API mode**: frontend เรียก backend read-only API ที่ต่อ Oracle LMIS จริง
- **Fallback/demo mode**: ใช้ข้อมูลตัวอย่างภายในโปรเจกต์เมื่อยังไม่ได้ตั้งค่า API หรือ API ไม่พร้อมตอบกลับ

UI รองรับทั้ง smartphone และ PC โดยมือถือใช้ bottom navigation ส่วนจอ desktop ใช้พื้นที่กว้างขึ้นพร้อม navigation แนวนอนและ grid layout สำหรับรายการผลลัพธ์/รายละเอียด

## วิธีติดตั้ง

```bash
npm install
```

## วิธีรันแบบข้อมูลตัวอย่าง

```bash
npm run dev
```

เปิดใช้งานที่ `http://localhost:3000`

## วิธีรันแบบเชื่อม LMIS จริง

1. สร้าง `.env.local` จาก `.env.example`
2. ใส่ค่า Oracle connection ที่ได้รับอนุมัติ
3. เปิด backend API

```bash
npm run api:lmis
```

4. เปิด frontend อีก terminal

```bash
npm run dev
```

ค่า env สำคัญ:

```text
NEXT_PUBLIC_LMIS_API_BASE_URL=http://localhost:4010
LMIS_ORACLE_HOST=
LMIS_ORACLE_PORT=1521
LMIS_ORACLE_SERVICE_NAME=
LMIS_ORACLE_USER=
LMIS_ORACLE_PASSWORD=
```

## Login

ผู้ใช้กรอกเฉพาะชื่ออีเมล ทอ. เช่น `somchai` ไม่ต้องใส่ `@rtaf.mi.th` ระบบจะเติม domain และเรียก `fnd_user_pkg.authenticate_user(p_user_name, p_user, p_user_resp)` ผ่าน backend API

หากไม่ได้ตั้งค่า `NEXT_PUBLIC_LMIS_API_BASE_URL` ระบบจะเข้าสู่โหมดข้อมูลตัวอย่างแบบอ่านอย่างเดียว

## Build และตรวจสอบ

```bash
npm run lint
npm run build
```

> หมายเหตุ: `next.config.mjs` ตั้งค่า `output: "export"` เพื่อรองรับ GitHub Pages สำหรับ frontend แบบ static ส่วนการเชื่อม Oracle ทำผ่าน `server/lmis-api.mjs` เป็น process แยก

## โครงสร้างโปรเจกต์

```text
server/lmis-api.mjs       HTTP API สำหรับ frontend
server/lmis-oracle.mjs    Oracle read-only adapter สำหรับ LMIS จริง
src/app                   Next.js App Router pages
src/components/mobile     App shell, mobile header, bottom navigation, data source banner
src/components/catalog    Search, filters, material cards, control flags, NSN candidates
src/components/requisition Timeline and requisition status cards
src/components/todo       Work dashboard, queue detail, approval center
src/lib/lmisAuth.ts       Normalize/validate ชื่ออีเมล ทอ.
src/lib/lmisRepository.ts API repository พร้อม fallback ข้อมูลตัวอย่าง
src/lib/mockRepository.ts Fallback repository สำหรับข้อมูลตัวอย่าง
src/lib/types.ts          Data model สำหรับ Material, Requisition, SearchResult, AuthenticatedUser
docs/                     องค์ความรู้และ work log
```

## องค์ความรู้ LMIS ที่นำมาใช้

- การเชื่อม Oracle ถอดจาก `BaseDataTier/ConnectDB/DataConnection.cs`
- Login อีเมล ทอ. ถอดจาก `Login.aspx.cs`, `LoginProcess.cs`, และ package `fnd_user_pkg`
- Catalog อ้างอิงแนวทาง `INVSReportProcess.GetItemReport()` และ `invs_reports_pkg.invs_get_item`
- ตารางหลักที่เกี่ยวข้อง ได้แก่ `MTL_SYSTEM_ITEMS`, `MTL_ITEM_ATTRIBUTE_VALUES`, `MTL_INVENTORY_ORGANIZATIONS`, `MTL_ITEM_TYPES`, `MTL_ITEM_CATEGORIES`, `MTL_ITEM_SRD`, `MTL_SRD`, `MTL_MFG_PART_NUMBERS`
- ใบเบิก INVS map จาก `authorization_status`, `transaction_set_id`, `transaction_id`, คลังต้นทาง/ปลายทาง และปริมาณอนุมัติ/จ่าย/ค้างจ่าย

รายละเอียดอยู่ที่ `docs/lmis_real_db_connection_knowledge.md`

## Security Notes

- ห้าม commit credential จริง
- ห้ามให้ mobile/web frontend ต่อ Oracle โดยตรง
- ใช้ Oracle account แบบ read-only และ least privilege
- ใช้ bind parameters เท่านั้น
- ควรเพิ่ม audit log, authorization policy และ rate limit ก่อนเปิด production
- Endpoint ที่เขียนข้อมูล เช่น อนุมัติ/ปฏิเสธ/ส่งกลับแก้ไข ต้องแยกจาก endpoint อ่านข้อมูล
