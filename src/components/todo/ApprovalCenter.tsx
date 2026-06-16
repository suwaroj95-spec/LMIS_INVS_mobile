import type { TodoDocument, TodoRoleCode } from "@/lib/types";

interface ApprovalCenterProps {
  roleCode: TodoRoleCode;
  documents: TodoDocument[];
}

export function ApprovalCenter({ roleCode, documents }: ApprovalCenterProps) {
  const critical = documents.filter((document) => document.priority === "critical").length;
  const warning = documents.filter((document) => document.priority === "warning").length;

  return (
    <div className="space-y-4">
      <section className="rounded-lg bg-navy p-4 text-white shadow-glow">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-cyan">Approval Center</p>
        <h2 className="mt-2 text-2xl font-black">งานรออนุมัติรวม</h2>
        <p className="mt-2 text-sm text-blue-100">บทบาท {roleCode} / รวมใบเบิก ใบส่งคืน ใบจ่าย ใบสำรวจ และ workflow ที่ต้องตัดสินใจ</p>
        <div className="mt-4 grid grid-cols-3 gap-2 text-xs font-bold">
          <div className="rounded-lg bg-white/10 p-3">
            <p className="text-blue-100">ทั้งหมด</p>
            <p className="mt-1 text-xl text-white">{documents.length}</p>
          </div>
          <div className="rounded-lg bg-white/10 p-3">
            <p className="text-blue-100">เตือน</p>
            <p className="mt-1 text-xl text-white">{warning}</p>
          </div>
          <div className="rounded-lg bg-white/10 p-3">
            <p className="text-blue-100">วิกฤต</p>
            <p className="mt-1 text-xl text-white">{critical}</p>
          </div>
        </div>
      </section>

      <section className="rounded-lg bg-cyan-50 p-3 text-sm leading-6 text-navy">
        หน้านี้เป็น mock read-only สำหรับรวมงานรออนุมัติ เมื่อเชื่อมระบบจริง action เช่น อนุมัติ ปฏิเสธ หรือส่งกลับแก้ไขควรเรียก audited command API แยกจาก endpoint อ่านข้อมูล
      </section>

      <div className="grid gap-3 lg:grid-cols-2">
        {documents.map((document) => (
          <article key={document.id} className="rounded-lg bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-air-force">{document.processGroup}</p>
                <h3 className="mt-1 text-base font-black text-navy">{document.documentNo}</h3>
                <p className="mt-1 text-xs text-slate-500">{document.statusLabel}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${document.priority === "critical" ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-700"}`}>
                {document.agingDays} วัน
              </span>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-2 text-xs">
              <div>
                <dt className="text-slate-500">หน่วยขอ</dt>
                <dd className="font-bold text-navy">{document.requesterUnit}</dd>
              </div>
              <div>
                <dt className="text-slate-500">หน่วยรับผิดชอบ</dt>
                <dd className="font-bold text-navy">{document.ownerUnit}</dd>
              </div>
              <div>
                <dt className="text-slate-500">สร้างเมื่อ</dt>
                <dd className="font-bold text-navy">{document.createdAt}</dd>
              </div>
              <div>
                <dt className="text-slate-500">สถานะ</dt>
                <dd className="font-bold text-navy">{document.statusCode}</dd>
              </div>
            </dl>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <button type="button" className="min-h-10 rounded-lg bg-navy text-xs font-bold text-white">ตรวจสอบ</button>
              <button type="button" className="min-h-10 rounded-lg bg-emerald-600 text-xs font-bold text-white">อนุมัติ</button>
              <button type="button" className="min-h-10 rounded-lg bg-white text-xs font-bold text-rose-700 shadow-sm">ส่งกลับ</button>
            </div>
          </article>
        ))}
      </div>

      {!documents.length ? (
        <section className="rounded-lg bg-white p-5 text-center shadow-sm">
          <h3 className="font-black text-navy">ไม่มีงานรออนุมัติ</h3>
          <p className="mt-2 text-sm text-slate-500">บทบาทนี้ยังไม่มี queue ที่มีคำว่าอนุมัติใน mock data</p>
        </section>
      ) : null}
    </div>
  );
}

