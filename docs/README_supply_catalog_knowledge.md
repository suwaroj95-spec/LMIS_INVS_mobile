# INVS Supply Catalog Knowledge Notes

เอกสารนี้สรุปสิ่งที่เรียนรู้จาก `LMIS61-master` และ `LMIS61-DB-master` สำหรับนำข้อมูลจริงของ INVS ไปทำฐานทดลองของระบบ Supply Catalog for mobile หรือ project อื่น

## แหล่งอ้างอิงใน source

- หน้าจอรายงาน: `LMIS61-master/LMIS61-master/WAMSWeb/INVS/ItemReport.aspx`
- Code-behind report: `LMIS61-master/LMIS61-master/WAMSWeb/INVS/ItemReport.aspx.cs`
- C# process: `LMIS61-master/LMIS61-master/BaseDataTier/Process/INVSReportProcess.cs`
- Oracle package รายงาน: `LMIS61-DB-master/LMIS61-DB-master/sql/invs_reports_pkg.pkb`
- Oracle package lookup/search: `LMIS61-DB-master/LMIS61-DB-master/sql/mtl_system_items_pkg.pkb`

## จุดเข้าใช้งานจริงของระบบ

หน้าจอ `รายงานข้อมูลรายการพัสดุ` ส่ง parameter ไปที่ `INVSReportProcess.GetItemReport()` แล้วเรียก stored procedure:

```text
invs_reports_pkg.invs_get_item
```

ดังนั้นการดึงข้อมูล catalog เพื่อทำฐานทดลองควรยึด logic ของ `invs_reports_pkg.invs_get_item` เป็นแกนหลัก เพราะเป็นรายงาน catalog ที่ระบบ INVS ใช้งานจริง

## ตารางหลักของ Supply Catalog

| ตาราง | บทบาท |
| --- | --- |
| `MTL_SYSTEM_ITEMS` | รายการพัสดุหลัก เช่น `inventory_item_id`, `inventory_code`, `description`, `unit_of_measure`, `status`, `country_code` |
| `MTL_ITEM_ATTRIBUTE_VALUES` | คุณลักษณะรายการ เช่น `errcd`, `dodic`, `specifications`, `shelf_life`, `application_code` |
| `MTL_ITEM_TYPES` | ประเภทพัสดุ เช่น `item_type_id`, `item_type_code`, `description` |
| `MTL_ITEM_CATEGORIES` | หมวดพัสดุ เช่น `category_id`, `category_code`, `description` |
| `MTL_INVENTORY_ORGANIZATIONS` | คลัง/หน่วย/สายวิทยาการ เช่น `organization_id`, `organization_code`, `structure_id` |
| `MTL_ITEM_SRD`, `MTL_SRD` | รหัสบริภัณฑ์หลัก/SRD |
| `MTL_MFG_PART_NUMBERS` | part number ผู้ผลิต |
| `MTL_UNIT_OF_MEASURES` | หน่วยนับ |
| `MTL_ONHAND_QUANTITIES_DETAIL` | จำนวนคงคลัง ใช้เป็นข้อมูลเสริม ไม่ใช่ master catalog โดยตรง |
| `MTL_MATERIAL_TRANSACTIONS` | ประวัติธุรกรรม ใช้หาวันเบิกล่าสุด/เคลื่อนไหวล่าสุด |
| `CST_ITEM_COSTS_V` | ราคามาตรฐานและสกุลเงิน |

## Field ที่เหมาะสำหรับ mobile catalog

ชุดข้อมูลหลักควรเริ่มจาก field เหล่านี้:

- `inventory_item_id`
- `organization_id`, `organization_code`, `organization_name`, `structure_id`
- `inventory_code`
- `fsc` หรือเลข 4 ตัวหน้า จาก `substr(inventory_code, 1, 4)`
- `item_name`
- `specifications`
- `errcd`
- `dodic`
- `category_id`, `category_code`
- `item_type_id`, `item_type_code`, `item_type_name`
- `primary_uom_code`, `unit_of_measure`
- `lot_control_code`, `serial_number_control_code`, `eid_control_code`
- `status`
- `country_code`
- `creation_date`, `last_update_date`
- `part_number`
- `srd`
- `standard_cost`, `currency_code`

ถ้า mobile ต้องแสดงยอดคงคลัง ให้แยกเป็น dataset เสริม เช่น `catalog_onhand_summary` ไม่ควรปนกับ master catalog เพราะ on-hand เปลี่ยนเร็วกว่า master data

## โหมดการดึงข้อมูลที่รองรับ

ใช้ไฟล์:

```text
INVS/04_supply_catalog_knowledge_export_เลือกโหมด.sql
```

ตั้งค่า `:p_extract_mode` ได้ดังนี้:

| Mode | ใช้เมื่อ |
| --- | --- |
| `COUNT_ONLY` | ตรวจจำนวนก่อน ยังไม่ export main rows |
| `EXPORT_ALL` | ดึงทั้งหมดตาม filter |
| `TOP_N` | ดึงจำนวนจำกัด เช่น 1000 row แรก |
| `SAMPLE_BY_FSC` | sample แยกตามเลข 4 ตัวหน้า/FSC |
| `SAMPLE_BY_ITEM_TYPE` | sample แยกตามประเภทพัสดุ |
| `SAMPLE_BY_CATEGORY` | sample แยกตามหมวดพัสดุ |

## วิธีเลือกชุดข้อมูล

ลำดับที่แนะนำ:

1. เริ่มด้วย `COUNT_ONLY`
2. ดูจำนวนแยกตาม `organization`, `FSC`, `item_type`, `category`, `errcd`
3. ถ้าต้องการฐานทดลองที่หลากหลาย ให้ใช้ `SAMPLE_BY_ITEM_TYPE` หรือ `SAMPLE_BY_CATEGORY`
4. ถ้าต้องการทดสอบ performance ให้ใช้ `TOP_N`
5. ถ้าพร้อมทำ full trial database ให้ใช้ `EXPORT_ALL` พร้อมระบุ `structure_id` หรือ `organization_id`

## Parameter สำคัญ

- `:p_structure_id` = สายวิทยาการ ควรระบุเพื่อกัน scope กว้างเกิน
- `:p_organization_id` = คลังพัสดุ ถ้าว่างจะดึงทุกคลังใน scope
- `:p_inventory_code_f`, `:p_inventory_code_t` = ช่วงหมายเลขพัสดุ
- `:p_description` = ค้นชื่อพัสดุแบบ contains
- `:p_errcd` = สถานะพัสดุ
- `:p_item_type_id` = ประเภทพัสดุ
- `:p_category_id` = หมวดพัสดุ
- `:p_srd` = รหัสบริภัณฑ์หลัก
- `:p_country_code` = ประเทศผู้ผลิต
- `:p_creation_date_f`, `:p_creation_date_t` = วันที่สร้าง รูปแบบ `YYYY-MM-DD`

## ข้อควรระวัง

- `package/INV/lmisapps.mtl_system_items_pkg.*` ใน DB source มี procedure น้อยกว่าและดูเป็นชุดเก่ากว่า ควรอ้างอิงชุดใน `sql/` เป็นหลัก
- `invs_lookup_nsn` ใน `mtl_system_items_pkg` เหมาะสำหรับ popup/search มากกว่าการ export catalog ทั้งชุด
- `invs_reports_pkg.invs_get_item` เหมาะกว่าเมื่อเป้าหมายคือ catalog dataset
- ข้อมูล on-hand และ transaction เปลี่ยนบ่อย ควร version/export แยกจาก catalog master
- ก่อน export ข้อมูลจริง ควรตกลง scope ของ `structure_id` และ `organization_id` ให้ชัด
