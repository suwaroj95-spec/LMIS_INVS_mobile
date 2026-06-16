# INVS To Do Dashboard Knowledge

เอกสารนี้สรุปการนำองค์ความรู้จาก `LMIS_INVS_TODOLIST_Knowledge.md` ไปใช้ใน Project LMIS_INVS

## ฟังก์ชันที่เพิ่มในระบบ

- Role-Based To Do Dashboard สำหรับ 5 บทบาทหลัก: คลังใหญ่, คลังกลาง, คลังหน่วย, หน่วยผู้ใช้, กองโรงงาน
- Queue งานค้างที่กดดูรายการเอกสาร mock ได้
- Approval Center รวมงานรออนุมัติหลาย process ไว้ที่เดียว
- Material Status Summary ตามบทบาท
- Notification Rules แบบ read-only mock สำหรับแนวทาง send mail/notification
- News Board พร้อมข้อความตัวอย่างเรื่องการแก้ไขหน่วยนับ

## Mapping หลัก

| Knowledge concept | Code location |
| --- | --- |
| `RoleProfile` | `src/lib/types.ts`, `src/lib/todoData.ts` |
| `TodoQueueDefinition / TodoQueueCount` | `src/lib/todoData.ts` |
| `MaterialStatusSummary` | `src/lib/todoData.ts` |
| `NotificationRule` | `src/lib/todoData.ts` |
| Role-Based Dashboard UI | `src/components/todo/TodoDashboard.tsx` |
| Queue Detail Page | `src/components/todo/TodoQueueDetail.tsx` |
| Approval Center | `src/components/todo/ApprovalCenter.tsx` |
| Backend adapter note | `src/lib/lmisRepository.ts` |

## บทบาทที่รองรับใน Demo

| Role code | บทบาท |
| --- | --- |
| `DEPOT` | คลังใหญ่ |
| `CENTRAL_WAREHOUSE` | คลังกลาง |
| `UNIT_WAREHOUSE` | คลังหน่วย |
| `USER_UNIT` | หน่วยผู้ใช้ |
| `WORKSHOP` | กองโรงงาน |

## Endpoint ที่ควรทำเมื่อเชื่อมระบบจริง

- `GET /api/invs/todo-summary?roleCode=&unitCode=&fiscalYear=`
- `GET /api/invs/todo-queues?roleCode=&unitCode=&processGroup=&priority=`
- `GET /api/invs/todo-queues/{queueCode}/documents?status=&agingBucket=`
- `GET /api/invs/material-status-summary?roleCode=&unitCode=`
- `GET /api/invs/approval-center?roleCode=&unitCode=`
- `GET /api/invs/news?roleCode=&unitCode=`

ระบบจริงต้องให้ backend ตรวจสิทธิ์ role/unit จาก session หรือ token เสมอ ไม่ควรเชื่อ roleCode/unitCode ที่ส่งจาก frontend โดยตรง

