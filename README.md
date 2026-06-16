# LMIS Supply Catalog Mobile Mask

Demo Web Application แบบ Mobile-first สำหรับ Smartphone ภายใต้แนวคิด **LMIS Supply Catalog Mobile Mask for RTAF SUPER APPS** ใช้สำหรับสาธิตการค้นหาพัสดุ ตรวจสอบหมายเลขพัสดุ และตรวจสถานะใบเบิกจากข้อมูล mock แบบ read-only

UI รองรับทั้ง smartphone และ PC โดยมือถือใช้ bottom navigation ส่วนจอ desktop ใช้พื้นที่กว้างขึ้นพร้อม navigation แนวนอนและ grid layout สำหรับรายการผลลัพธ์/รายละเอียด

## วิธีติดตั้ง

```bash
npm install
```

## วิธีรัน

```bash
npm run dev
```

เปิดใช้งานที่ `http://localhost:3000`

## วิธี build

```bash
npm run build
npm run start
```

## Mock Login

- Email ต้องลงท้ายด้วย `@rtaf.mi.th`
- Password ใส่อะไรก็ได้ แต่ต้องไม่ว่าง
- ระบบเป็น Demo Mode และไม่เชื่อมต่อฐานข้อมูลจริง

## โครงสร้าง Project

```text
src/app                 Next.js App Router pages
src/components/mobile   App shell, mobile header, bottom navigation, empty/loading/demo banner
src/components/catalog  Search, filters, material cards, control flags, NSN candidates
src/components/requisition Timeline and requisition status cards
src/lib/types.ts        Data model สำหรับ Material, Requisition, SearchResult
src/lib/mockData.ts     Mock material อย่างน้อย 20 รายการ และ requisition 12 ใบ
src/lib/search.ts       normalizeThaiText, calculateSimilarity, searchMaterials
src/lib/repository.ts   CatalogRepository interface
src/lib/mockRepository.ts MockCatalogRepository
src/lib/lmisRepository.ts Future adapter สำหรับ LMIS/Oracle/API
src/lib/localStorage.ts History storage helper
src/styles/globals.css  Tailwind global styles
docs/invs_requisition_status_knowledge.md องค์ความรู้สถานะใบเบิกจาก INVS เดิม
docs/invs_todo_dashboard_knowledge.md องค์ความรู้ To Do Dashboard จาก TODOLIST INVS
```

## วิธีเพิ่ม Mock Data

เพิ่มรายการใน `src/lib/mockData.ts`

- เพิ่ม `Material` ใน array `materials`
- ใส่ field สำคัญ เช่น `nsn`, `niin`, `fsc`, `fsg`, `partNumbers`, `errcd`, `assetType`, `unit`, `srdCode`, `controlFlags`, `relatedNsns`, `synonyms`
- หากต้องการให้ค้นหาคำไทยเจอง่ายขึ้น ให้เพิ่มคำใน `synonyms`
- หากต้องการให้มีใบเบิก ให้เพิ่ม `Requisition` ใน array `requisitions` โดยใช้ `nsn` เดียวกับ material
- หากต้องการให้พัสดุแสดงอยู่ในแบบบริภัณฑ์เดียวกัน ให้ใช้ `srdCode` เดียวกัน เช่น `SRD-CIV-01`

## Mapping กับ LMIS Field

| Demo field | LMIS concept |
| --- | --- |
| `itemNameTh` | ชื่อพัสดุ |
| `nsn` | หมายเลขพัสดุ NSN |
| `niin` | NIIN |
| `fsc` | รหัสประเภทพัสดุ FSC |
| `fsg` | รหัสหมวดพัสดุ FSG |
| `partNumbers` | Part Number |
| `inc` | INC |
| `errcd` | สถานะพัสดุ ERRCD |
| `assetType` | Asset Type |
| `unit` | หน่วยนับ UI |
| `gpsc`, `unspsc` | GPSC / UNSPSC |
| `srdCode`, `srdName` | รหัสและชื่อแบบบริภัณฑ์หลัก |
| `warehouseOwner` | สายวิทยาการ / เจ้าของคลัง |
| `controlFlags` | LOT, S/N, งดเบิก, งดจ่าย, ยุทธภัณฑ์ และ flag ควบคุมอื่น |
| `inventoryItemId` | `MTL_SYSTEM_ITEMS.inventory_item_id` |
| `organizationId`, `organizationCode`, `organizationName`, `structureId` | ข้อมูลคลัง/หน่วย/สายวิทยาการจาก `MTL_INVENTORY_ORGANIZATIONS` |
| `inventoryCode` | หมายเลขพัสดุหลักจาก `MTL_SYSTEM_ITEMS.inventory_code` |
| `itemTypeCode`, `itemTypeName` | ประเภทพัสดุจาก `MTL_ITEM_TYPES` |
| `categoryCode`, `categoryName` | หมวดพัสดุจาก `MTL_ITEM_CATEGORIES` |
| `primaryUomCode` | หน่วยนับหลักจาก `MTL_UNIT_OF_MEASURES` |
| `lotControlCode`, `serialNumberControlCode`, `eidControlCode` | control code จาก master/attribute ของรายการพัสดุ |
| `standardCost`, `currency` | ราคามาตรฐานและสกุลเงินจาก `CST_ITEM_COSTS_V` |

## Knowledge จาก INVS เดิมที่นำมาใช้

ระบบ demo ถูกปรับให้รองรับแนวคิดจาก source เดิมของ LMIS/INVS ดังนี้:

- จุดดึง catalog จริงควรอ้างอิง logic `INVSReportProcess.GetItemReport()` ที่เรียก `invs_reports_pkg.invs_get_item`
- master catalog ควรอิงข้อมูลหลักจาก `MTL_SYSTEM_ITEMS`, `MTL_ITEM_ATTRIBUTE_VALUES`, `MTL_ITEM_TYPES`, `MTL_ITEM_CATEGORIES`, `MTL_INVENTORY_ORGANIZATIONS`, `MTL_ITEM_SRD`, `MTL_SRD`, `MTL_MFG_PART_NUMBERS`, `MTL_UNIT_OF_MEASURES`, `CST_ITEM_COSTS_V`
- เพิ่ม filter ที่สอดคล้องกับ parameter จริง เช่น `structure_id`, `organization_code`, `item_type`, `category`, `srd`, `country_code`
- แยกข้อมูล on-hand/transaction ออกจาก master catalog เพราะยอดคงคลังและ movement เปลี่ยนเร็วกว่า master data
- mock repository มีการ enrich ข้อมูลเดิมให้มี field แนว LMIS เช่น `inventoryItemId`, `organizationCode`, `itemTypeCode`, `categoryCode`, `primaryUomCode`, control codes และวันที่สร้าง/แก้ไขล่าสุด
- ฟังก์ชันตรวจใบเบิก map กับ flow เดิมของ INVS เช่น `authorization_status`, `transaction_set_id`, `transaction_id`, `transaction_type_lookup_code`, ปริมาณอนุมัติ/จ่าย/ค้างจ่าย และ timeline อนุมัติ
- เพิ่ม Role-Based To Do Dashboard จากองค์ความรู้ TODOLIST INVS สำหรับ 5 บทบาทหลัก พร้อม Queue, Approval Center, SLA/Aging, Notification Rules และ News Board แบบ mock read-only

รายละเอียดสถานะใบเบิกอยู่ที่ `docs/invs_requisition_status_knowledge.md`
รายละเอียด To Do Dashboard อยู่ที่ `docs/invs_todo_dashboard_knowledge.md`

## วิธีเปลี่ยน Mock Data เป็น LMIS API

1. สร้าง backend service หรือ API Gateway สำหรับอ่านข้อมูล LMIS
2. ให้ backend query จาก read-only Oracle view หรือ stored procedure ที่ยึด logic `invs_reports_pkg.invs_get_item` สำหรับ catalog และ flow ใบเบิกจาก `mtl_material_transactions_pkg.invs_lookup_issue_slip`, `mtl_material_tran_headers_pkg.invs_lookup_issue_set`, `mmth_invs_1st_ip_issue_slip`, `mmth_invs_2nd_ip_issue_slip`, `mmth_invs_3rd_apved_issue_slip`, `mmth_invs_close_slip`, `mmth_invs_cancel_slip`
3. Implement `LmisRepository` ใน `src/lib/lmisRepository.ts`
4. เปลี่ยน provider จาก `MockCatalogRepository` เป็น `LmisRepository`
5. คง interface `CatalogRepository` เดิมไว้เพื่อไม่ให้ UI ต้องแก้ตาม data source

## ฟังก์ชัน To Do Dashboard มาจากไหน

ฟังก์ชัน **Dashboard / Queue / Approval Center** มาจากองค์ความรู้ใน `LMIS_INVS_TODOLIST_Knowledge.md` ซึ่งสรุปรายการงานค้างตาม 5 บทบาทหลัก ได้แก่ คลังใหญ่, คลังกลาง, คลังหน่วย, หน่วยผู้ใช้ และกองโรงงาน

ใน demo นี้ข้อมูลอยู่ใน `src/lib/todoData.ts` และเรียกผ่าน `MockCatalogRepository` โดยยังเป็น read-only mock data เมื่อเชื่อมระบบจริงควรต่อผ่าน endpoint เช่น `GET /api/invs/todo-summary`, `GET /api/invs/todo-queues`, `GET /api/invs/approval-center` และให้ backend ตรวจสิทธิ์ role/unit จาก session เสมอ

## ฟังก์ชันตรวจใบเบิกมาจากไหน

ในเดโมนี้ปุ่ม **ตรวจสอบใบเบิก** ไม่ได้ดึงข้อมูลจาก LMIS จริง แต่ใช้ข้อมูลจำลองใน `src/lib/mockData.ts` array `requisitions` แล้วค้นด้วย `nsn` ผ่าน method `getRequisitionStatusByNsn(nsn)` ใน `MockCatalogRepository`

หลังเรียนรู้ source เดิมของ INVS ระบบ demo จะ enrich ข้อมูลใบเบิกให้ใกล้โครงสร้างจริงขึ้น โดย map สถานะจาก `authorization_status` เช่น `INCOMPLETE`, `INPROCESS`, `APPROVED`, `CLOSED`, `CANCELLED`, `REJECTED` และแสดงข้อมูล `transaction_set_id`, `transaction_id`, `transaction_type_lookup_code`, คลังต้นทาง/ปลายทาง, priority, ปริมาณอนุมัติ, ปริมาณจ่าย, ค้างจ่าย และไม่อนุมัติ

เมื่อต่อระบบจริง ควรเปลี่ยนเป็น API/read-only view ผ่าน backend service เท่านั้น โดยอิง package/procedure ตามเอกสาร `docs/invs_requisition_status_knowledge.md`

## ฟังก์ชันค้นหาด้วยแบบบริภัณฑ์หลัก

จากหน้ารายละเอียดพัสดุ ผู้ใช้กด **ดูพัสดุทั้งหมดในแบบบริภัณฑ์นี้** เพื่อดูรายการพัสดุที่มี `srdCode` เดียวกัน ฟังก์ชันนี้จำลอง logic จาก LMIS field **รหัสแบบบริภัณฑ์หลัก (SRD)** ใน Supply Catalog

ในระบบจริงสามารถ map เป็น query เช่น:

```sql
SELECT item_id, item_name_th, nsn, niin, fsc, fsg, errcd, asset_type, unit_code, srd_code, srd_name
FROM V_LMIS_MATERIAL_CATALOG
WHERE srd_code = :srdCode
ORDER BY item_name_th
```

## Security Notes สำหรับการต่อระบบจริง

- ห้ามให้ mobile web ต่อ Oracle database โดยตรง
- ใช้ read-only view และ least privilege DB account
- ใช้ parameterized query เท่านั้น ห้ามต่อ string SQL จาก input ผู้ใช้
- ห้าม hardcode credential จริงใน frontend หรือ repository
- ควรมี authentication, authorization, audit log และ rate limit ใน backend
- ข้อมูล production ควรผ่าน API Gateway หรือ backend service ที่ควบคุมสิทธิ์

## ข้อจำกัดของ Demo

- ใช้ mock data ภายในระบบเท่านั้น
- ไม่เขียนกลับฐานข้อมูลจริง
- สถานะใบเบิกเป็นข้อมูลจำลองที่ enrich ตาม flow INVS เดิม แต่ยังไม่ใช่ข้อมูลจริงจาก Oracle
- PWA manifest เป็นแบบพื้นฐาน ยังไม่มี service worker/offline cache เต็มรูปแบบ
- UI ออกแบบสำหรับ smartphone portrait เป็นหลัก

## Phase ถัดไปที่แนะนำ

- เพิ่ม API adapter จริงหลังมี endpoint จาก LMIS/backend
- เพิ่ม authentication ผ่าน RTAF SSO หรือ identity provider ที่ได้รับอนุมัติ
- เพิ่ม offline cache เฉพาะข้อมูลที่อนุญาต
- เพิ่ม role-based visibility สำหรับ field ที่ sensitive
- ทำ usability test บนจอมือถือจริง 390-430px กับผู้ใช้กลุ่มคลัง/ซ่อมบำรุง
