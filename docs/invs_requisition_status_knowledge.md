# INVS Requisition Status Knowledge

เอกสารนี้สรุปองค์ความรู้ที่อ่านจาก source เดิมใน `LMIS61-master` และ `LMIS61-DB-master` เพื่อนำมาใช้กับฟังก์ชันตรวจสอบสถานะใบเบิกในระบบ mobile/PC demo

## Source ที่ใช้เรียนรู้

- `BaseDataTier/Process/INVSLookupIssueSlipProcess.cs`
- `BaseDataTier/Process/INVSIssueHeaderProcess.cs`
- `sql/mtl_material_transactions_pkg/mmt_invs_lookup_issue_slip.prc`
- `sql/mtl_material_tran_headers_pkg/mmth_invs_lookup_issue_set.prc`
- `sql/mtl_material_tran_headers_pkg/mmth_invs_send_for_approval.prc`
- `sql/mtl_material_tran_headers_pkg/mmth_invs_1st_ip_issue_slip.prc`
- `sql/mtl_material_tran_headers_pkg/mmth_invs_1st_apv_issue_slip.prc`
- `sql/mtl_material_tran_headers_pkg/mmth_invs_2nd_ip_issue_slip.prc`
- `sql/mtl_material_tran_headers_pkg/mmth_invs_2nd_apv_issue_slip.prc`
- `sql/mtl_material_tran_headers_pkg/mmth_invs_3rd_apved_issue_slip.prc`
- `sql/mtl_material_tran_headers_pkg/mmth_invs_close_slip.prc`
- `sql/mtl_material_tran_headers_pkg/mmth_invs_cancel_slip.prc`

## จุดค้นหาใบเบิกใน INVS เดิม

ระบบเดิมมี lookup สำหรับค้นเลขใบเบิกและชุดใบเบิกหลัก ๆ ดังนี้

| จุดเรียก | Package/Procedure | ความหมาย |
| --- | --- | --- |
| `INVSLookupIssueSlipProcess.GetLoopupINVSIssueNumber()` | `mtl_material_transactions_pkg.invs_lookup_issue_slip` | ค้นเลขใบเบิกจาก transaction issue |
| issue set lookup | `mtl_material_tran_headers_pkg.invs_lookup_issue_set` | ค้น `transaction_set_id` และ `slip_number` |
| first approval worklist | `mmth_invs_1st_ip_issue_slip` | รายการที่รออนุมัติชั้นแรก |
| second approval worklist | `mmth_invs_2nd_ip_issue_slip` | รายการที่อนุมัติแล้วแต่ยังรออนุมัติ/ตรวจต่อ |
| approved/dispense worklist | `mmth_invs_3rd_apved_issue_slip` | รายการที่อนุมัติแล้ว พร้อมข้อมูลจ่าย ค้างจ่าย ไม่อนุมัติ และปิดรายการ |

เงื่อนไขสำคัญที่เจอซ้ำใน lookup คือ `org.inv_category_lookup_code = 'INVS'`, `transaction_type_lookup_code = 'ISSUE'` และกรองด้วย `authorization_status` ตามสถานะใบเบิก

## สถานะหลักของใบเบิก

| LMIS code | ความหมายใน UI |
| --- | --- |
| `INCOMPLETE` | สร้างใบเบิก / ยังไม่ส่งอนุมัติ |
| `INPROCESS` | ส่งอนุมัติ / รออนุมัติชั้นที่ 1 |
| `APPROVED` | อนุมัติแล้ว / รอดำเนินการจ่าย |
| `CLOSED` | ปิดใบเบิก / จ่ายครบหรือดำเนินการเสร็จ |
| `CANCELLED` | ยกเลิกใบเบิก |
| `REJECTED` | ไม่อนุมัติ / ตีกลับ |

## ผลการจ่ายในรายการใบเบิก

ใน approved/dispense flow มีปริมาณหลายชุดที่ไม่ควรรวมเป็นสถานะเดียว ได้แก่ `allocated_quantity`, `approved_quantity`, `dispensed_quantity`, `back_order_quantity`, `unapproved_quantity` และ `closed_quantity`

| Issue type | ความหมาย |
| --- | --- |
| `A` | จ่ายครบตามอนุมัติ |
| `P` | จ่ายบางส่วน |
| `G` | ค้างจ่าย / Backorder |
| `D` | ไม่อนุมัติบางส่วน |

ดังนั้น UI ควรแสดงทั้ง `authorization_status` และผลการจ่าย เพื่อไม่ให้ผู้ใช้เข้าใจผิดว่า `APPROVED` แปลว่าจ่ายของครบแล้วเสมอ

## Field ที่ควรส่งให้หน้า mobile/PC

- `transaction_set_id`
- `transaction_id`
- `slip_number`
- `inventory_code` หรือ `nsn`
- `inventory_item_id`
- `transaction_type_lookup_code`
- `authorization_status`
- `organization_id`, `organization_code`
- `transfer_organization_id`, `transfer_organization_code`
- `secondary_inventory_name`
- `priority_type_lookup_code`
- `transaction_date`
- `need_by_date`
- `allocated_quantity`
- `approved_quantity`
- `dispensed_quantity`
- `back_order_quantity`
- `unapproved_quantity`
- `closed_quantity`
- `condition_code`
- `grade_code`
- `asset_number`
- `vehicle_num`
- `lot_number`
- `serial_number`

## ข้อควรระวังตอนต่อระบบจริง

- Frontend ห้ามต่อ Oracle ตรง ให้ผ่าน backend/API Gateway เท่านั้น
- ควรทำ read-only view หรือ endpoint สำหรับตรวจสถานะใบเบิกโดยเฉพาะ
- ต้องคง organization visibility rule ของ `invs_lookup_issue_slip`: เห็นเฉพาะหน่วยตัวเอง, transfer organization เมื่อสถานะ approved/closed, และ hierarchy ของหน่วยระดับกรม/กองที่เกี่ยวข้อง
- ใช้ parameterized query เสมอ โดยเฉพาะ input เช่น `nsn`, `slip_number`, `transaction_set_id`
- ข้อมูลสถานะใบเบิกเป็น transaction data ที่เปลี่ยนเร็วกว่า catalog master จึงควร cache สั้น หรือไม่ cache หากใช้ตรวจงานปัจจุบัน

