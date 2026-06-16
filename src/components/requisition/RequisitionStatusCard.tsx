import type { Requisition } from "@/lib/types";
import { Timeline } from "./Timeline";

interface RequisitionStatusCardProps {
  requisition: Requisition;
}

export function RequisitionStatusCard({ requisition }: RequisitionStatusCardProps) {
  const cancelled = requisition.authorizationStatus === "CANCELLED" || requisition.currentStatus === "ยกเลิกใบเบิก";
  const issueTypeMeaning = {
    A: "จ่ายครบ",
    P: "จ่ายบางส่วน",
    G: "ค้างจ่าย",
    D: "ไม่อนุมัติบางส่วน"
  } as const;

  return (
    <article className="rounded-lg bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-slate-500">เลขที่ใบเบิก</p>
          <h3 className="text-lg font-bold text-navy">{requisition.requisitionNo}</h3>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${cancelled ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"}`}>
          {requisition.authorizationStatus ?? "พบใบเบิก"}
        </span>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm lg:grid-cols-3">
        <div>
          <dt className="text-xs text-slate-500">วันที่สร้าง</dt>
          <dd className="font-bold text-navy">{requisition.createdDate}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500">หน่วยที่เบิก</dt>
          <dd className="font-bold text-navy">{requisition.requestUnit}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500">จำนวน</dt>
          <dd className="font-bold text-navy">{requisition.quantity} {requisition.unit}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500">สถานะปัจจุบัน</dt>
          <dd className="font-bold text-air-force">{requisition.currentStatus}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500">Transaction Set</dt>
          <dd className="font-bold text-navy">{requisition.transactionSetId ?? "-"}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500">Transaction Type</dt>
          <dd className="font-bold text-navy">{requisition.transactionTypeLookupCode ?? "-"}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500">Priority</dt>
          <dd className="font-bold text-navy">{requisition.priorityMeaning ?? requisition.priorityTypeLookupCode ?? "-"}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500">ผู้อนุมัติ</dt>
          <dd className="font-bold text-navy">{requisition.approver}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500">คลัง</dt>
          <dd className="font-bold text-navy">{requisition.warehouse}</dd>
        </div>
      </dl>
      <div className="mt-4 rounded-lg border border-slate-100 bg-slate-50 p-3">
        <div className="flex flex-wrap gap-2 text-xs font-bold">
          <span className="rounded-full bg-white px-3 py-1 text-slate-700">Org: {requisition.organizationCode ?? "-"}</span>
          <span className="rounded-full bg-white px-3 py-1 text-slate-700">Transfer: {requisition.transferOrganizationCode ?? "-"}</span>
          <span className="rounded-full bg-white px-3 py-1 text-slate-700">Need by: {requisition.needByDate ?? "-"}</span>
          {requisition.issueType ? (
            <span className="rounded-full bg-sky-cyan px-3 py-1 text-air-force">
              {requisition.issueType}: {issueTypeMeaning[requisition.issueType]}
            </span>
          ) : null}
        </div>
        <dl className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-5">
          <div>
            <dt className="text-slate-500">จัดสรร</dt>
            <dd className="font-bold text-navy">{requisition.allocatedQuantity ?? "-"}</dd>
          </div>
          <div>
            <dt className="text-slate-500">อนุมัติ</dt>
            <dd className="font-bold text-navy">{requisition.approvedQuantity ?? "-"}</dd>
          </div>
          <div>
            <dt className="text-slate-500">จ่ายแล้ว</dt>
            <dd className="font-bold text-navy">{requisition.dispensedQuantity ?? "-"}</dd>
          </div>
          <div>
            <dt className="text-slate-500">ค้างจ่าย</dt>
            <dd className="font-bold text-navy">{requisition.backOrderQuantity ?? "-"}</dd>
          </div>
          <div>
            <dt className="text-slate-500">ไม่อนุมัติ</dt>
            <dd className="font-bold text-navy">{requisition.unapprovedQuantity ?? "-"}</dd>
          </div>
        </dl>
      </div>
      <div className="mt-5 rounded-lg bg-slate-50 p-3">
        <Timeline steps={requisition.timelineSteps} />
      </div>
    </article>
  );
}
