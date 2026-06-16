import type { MaterialStatusSummary, NewsBoardItem, NotificationRule, RoleProfile, TodoDocument, TodoPriority, TodoQueueItem, TodoRoleCode } from "./types";

export const roleProfiles: RoleProfile[] = [
  { roleCode: "DEPOT", roleName: "คลังใหญ่", unitCode: "RTAF-DEPOT", supplyLine: "กองพัสดุ", permissionLevel: "ระดับคลังใหญ่" },
  { roleCode: "CENTRAL_WAREHOUSE", roleName: "คลังกลาง", unitCode: "BN1-CENTRAL", supplyLine: "สายช่างอากาศ", permissionLevel: "ฝ่ายคลังพัสดุรวมการ" },
  { roleCode: "UNIT_WAREHOUSE", roleName: "คลังหน่วย", unitCode: "SQ103", supplyLine: "สายช่างอากาศ", permissionLevel: "หน่วยครอบครอง" },
  { roleCode: "USER_UNIT", roleName: "หน่วยผู้ใช้", unitCode: "USER-BN1", supplyLine: "ผู้เบิกพัสดุ", permissionLevel: "หน่วยผู้ใช้งาน" },
  { roleCode: "WORKSHOP", roleName: "กองโรงงาน", unitCode: "WORKSHOP-QMD", supplyLine: "ซ่อม/สร้าง/ผลิต/ดัดแปลง", permissionLevel: "หน่วยซ่อมผลิต" }
];

const priorityFrom = (count: number, agingDays: number): TodoPriority => {
  if (count >= 300 || agingDays > 7) return "critical";
  if (count >= 20 || agingDays > 3) return "warning";
  return "normal";
};

const queue = (
  roleCode: TodoRoleCode,
  queueCode: string,
  processGroup: string,
  label: string,
  count: number,
  agingDays: number,
  statusCode: string,
  route: string
): TodoQueueItem => {
  const profile = roleProfiles.find((item) => item.roleCode === roleCode) ?? roleProfiles[0];
  return {
    id: `${roleCode}-${queueCode}`,
    queueCode,
    roleCode,
    unitCode: profile.unitCode,
    processGroup,
    label,
    count,
    statusCode,
    route,
    priority: priorityFrom(count, agingDays),
    slaDays: processGroup.includes("อนุมัติ") ? 3 : 7,
    agingDays,
    updatedAt: "2026-06-15 08:30"
  };
};

export const todoQueues: TodoQueueItem[] = [
  queue("DEPOT", "DEPOT_ISSUE_DISPENSE_PENDING", "จ่ายพัสดุ", "ใบเบิกรอดำเนินการจ่ายพัสดุ", 10, 2, "PENDING_DISPENSE", "/invs/issue/dispense"),
  queue("DEPOT", "DEPOT_DISPOSE_PENDING", "จำหน่ายพัสดุ", "รอจำหน่ายพัสดุ", 30, 8, "PENDING_DISPOSE", "/invs/dispose"),
  queue("DEPOT", "DEPOT_DISPENSE_APPROVAL", "จ่ายพัสดุ", "รออนุมัติใบจ่ายพัสดุ", 10, 4, "WAIT_APPROVAL", "/invs/issue/approval"),
  queue("DEPOT", "DEPOT_DOCUMENT_ARCHIVE", "ตรวจและควบคุมเอกสาร", "เอกสารคงค้าง(รอจัดเก็บ)", 2500, 12, "PENDING_ARCHIVE", "/invs/document-control"),
  queue("DEPOT", "DEPOT_REAL_NSN_PENDING", "กำหนดหมายเลขพัสดุชั่วคราว", "รอกำหนดหมายเลขพัสดุจริง", 20, 6, "PENDING_REAL_NSN", "/invs/catalog/temporary-number"),
  queue("DEPOT", "DEPOT_RETURN_RECEIVE", "รับพัสดุ", "รอรับจากการส่งคืนพัสดุ", 300, 7, "PENDING_RETURN_RECEIVE", "/invs/receive/return"),

  queue("CENTRAL_WAREHOUSE", "CENTRAL_ISSUE_DISPENSE_PENDING", "จ่ายพัสดุ", "ใบเบิกรอดำเนินการจ่ายพัสดุ", 10, 2, "PENDING_DISPENSE", "/invs/issue/dispense"),
  queue("CENTRAL_WAREHOUSE", "CENTRAL_LP_DP_PURCHASE", "เสนอความต้องการพัสดุ LP/DP/FMS", "รอจัดซื้อพัสดุ LP/DP/FMS", 20, 5, "PENDING_PURCHASE", "/invs/lpdp/purchase"),
  queue("CENTRAL_WAREHOUSE", "CENTRAL_DISPENSE_CUT", "จ่ายพัสดุ", "รอตัดจ่ายพัสดุ (แผนกคลัง)", 400, 9, "PENDING_CUT_DISPENSE", "/invs/issue/cut-dispense"),
  queue("CENTRAL_WAREHOUSE", "CENTRAL_ISSUE_APPROVAL", "เบิกพัสดุ", "รออนุมัติใบเบิกพัสดุ", 20, 4, "WAIT_ISSUE_APPROVAL", "/invs/issue/approval"),
  queue("CENTRAL_WAREHOUSE", "CENTRAL_RECEIVE_PURCHASE", "รับพัสดุ", "รอรับจากการสั่งซื้อ/จ้าง", 580, 11, "PENDING_PURCHASE_RECEIVE", "/invs/receive/purchase"),
  queue("CENTRAL_WAREHOUSE", "CENTRAL_REJECT_RECEIVE_ISSUE", "รับพัสดุ", "รายการปฏิเสธการรับ (จ่ายพัสดุ)", 10, 5, "REJECTED_RECEIVE_ISSUE", "/invs/receive/rejected"),
  queue("CENTRAL_WAREHOUSE", "CENTRAL_RETURN_APPROVAL", "ส่งคืนพัสดุ", "รออนุมัติใบส่งคืนพัสดุ", 20, 3, "WAIT_RETURN_APPROVAL", "/invs/return/approval"),

  queue("UNIT_WAREHOUSE", "UNIT_ISSUE_PENDING", "เบิกพัสดุ", "ใบเบิกพัสดุรอดำเนินการ", 20, 2, "PENDING_ISSUE", "/invs/issue"),
  queue("UNIT_WAREHOUSE", "UNIT_RECEIVE_FROM_DISPENSE", "รับพัสดุ", "รอรับจากการจ่ายพัสดุ", 30, 5, "PENDING_RECEIVE_DISPENSE", "/invs/receive/dispense"),
  queue("UNIT_WAREHOUSE", "UNIT_ISSUE_APPROVAL", "เบิกพัสดุ", "รออนุมัติใบเบิกพัสดุ", 20, 4, "WAIT_ISSUE_APPROVAL", "/invs/issue/approval"),
  queue("UNIT_WAREHOUSE", "UNIT_RETURN_PENDING", "ส่งคืนพัสดุ", "รอส่งคืนพัสดุ", 20, 6, "PENDING_RETURN", "/invs/return"),
  queue("UNIT_WAREHOUSE", "UNIT_SURVEY_ADJUST", "สำรวจพัสดุ", "รอปรับยอด/สภาพพัสดุ", 20, 5, "PENDING_SURVEY_ADJUST", "/invs/survey/adjust"),

  queue("USER_UNIT", "USER_ISSUE_PENDING", "เบิกพัสดุ", "ใบเบิกพัสดุรอดำเนินการ", 20, 2, "PENDING_ISSUE", "/invs/issue"),
  queue("USER_UNIT", "USER_RECEIVE_FROM_DISPENSE", "รับพัสดุ", "รอรับจากการจ่ายพัสดุ", 30, 5, "PENDING_RECEIVE_DISPENSE", "/invs/receive/dispense"),
  queue("USER_UNIT", "USER_ISSUE_APPROVAL", "เบิกพัสดุ", "รออนุมัติใบเบิกพัสดุ", 20, 4, "WAIT_ISSUE_APPROVAL", "/invs/issue/approval"),
  queue("USER_UNIT", "USER_RETURN_PENDING", "ส่งคืนพัสดุ", "รอส่งคืนพัสดุ", 20, 6, "PENDING_RETURN", "/invs/return"),
  queue("USER_UNIT", "USER_REJECT_RECEIVE_ISSUE", "รับพัสดุ", "รายการปฏิเสธการรับ (จ่ายพัสดุ)", 10, 5, "REJECTED_RECEIVE_ISSUE", "/invs/receive/rejected"),

  queue("WORKSHOP", "WORKSHOP_ISSUE_PENDING", "เบิกพัสดุ", "ใบเบิกพัสดุรอดำเนินการ", 20, 2, "PENDING_ISSUE", "/invs/issue"),
  queue("WORKSHOP", "WORKSHOP_RECEIVE_FROM_WORK_ORDER", "รับพัสดุ", "รอรับพัสดุจากใบแจ้งความต้องการ", 30, 4, "PENDING_WORK_ORDER_RECEIVE", "/invs/work-order/receive"),
  queue("WORKSHOP", "WORKSHOP_RECEIVE_PURCHASE", "รับพัสดุ", "รอรับจากการสั่งซื้อ/จ้าง", 580, 11, "PENDING_PURCHASE_RECEIVE", "/invs/receive/purchase"),
  queue("WORKSHOP", "WORKSHOP_RETURN_APPROVAL", "ส่งคืนพัสดุ", "รออนุมัติใบส่งคืนพัสดุ", 20, 3, "WAIT_RETURN_APPROVAL", "/invs/return/approval"),
  queue("WORKSHOP", "WORKSHOP_SURVEY_ADJUST", "สำรวจพัสดุ", "รอปรับยอด/สภาพพัสดุ", 20, 5, "PENDING_SURVEY_ADJUST", "/invs/survey/adjust")
];

export const materialStatusSummaries: MaterialStatusSummary[] = roleProfiles.flatMap((profile) => {
  const base = [
    { conditionCode: "GOOD", label: "รายการพัสดุดี", count: 2530 },
    { conditionCode: "DAMAGED", label: "รายการพัสดุชำรุด", count: 200 }
  ];
  const extra =
    profile.roleCode === "DEPOT"
      ? [
          { conditionCode: "DISPOSE_PENDING", label: "รายการพัสดุรอจำหน่าย", count: 3400 },
          { conditionCode: "OUTSIDE_REPAIR", label: "รายการพัสดุส่งซ่อมภายนอก ทอ.", count: 20 },
          { conditionCode: "UNDER_TEST", label: "รายการพัสดุอยู่ระหว่างตรวจทดลอง", count: 300 },
          { conditionCode: "INCOMPLETE", label: "รายการพัสดุสภาพไม่สมบูรณ์", count: 10 },
          { conditionCode: "WAR_RESERVE", label: "รายการพัสดุสำรองสงคราม", count: 23 }
        ]
      : profile.roleCode === "CENTRAL_WAREHOUSE"
        ? [
            { conditionCode: "DISPOSE_PENDING", label: "รายการพัสดุรอจำหน่าย", count: 3400 },
            { conditionCode: "WAR_RESERVE", label: "รายการพัสดุสำรองสงคราม", count: 23 }
          ]
        : [];

  return [...base, ...extra].map((item) => ({
    id: `${profile.roleCode}-${item.conditionCode}`,
    roleCode: profile.roleCode,
    unitCode: profile.unitCode,
    ...item
  }));
});

export const notificationRules: NotificationRule[] = [
  {
    id: "notify-aging-3d",
    queueCode: "ALL_WARNING",
    triggerCondition: "งานค้างเกิน 3 วัน แจ้งผู้รับผิดชอบ",
    channel: "email",
    recipientRole: "CENTRAL_WAREHOUSE",
    templateCode: "INVS_TODO_WARNING_3D",
    enabled: true
  },
  {
    id: "notify-aging-7d",
    queueCode: "ALL_CRITICAL",
    triggerCondition: "งานค้างเกิน 7 วัน แจ้งหัวหน้าหน่วย",
    channel: "notification",
    recipientRole: "DEPOT",
    templateCode: "INVS_TODO_CRITICAL_7D",
    enabled: true
  },
  {
    id: "notify-critical-backorder",
    queueCode: "CRITICAL_BACKORDER",
    triggerCondition: "พัสดุวิกฤตค้างจ่าย แจ้งคลังและผู้บังคับบัญชา",
    channel: "email",
    recipientRole: "CENTRAL_WAREHOUSE",
    templateCode: "INVS_CRITICAL_BACKORDER",
    enabled: true
  }
];

export const newsBoard: NewsBoardItem[] = [
  {
    id: "news-uom-2567",
    title: "ปรับปรุงระบบเรื่องการแก้ไขหน่วยนับ",
    message: "วันที่ 5 ก.ย.67 ปรับปรุงระบบเรื่องการแก้ไขหน่วยนับ",
    effectiveDate: "2024-09-05",
    targetRoles: ["DEPOT", "CENTRAL_WAREHOUSE", "UNIT_WAREHOUSE", "USER_UNIT", "WORKSHOP"]
  }
];

export const buildTodoDocuments = (queueItem: TodoQueueItem): TodoDocument[] => {
  const maxRows = Math.min(queueItem.count, 8);

  return Array.from({ length: maxRows }, (_, index) => {
    const docIndex = index + 1;
    const agingDays = Math.max(1, queueItem.agingDays - index);
    const createdDay = String(Math.max(1, 15 - agingDays)).padStart(2, "0");
    return {
      id: `${queueItem.queueCode}-DOC-${docIndex}`,
      documentNo: `INVS-${queueItem.processGroup.slice(0, 2)}-2606-${String(docIndex).padStart(4, "0")}`,
      documentType: queueItem.processGroup,
      queueCode: queueItem.queueCode,
      processGroup: queueItem.processGroup,
      statusCode: queueItem.statusCode ?? "PENDING",
      statusLabel: queueItem.label,
      requesterUnit: queueItem.roleCode === "USER_UNIT" ? queueItem.unitCode : "บน.1",
      ownerUnit: queueItem.unitCode,
      nsn: docIndex % 2 === 0 ? "5335357070100" : "2620009001201",
      itemNameTh: docIndex % 2 === 0 ? "ฝาครอบแรงเคลื่อน" : "ยางล้ออากาศยาน",
      createdAt: `2026-06-${createdDay}`,
      updatedAt: queueItem.updatedAt,
      agingDays,
      priority: priorityFrom(queueItem.count, agingDays)
    };
  });
};

