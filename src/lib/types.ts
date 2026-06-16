export type SearchMode = "name" | "nsn" | "partNumber" | "srd";

export type DataSourceMode = "lmis" | "demo";

export type ControlFlag =
  | "LOT Control"
  | "พัสดุใช้คงรูป"
  | "ห้ามเบิกจ่าย"
  | "อาภรณ์ภัณฑ์"
  | "เครื่องวัด"
  | "ยุทธภัณฑ์"
  | "งดจ่าย"
  | "งดเบิก"
  | "งดรับ"
  | "เชื้อเพลิง"
  | "อาวุธ/กระสุน/วัตถุระเบิด"
  | "ควบคุม CAD/PAD"
  | "S/N Control";

export interface Material {
  id: string;
  inventoryItemId?: string;
  organizationId?: string;
  organizationCode?: string;
  organizationName?: string;
  structureId?: string;
  inventoryCode?: string;
  itemNameTh: string;
  itemNameEn: string;
  nsn: string;
  niin: string;
  fsc: string;
  fsg: string;
  partNumbers: string[];
  inc: string;
  errcd: string;
  status?: string;
  assetType: string;
  itemTypeId?: string;
  itemTypeCode?: string;
  itemTypeName?: string;
  categoryId?: string;
  categoryCode?: string;
  categoryName?: string;
  primaryUomCode?: string;
  unit: string;
  currency: string;
  standardCost?: number;
  quantityUnitPack: number;
  gpsc: string;
  unspsc: string;
  srdCode: string;
  srdName: string;
  warehouseOwner: string;
  numberingMethod: string;
  manufacturerCountry: string;
  countryCode?: string;
  tradeName: string;
  commonName: string;
  lotControlCode?: string;
  serialNumberControlCode?: string;
  eidControlCode?: string;
  applicationCode?: string;
  controlFlags: ControlFlag[];
  relatedNsns: string[];
  synonyms: string[];
  technicalSpecNo: string;
  specifications?: string;
  serviceLife?: string;
  shelfLife?: string;
  dodic?: string;
  toName?: string;
  toVol?: string;
  toChapter?: string;
  toFig?: string;
  mmac?: string;
  mainEquipmentEndDate?: string;
  isMainItem?: boolean;
  creationDate?: string;
  lastUpdateDate?: string;
  description: string;
}

export interface SearchFilters {
  fsc?: string;
  fsg?: string;
  srdCode?: string;
  errcd?: string;
  assetType?: string;
  structureId?: string;
  organizationCode?: string;
  itemTypeCode?: string;
  categoryCode?: string;
  countryCode?: string;
  controlFlags?: ControlFlag[];
}

export interface MaterialMatch {
  material: Material;
  score: number;
  reason: string;
}

export interface SearchResult {
  exactMatches: MaterialMatch[];
  similarMatches: MaterialMatch[];
  nsnCandidates: MaterialMatch[];
}

export type RequisitionStatus =
  | "ยังไม่ส่งอนุมัติ"
  | "รออนุมัติ"
  | "รออนุมัติชั้นที่ 1"
  | "รออนุมัติชั้นที่ 2"
  | "อนุมัติแล้ว"
  | "รอดำเนินการจ่าย"
  | "คลังรับเรื่อง"
  | "คลังดำเนินการ"
  | "จ่ายบางส่วน"
  | "ค้างจ่าย"
  | "จ่ายพัสดุแล้ว"
  | "รับพัสดุแล้ว"
  | "ปิดใบเบิก"
  | "ยกเลิกใบเบิก"
  | "ไม่อนุมัติ";

export type InvsAuthorizationStatus =
  | "INCOMPLETE"
  | "INPROCESS"
  | "APPROVED"
  | "CLOSED"
  | "CANCELLED"
  | "REJECTED";

export type InvsIssueType = "A" | "P" | "G" | "D";

export interface TimelineStep {
  label: string;
  status: "complete" | "current" | "pending" | "cancelled";
  date?: string;
  note?: string;
}

export interface Requisition {
  requisitionId: string;
  transactionSetId?: string;
  transactionId?: string;
  requisitionNo: string;
  issueSlipNumber?: string;
  nsn: string;
  itemNameTh: string;
  requestUnit: string;
  quantity: number;
  unit: string;
  createdDate: string;
  currentStatus: RequisitionStatus;
  authorizationStatus?: InvsAuthorizationStatus;
  transactionTypeLookupCode?: "ISSUE" | "DISPENSE" | "RECEIPT" | "RETURN" | string;
  issueType?: InvsIssueType;
  currentStep: number;
  organizationId?: string;
  organizationCode?: string;
  transferOrganizationId?: string;
  transferOrganizationCode?: string;
  secondaryInventoryName?: string;
  priorityTypeLookupCode?: string;
  priorityMeaning?: string;
  allocatedQuantity?: number;
  approvedQuantity?: number;
  dispensedQuantity?: number;
  backOrderQuantity?: number;
  unapprovedQuantity?: number;
  closedQuantity?: number;
  needByDate?: string;
  conditionCode?: string;
  gradeCode?: string;
  assetNumber?: string;
  vehicleNum?: string;
  lotNumber?: string;
  serialNumber?: string;
  projectCode?: string;
  referenceSlipNumber?: string;
  cancelReason?: string;
  closedReason?: string;
  warehouse: string;
  approver: string;
  timelineSteps: TimelineStep[];
}

export interface SearchHistoryItem {
  id: string;
  materialId: string;
  itemNameTh: string;
  nsn: string;
  searchedAt: string;
  requisitionFound: boolean;
}

export type TodoRoleCode = "DEPOT" | "CENTRAL_WAREHOUSE" | "UNIT_WAREHOUSE" | "USER_UNIT" | "WORKSHOP";

export type TodoPriority = "normal" | "warning" | "critical";

export interface RoleProfile {
  roleCode: TodoRoleCode;
  roleName: string;
  unitCode: string;
  supplyLine: string;
  permissionLevel: string;
}

export interface TodoQueueItem {
  id: string;
  queueCode: string;
  roleCode: TodoRoleCode;
  unitCode: string;
  processGroup: string;
  label: string;
  count: number;
  statusCode?: string;
  route: string;
  priority: TodoPriority;
  slaDays?: number;
  agingDays: number;
  updatedAt: string;
}

export interface TodoKpi {
  label: string;
  value: number;
  tone: TodoPriority;
  hint: string;
}

export interface MaterialStatusSummary {
  id: string;
  roleCode: TodoRoleCode;
  unitCode: string;
  conditionCode: string;
  label: string;
  count: number;
}

export interface TodoDocument {
  id: string;
  documentNo: string;
  documentType: string;
  queueCode: string;
  processGroup: string;
  statusCode: string;
  statusLabel: string;
  requesterUnit: string;
  ownerUnit: string;
  nsn?: string;
  itemNameTh?: string;
  createdAt: string;
  updatedAt: string;
  agingDays: number;
  priority: TodoPriority;
}

export interface NotificationRule {
  id: string;
  queueCode: string;
  triggerCondition: string;
  channel: "email" | "notification";
  recipientRole: TodoRoleCode;
  templateCode: string;
  enabled: boolean;
}

export interface NewsBoardItem {
  id: string;
  title: string;
  message: string;
  effectiveDate: string;
  targetRoles: TodoRoleCode[];
}

export interface TodoDashboardData {
  profile: RoleProfile;
  asOfDate: string;
  kpis: TodoKpi[];
  queues: TodoQueueItem[];
  materialStatuses: MaterialStatusSummary[];
  notificationRules: NotificationRule[];
  news: NewsBoardItem[];
}

export interface AuthenticatedUser {
  userId?: string;
  userName: string;
  email: string;
  employeeName: string;
  employeeNumber?: string;
  organizationId?: string;
  organizationCode?: string;
  organizationName?: string;
  departmentId?: string;
  departmentCode?: string;
  departmentName?: string;
  responsibilities: Array<{
    responsibilityId?: string;
    responsibilityName: string;
    applicationCode?: string;
    menuId?: string;
  }>;
  mode: DataSourceMode;
}
