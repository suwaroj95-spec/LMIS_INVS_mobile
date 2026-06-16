# LMIS Real Database Connection Knowledge

วันที่สรุป: 2026-06-16

เอกสารนี้สรุปองค์ความรู้ที่ถอดจาก source เดิม `LMIS61-master` และ `LMIS61-DB-master` เพื่อใช้กับโปรเจกต์ LMIS INVS Mobile โดยไม่เก็บ credential จริงไว้ใน repository

## แหล่งที่ตรวจสอบ

- `LMIS61-master/LMIS61-master/BaseDataTier/ConnectDB/DataConnection.cs`
- `LMIS61-master/LMIS61-master/BaseDataTier/Process/LoginProcess.cs`
- `LMIS61-master/LMIS61-master/LMISWeb/Login.aspx.cs`
- `LMIS61-master/LMIS61-master/BaseDataTier/Process/INVSReportProcess.cs`
- `LMIS61-DB-master/LMIS61-DB-master/package/FND/lmisapps.fnd_user_pkg.pks`
- `LMIS61-DB-master/LMIS61-DB-master/package/FND/lmisapps.fnd_user_pkg.pkb`
- `LMIS61-DB-master/LMIS61-DB-master/package/INVS/lmisapps.invs_reports_pkg.pkb`

## รูปแบบเชื่อมต่อ Oracle ของ LMIS เดิม

ระบบ LMIS61 เดิมใช้ `System.Data.OracleClient` และอ่านค่าจาก Web.config ดังนี้

| Legacy key | ความหมาย | Env ในโปรเจกต์นี้ |
| --- | --- | --- |
| `OracleUserID` | Oracle user | `LMIS_ORACLE_USER` |
| `OraclePassword` | Oracle password | `LMIS_ORACLE_PASSWORD` |
| `OracleDataSource` | Oracle host | `LMIS_ORACLE_HOST` |
| `OraclePort` | Oracle listener port | `LMIS_ORACLE_PORT` |
| `OracleServiceName` | Oracle service name | `LMIS_ORACLE_SERVICE_NAME` |

Connection descriptor ของเดิมมีรูปแบบ:

```text
(DESCRIPTION=(ADDRESS_LIST=(ADDRESS=(PROTOCOL=TCP)(HOST=<host>)(PORT=<port>)))(CONNECT_DATA=(SERVICE_NAME=<service>)))
```

ในโปรเจกต์นี้จึงเพิ่ม backend adapter ที่ `server/lmis-oracle.mjs` และ API server ที่ `server/lmis-api.mjs` โดยให้ browser เรียก API ผ่าน `NEXT_PUBLIC_LMIS_API_BASE_URL` แทนการต่อ Oracle โดยตรง

## Login ด้วยอีเมล ทอ.

LMIS Web เดิมรับค่าอีเมลจากหน้า login แล้วเติม `@rtaf.mi.th` ก่อนตรวจสอบผู้ใช้ใน `Login.aspx.cs`

ใน package `fnd_user_pkg` พบ procedure overload:

```sql
authenticate_user(
  p_user_name IN VARCHAR2,
  p_user OUT ret_cur,
  p_user_resp OUT ret_cur
)
```

โปรเจกต์นี้จึงปรับ login ให้ผู้ใช้กรอกเฉพาะชื่ออีเมล เช่น `somchai` แล้วระบบ normalize เป็น `somchai@rtaf.mi.th` ก่อนเรียก `/auth/login`

ไฟล์ที่เกี่ยวข้อง:

- `src/lib/lmisAuth.ts`
- `src/lib/lmisRepository.ts`
- `server/lmis-oracle.mjs`
- `server/lmis-api.mjs`

## Catalog และ Supply Item

จาก `INVSReportProcess.GetItemReport()` พบแนวทางเดิมที่เรียก package `invs_reports_pkg.invs_get_item` เพื่อดึงรายงานพัสดุ

ตาราง/ข้อมูลหลักที่ควรใช้เมื่ออ่าน catalog:

- `MTL_SYSTEM_ITEMS`
- `MTL_ITEM_ATTRIBUTE_VALUES`
- `MTL_INVENTORY_ORGANIZATIONS`
- `MTL_ITEM_TYPES`
- `MTL_ITEM_CATEGORIES`
- `MTL_ITEM_SRD`
- `MTL_SRD`
- `MTL_MFG_PART_NUMBERS`

โปรเจกต์นี้เพิ่ม read-only SQL สำหรับค้นหาพัสดุ, ค้นหา NSN, ค้นหา Part Number, และค้นหาพัสดุใน SRD เดียวกันใน `server/lmis-oracle.mjs` โดยใช้ bind parameters ทุกจุด

## ใบเบิก INVS

ระบบใหม่อ่านสถานะใบเบิกจากแนวคิด transaction เดิม โดยอิง `authorization_status`, `transaction_set_id`, `transaction_id`, `transaction_type_lookup_code`, คลังต้นทาง/ปลายทาง และปริมาณต่าง ๆ

สถานะที่ map ใน UI:

- `INCOMPLETE` -> ยังไม่ส่งอนุมัติ
- `INPROCESS` -> รออนุมัติ
- `APPROVED` -> รอดำเนินการจ่าย
- `CLOSED` -> ปิดใบเบิก
- `CANCELLED` -> ยกเลิกใบเบิก
- `REJECTED` -> ไม่อนุมัติ

## วิธีรันโหมด LMIS จริง

1. ติดตั้ง dependency

```bash
npm install
```

2. สร้าง `.env.local` จาก `.env.example` แล้วใส่ค่า Oracle connection ที่ได้รับอนุมัติ

3. เปิด API server

```bash
npm run api:lmis
```

4. เปิด frontend อีก terminal

```bash
npm run dev
```

5. เข้า `http://localhost:3000` แล้ว login ด้วยชื่ออีเมล ทอ. เฉพาะส่วนก่อน `@rtaf.mi.th`

## หลักความปลอดภัย

- ห้ามเก็บ credential จริงใน source control
- ห้ามให้ frontend ต่อ Oracle โดยตรง
- ใช้ Oracle account แบบ read-only และ least privilege
- ใช้ bind parameters เท่านั้น
- ควรเพิ่ม audit log และ authorization policy ใน API server ก่อนเปิดใช้ production
- Endpoint ที่เขียนข้อมูล เช่น อนุมัติ/ปฏิเสธ/ส่งกลับแก้ไข ต้องแยกจาก endpoint อ่านข้อมูล
