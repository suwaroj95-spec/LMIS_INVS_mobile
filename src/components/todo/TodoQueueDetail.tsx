import type { TodoDocument, TodoPriority, TodoQueueItem } from "@/lib/types";

interface TodoQueueDetailProps {
  queue: TodoQueueItem;
  documents: TodoDocument[];
}

const priorityClass: Record<TodoPriority, string> = {
  normal: "bg-slate-100 text-slate-600",
  warning: "bg-amber-100 text-amber-700",
  critical: "bg-rose-100 text-rose-700"
};

const priorityLabel: Record<TodoPriority, string> = {
  normal: "ปกติ",
  warning: "เตือน",
  critical: "วิกฤต"
};

export function TodoQueueDetail({ queue, documents }: TodoQueueDetailProps) {
  return (
    <div className="space-y-4">
      <section className="rounded-lg bg-navy p-4 text-white shadow-glow">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-cyan">{queue.processGroup}</p>
        <h2 className="mt-2 text-2xl font-black leading-8">{queue.label}</h2>
        <div className="mt-4 grid grid-cols-3 gap-2 text-xs font-bold">
          <div className="rounded-lg bg-white/10 p-3">
            <p className="text-blue-100">งานค้าง</p>
            <p className="mt-1 text-xl text-white">{queue.count.toLocaleString("th-TH")}</p>
          </div>
          <div className="rounded-lg bg-white/10 p-3">
            <p className="text-blue-100">อายุงาน</p>
            <p className="mt-1 text-xl text-white">{queue.agingDays} วัน</p>
          </div>
          <div className="rounded-lg bg-white/10 p-3">
            <p className="text-blue-100">SLA</p>
            <p className="mt-1 text-xl text-white">{queue.slaDays ?? "-"} วัน</p>
          </div>
        </div>
      </section>

      <section className="rounded-lg bg-white p-3 shadow-sm">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">status: {queue.statusCode ?? "-"}</span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">route: {queue.route}</span>
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${priorityClass[queue.priority]}`}>{priorityLabel[queue.priority]}</span>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-black text-navy">รายการเอกสารตัวอย่าง</h3>
          <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-500">{documents.length} รายการ</span>
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          {documents.map((document) => (
            <article key={document.id} className="rounded-lg bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-air-force">{document.documentType}</p>
                  <h4 className="mt-1 text-base font-black text-navy">{document.documentNo}</h4>
                  <p className="mt-1 text-xs text-slate-500">{document.statusLabel}</p>
                </div>
                <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${priorityClass[document.priority]}`}>{priorityLabel[document.priority]}</span>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <dt className="text-slate-500">หน่วยขอ</dt>
                  <dd className="font-bold text-navy">{document.requesterUnit}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">หน่วยเจ้าของ</dt>
                  <dd className="font-bold text-navy">{document.ownerUnit}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">NSN</dt>
                  <dd className="font-bold text-navy">{document.nsn ?? "-"}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">ค้าง</dt>
                  <dd className="font-bold text-navy">{document.agingDays} วัน</dd>
                </div>
              </dl>
              <p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-600">{document.itemNameTh ?? "เอกสาร mock สำหรับสาธิต Queue Detail"}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

