import { materials, requisitions } from "./mockData";
import { buildTodoDocuments, materialStatusSummaries, newsBoard, notificationRules, roleProfiles, todoQueues } from "./todoData";
import type { CatalogRepository } from "./repository";
import type { InvsAuthorizationStatus, InvsIssueType, Requisition, RequisitionStatus, SearchFilters, SearchMode, TimelineStep, TodoDashboardData, TodoPriority, TodoRoleCode } from "./types";
import { getNsnCandidates, searchMaterials } from "./search";

const delay = (ms = 280) => new Promise((resolve) => setTimeout(resolve, ms));

const organizationCodeFromOwner = (owner: string) => {
  if (owner.includes("ช่างอากาศ")) return "DAE";
  if (owner.includes("โยธา")) return "DCE";
  if (owner.includes("สื่อสาร")) return "DCEI";
  if (owner.includes("พลาธิการ")) return "QMD";
  if (owner.includes("ฐานบิน")) return "BASE";
  return "CENTRAL";
};

const enrichedMaterials = materials.map((material, index) => ({
  ...material,
  inventoryItemId: material.inventoryItemId ?? String(100000 + index),
  organizationId: material.organizationId ?? String(2000 + (index % 8)),
  organizationCode: material.organizationCode ?? organizationCodeFromOwner(material.warehouseOwner),
  organizationName: material.organizationName ?? material.warehouseOwner,
  structureId: material.structureId ?? material.srdCode.split("-")[1] ?? "GEN",
  inventoryCode: material.inventoryCode ?? material.nsn,
  status: material.status ?? material.errcd,
  itemTypeId: material.itemTypeId ?? (material.assetType === "บริภัณฑ์" ? "20" : "10"),
  itemTypeCode: material.itemTypeCode ?? (material.assetType === "บริภัณฑ์" ? "EQUIP" : "CONSUM"),
  itemTypeName: material.itemTypeName ?? material.assetType,
  categoryId: material.categoryId ?? material.fsg,
  categoryCode: material.categoryCode ?? material.fsg,
  categoryName: material.categoryName ?? `FSG ${material.fsg}`,
  primaryUomCode: material.primaryUomCode ?? material.unit.split(":")[0].trim(),
  standardCost: material.standardCost ?? (material.assetType === "บริภัณฑ์" ? 12500 + index * 750 : 350 + index * 90),
  countryCode: material.countryCode ?? material.manufacturerCountry,
  lotControlCode: material.lotControlCode ?? (material.controlFlags.includes("LOT Control") ? "Y" : "N"),
  serialNumberControlCode: material.serialNumberControlCode ?? (material.controlFlags.includes("S/N Control") ? "Y" : "N"),
  eidControlCode: material.eidControlCode ?? (material.controlFlags.includes("S/N Control") || material.assetType === "บริภัณฑ์" ? "Y" : "N"),
  applicationCode: material.applicationCode ?? material.srdCode,
  specifications: material.specifications ?? material.description,
  creationDate: material.creationDate ?? `2024-${String((index % 12) + 1).padStart(2, "0")}-15`,
  lastUpdateDate: material.lastUpdateDate ?? `2026-${String((index % 5) + 1).padStart(2, "0")}-20`
}));

const addDays = (dateText: string, days: number) => {
  const [year, month, day] = dateText.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days));
  return date.toISOString().slice(0, 10);
};

const issueTypeMeaning: Record<InvsIssueType, string> = {
  A: "จ่ายครบตามอนุมัติ",
  P: "จ่ายบางส่วน",
  G: "ค้างจ่าย / Backorder",
  D: "ไม่อนุมัติบางส่วน"
};

const resolveInvsStatus = (requisition: Requisition, index: number) => {
  const originalStatus = requisition.currentStatus;
  const isLargeIssue = requisition.quantity >= 20 || index % 5 === 0;

  if (originalStatus === "ยกเลิกใบเบิก") {
    return {
      authorizationStatus: "CANCELLED" as InvsAuthorizationStatus,
      currentStatus: "ยกเลิกใบเบิก" as RequisitionStatus,
      issueType: undefined,
      progressRank: 2
    };
  }

  if (originalStatus === "รออนุมัติ") {
    return {
      authorizationStatus: "INPROCESS" as InvsAuthorizationStatus,
      currentStatus: "รออนุมัติชั้นที่ 1" as RequisitionStatus,
      issueType: undefined,
      progressRank: 1
    };
  }

  if (originalStatus === "รับพัสดุแล้ว") {
    return {
      authorizationStatus: "CLOSED" as InvsAuthorizationStatus,
      currentStatus: "ปิดใบเบิก" as RequisitionStatus,
      issueType: "A" as InvsIssueType,
      progressRank: 5
    };
  }

  if (originalStatus === "จ่ายพัสดุแล้ว") {
    return {
      authorizationStatus: "APPROVED" as InvsAuthorizationStatus,
      currentStatus: isLargeIssue ? "จ่ายบางส่วน" : "จ่ายพัสดุแล้ว" as RequisitionStatus,
      issueType: isLargeIssue ? "P" as InvsIssueType : "A" as InvsIssueType,
      progressRank: 4
    };
  }

  if (originalStatus === "คลังรับเรื่อง" || originalStatus === "คลังดำเนินการ") {
    return {
      authorizationStatus: "APPROVED" as InvsAuthorizationStatus,
      currentStatus: isLargeIssue ? "ค้างจ่าย" : "รอดำเนินการจ่าย" as RequisitionStatus,
      issueType: isLargeIssue ? "G" as InvsIssueType : undefined,
      progressRank: 3
    };
  }

  return {
    authorizationStatus: "APPROVED" as InvsAuthorizationStatus,
    currentStatus: "อนุมัติแล้ว" as RequisitionStatus,
    issueType: undefined,
    progressRank: 3
  };
};

const buildInvsIssueTimeline = (
  createdDate: string,
  authorizationStatus: InvsAuthorizationStatus,
  progressRank: number,
  issueType?: InvsIssueType
): TimelineStep[] => {
  const cancelled = authorizationStatus === "CANCELLED";
  const rejected = authorizationStatus === "REJECTED";
  const steps: TimelineStep[] = [
    {
      label: "สร้างใบเบิก",
      status: progressRank > 0 ? "complete" : "current",
      date: createdDate,
      note: "MMTH.authorization_status = INCOMPLETE"
    },
    {
      label: "ส่งอนุมัติ",
      status: cancelled || rejected ? "cancelled" : progressRank === 1 ? "current" : progressRank > 1 ? "complete" : "pending",
      date: progressRank >= 1 ? addDays(createdDate, 1) : undefined,
      note: "mmth_invs_send_for_approval -> INPROCESS"
    },
    {
      label: "อนุมัติชั้นที่ 1",
      status: cancelled || rejected ? "cancelled" : progressRank === 2 ? "current" : progressRank > 2 ? "complete" : "pending",
      date: progressRank >= 2 ? addDays(createdDate, 2) : undefined,
      note: "mmth_invs_1st_apv_issue_slip"
    },
    {
      label: "อนุมัติชั้นที่ 2 / พร้อมจ่าย",
      status: cancelled || rejected ? "cancelled" : progressRank === 3 ? "current" : progressRank > 3 ? "complete" : "pending",
      date: progressRank >= 3 ? addDays(createdDate, 3) : undefined,
      note: "AUTHORIZATION_STATUS = APPROVED"
    },
    {
      label: "ดำเนินการจ่าย",
      status: cancelled || rejected ? "cancelled" : progressRank === 4 ? "current" : progressRank > 4 ? "complete" : "pending",
      date: progressRank >= 4 ? addDays(createdDate, 4) : undefined,
      note: issueType ? `${issueType}: ${issueTypeMeaning[issueType]}` : "รอคลังจ่ายตามรายการ"
    },
    {
      label: cancelled ? "ยกเลิกใบเบิก" : "ปิดใบเบิก",
      status: cancelled ? "cancelled" : progressRank >= 5 ? "current" : "pending",
      date: progressRank >= 5 || cancelled ? addDays(createdDate, 5) : undefined,
      note: cancelled ? "AUTHORIZATION_STATUS = CANCELLED" : "AUTHORIZATION_STATUS = CLOSED"
    }
  ];

  return steps;
};

const enrichRequisition = (requisition: Requisition, index: number): Requisition => {
  const material = enrichedMaterials.find((candidate) => candidate.nsn === requisition.nsn);
  const invsStatus = resolveInvsStatus(requisition, index);
  const approvedQuantity = invsStatus.issueType === "D" ? Math.max(0, requisition.quantity - 1) : requisition.quantity;
  const dispensedQuantity =
    invsStatus.issueType === "A"
      ? approvedQuantity
      : invsStatus.issueType === "P"
        ? Math.max(1, Math.floor(approvedQuantity / 2))
        : invsStatus.authorizationStatus === "CLOSED"
          ? approvedQuantity
          : 0;
  const backOrderQuantity = invsStatus.issueType === "G" ? requisition.quantity : Math.max(0, approvedQuantity - dispensedQuantity);
  const unapprovedQuantity = invsStatus.issueType === "D" ? requisition.quantity - approvedQuantity : 0;

  return {
    ...requisition,
    transactionSetId: requisition.transactionSetId ?? `TS-${260500 + index + 1}`,
    transactionId: requisition.transactionId ?? `MMT-${880000 + index + 1}`,
    issueSlipNumber: requisition.issueSlipNumber ?? requisition.requisitionNo,
    authorizationStatus: requisition.authorizationStatus ?? invsStatus.authorizationStatus,
    currentStatus: invsStatus.currentStatus,
    transactionTypeLookupCode: requisition.transactionTypeLookupCode ?? "ISSUE",
    issueType: requisition.issueType ?? invsStatus.issueType,
    currentStep: invsStatus.progressRank,
    organizationId: requisition.organizationId ?? material?.organizationId ?? String(2000 + index),
    organizationCode: requisition.organizationCode ?? material?.organizationCode ?? "CENTRAL",
    transferOrganizationId: requisition.transferOrganizationId ?? String(3000 + (index % 6)),
    transferOrganizationCode: requisition.transferOrganizationCode ?? requisition.warehouse,
    secondaryInventoryName: requisition.secondaryInventoryName ?? "MAIN-STORES",
    priorityTypeLookupCode: requisition.priorityTypeLookupCode ?? (index % 4 === 0 ? "URGENT" : "NORMAL"),
    priorityMeaning: requisition.priorityMeaning ?? (index % 4 === 0 ? "เร่งด่วน" : "ปกติ"),
    allocatedQuantity: requisition.allocatedQuantity ?? requisition.quantity,
    approvedQuantity: requisition.approvedQuantity ?? approvedQuantity,
    dispensedQuantity: requisition.dispensedQuantity ?? dispensedQuantity,
    backOrderQuantity: requisition.backOrderQuantity ?? backOrderQuantity,
    unapprovedQuantity: requisition.unapprovedQuantity ?? unapprovedQuantity,
    closedQuantity: requisition.closedQuantity ?? (invsStatus.authorizationStatus === "CLOSED" ? approvedQuantity : 0),
    needByDate: requisition.needByDate ?? addDays(requisition.createdDate, 10),
    conditionCode: requisition.conditionCode ?? "A",
    gradeCode: requisition.gradeCode ?? (material?.errcd ?? "XB3"),
    assetNumber: requisition.assetNumber ?? (material?.assetType === "บริภัณฑ์" ? `ASSET-${requisition.nsn.slice(-5)}` : undefined),
    vehicleNum: requisition.vehicleNum ?? undefined,
    projectCode: requisition.projectCode ?? "INVS",
    cancelReason: requisition.cancelReason ?? (invsStatus.authorizationStatus === "CANCELLED" ? "ยกเลิกโดยหน่วยเบิก (mock)" : undefined),
    closedReason: requisition.closedReason ?? (invsStatus.authorizationStatus === "CLOSED" ? "จ่ายครบและปิดรายการ (mock)" : undefined),
    timelineSteps: buildInvsIssueTimeline(requisition.createdDate, invsStatus.authorizationStatus, invsStatus.progressRank, invsStatus.issueType)
  };
};

const kpiTone = (value: number): TodoPriority => {
  if (value >= 300) return "critical";
  if (value >= 20) return "warning";
  return "normal";
};

export class MockCatalogRepository implements CatalogRepository {
  async searchMaterials(query: string, filters?: SearchFilters, mode: SearchMode = "name") {
    await delay();
    return searchMaterials(enrichedMaterials, query, mode, filters);
  }

  async getMaterialById(id: string) {
    await delay(120);
    return enrichedMaterials.find((material) => material.id === id);
  }

  async getMaterialByNsn(nsn: string) {
    await delay(120);
    return enrichedMaterials.find((material) => material.nsn === nsn);
  }

  async getMaterialsBySrd(srdCode: string) {
    await delay(180);
    return enrichedMaterials
      .filter((material) => material.srdCode === srdCode)
      .sort((a, b) => a.itemNameTh.localeCompare(b.itemNameTh, "th"));
  }

  async getNsnCandidates(materialId: string) {
    await delay(180);
    return getNsnCandidates(enrichedMaterials, materialId);
  }

  async getRequisitionStatusByNsn(nsn: string) {
    await delay(240);
    return requisitions
      .filter((requisition) => requisition.nsn === nsn)
      .map((requisition, index) => enrichRequisition(requisition, index));
  }

  async getTodoDashboard(roleCode: TodoRoleCode): Promise<TodoDashboardData> {
    await delay(180);
    const profile = roleProfiles.find((role) => role.roleCode === roleCode) ?? roleProfiles[1];
    const queues = todoQueues
      .filter((item) => item.roleCode === profile.roleCode)
      .sort((a, b) => {
        const order = { critical: 0, warning: 1, normal: 2 };
        return order[a.priority] - order[b.priority] || b.count - a.count;
      });
    const totalPending = queues.reduce((sum, item) => sum + item.count, 0);
    const approvalCount = queues.filter((item) => item.label.includes("อนุมัติ")).reduce((sum, item) => sum + item.count, 0);
    const criticalCount = queues.filter((item) => item.priority === "critical").reduce((sum, item) => sum + item.count, 0);
    const slaWarningCount = queues.filter((item) => item.agingDays > 3).reduce((sum, item) => sum + item.count, 0);
    const expiringShelfLife = roleCode === "DEPOT" || roleCode === "CENTRAL_WAREHOUSE" || roleCode === "UNIT_WAREHOUSE" || roleCode === "USER_UNIT" ? 20 : 0;

    return {
      profile,
      asOfDate: "2026-06-15 08:30",
      kpis: [
        { label: "งานค้างทั้งหมด", value: totalPending, tone: kpiTone(totalPending), hint: "รวม queue ที่ผู้ใช้บทบาทนี้ต้องติดตาม" },
        { label: "รออนุมัติ", value: approvalCount, tone: kpiTone(approvalCount), hint: "ใบเบิก/ใบจ่าย/ใบส่งคืน/ใบสำรวจที่รออนุมัติ" },
        { label: "เกิน SLA/ใกล้เกิน", value: slaWarningCount, tone: kpiTone(slaWarningCount), hint: "งานอายุมากกว่า 3 วันขึ้นไป" },
        { label: "พัสดุใกล้ครบอายุ", value: expiringShelfLife, tone: expiringShelfLife ? "warning" : "normal", hint: "รายการใกล้ครบอายุการเก็บรักษาภายใน 6 เดือน" },
        { label: "วิกฤต", value: criticalCount, tone: criticalCount ? "critical" : "normal", hint: "งานปริมาณสูงหรือค้างเกิน 7 วัน" }
      ],
      queues,
      materialStatuses: materialStatusSummaries.filter((item) => item.roleCode === profile.roleCode),
      notificationRules: notificationRules.filter((rule) => rule.recipientRole === profile.roleCode || rule.recipientRole === "CENTRAL_WAREHOUSE"),
      news: newsBoard.filter((item) => item.targetRoles.includes(profile.roleCode))
    };
  }

  async getTodoQueueByCode(queueCode: string) {
    await delay(80);
    return todoQueues.find((queue) => queue.queueCode === queueCode);
  }

  async getTodoDocuments(queueCode: string) {
    await delay(160);
    const queue = todoQueues.find((item) => item.queueCode === queueCode);
    return queue ? buildTodoDocuments(queue) : [];
  }

  async getApprovalCenter(roleCode: TodoRoleCode) {
    await delay(200);
    return todoQueues
      .filter((queue) => queue.roleCode === roleCode && queue.label.includes("อนุมัติ"))
      .flatMap((queue) => buildTodoDocuments(queue).slice(0, 3))
      .sort((a, b) => b.agingDays - a.agingDays);
  }
}

export const catalogRepository = new MockCatalogRepository();
