import type { RoleProfile, TodoDashboardData, TodoQueueItem, TodoRoleCode } from "@/lib/types";

interface TodoDashboardProps {
  data: TodoDashboardData;
  roles: RoleProfile[];
  selectedRole: TodoRoleCode;
  onRoleChange: (roleCode: TodoRoleCode) => void;
  onOpenQueue: (queue: TodoQueueItem) => void;
  onOpenApproval: () => void;
  mode?: "dashboard" | "queues";
}

const toneClass = {
  normal: "bg-white text-navy border-slate-100",
  warning: "bg-amber-50 text-amber-800 border-amber-100",
  critical: "bg-rose-50 text-rose-700 border-rose-100"
};

const priorityBadge = {
  normal: "ปกติ",
  warning: "เตือน",
  critical: "วิกฤต"
};

const processGroups = (queues: TodoQueueItem[]) => Array.from(new Set(queues.map((queue) => queue.processGroup)));

export function TodoDashboard({ data, roles, selectedRole, onRoleChange, onOpenQueue, onOpenApproval, mode = "dashboard" }: TodoDashboardProps) {
  const groups = processGroups(data.queues);
  const queueTitle = mode === "queues" ? "Queue งานค้างทั้งหมด" : "งานค้างที่ต้องติดตาม";

  return (
    <div className="space-y-4">
      <section className="rounded-lg bg-navy p-4 text-white shadow-glow lg:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-cyan">INVS To Do Dashboard</p>
            <h2 className="mt-2 text-2xl font-black">{data.profile.roleName}</h2>
            <p className="mt-1 text-sm text-blue-100">{data.profile.unitCode} / {data.profile.permissionLevel}</p>
            <p className="mt-2 text-xs text-blue-100">ข้อมูล mock จาก TODOLIST knowledge อัปเดต {data.asOfDate}</p>
          </div>
          <label className="block lg:w-72">
            <span className="text-xs font-bold text-blue-100">จำลองบทบาท</span>
            <select
              value={selectedRole}
              onChange={(event) => onRoleChange(event.target.value as TodoRoleCode)}
              className="mt-2 min-h-12 w-full rounded-lg border border-white/20 bg-white px-3 text-sm font-bold text-navy outline-none"
            >
              {roles.map((role) => (
                <option key={role.roleCode} value={role.roleCode}>{role.roleName} - {role.unitCode}</option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {data.kpis.map((kpi) => (
          <div key={kpi.label} className={`rounded-lg border p-3 shadow-sm ${toneClass[kpi.tone]}`}>
            <p className="text-xs font-bold opacity-75">{kpi.label}</p>
            <p className="mt-2 text-2xl font-black">{kpi.value.toLocaleString("th-TH")}</p>
            <p className="mt-1 text-xs leading-5 opacity-75">{kpi.hint}</p>
          </div>
        ))}
      </section>

      {mode === "dashboard" ? (
        <section className="grid gap-3 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="rounded-lg bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-black text-navy">ศูนย์อนุมัติ</h3>
              <button type="button" onClick={onOpenApproval} className="rounded-full bg-navy px-3 py-2 text-xs font-bold text-white">
                เปิด Approval Center
              </button>
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-500">รวมรายการรออนุมัติทุกประเภท เช่น ใบเบิก ใบส่งคืน ใบจ่าย และใบสำรวจ เพื่อให้หัวหน้าหน่วยเห็นงานค้างในที่เดียว</p>
          </div>
          <div className="rounded-lg bg-cyan-50 p-4 shadow-sm">
            <h3 className="text-sm font-black text-navy">Process Group</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {groups.map((group) => (
                <span key={group} className="rounded-full bg-white px-3 py-1 text-xs font-bold text-air-force">{group}</span>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-black text-navy">{queueTitle}</h3>
          <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-500">{data.queues.length} queue</span>
        </div>
        <div className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
          {data.queues.map((queue) => (
            <button
              key={queue.id}
              type="button"
              onClick={() => onOpenQueue(queue)}
              className="rounded-lg bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-air-force">{queue.processGroup}</p>
                  <h4 className="mt-1 text-base font-black leading-6 text-navy">{queue.label}</h4>
                </div>
                <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${queue.priority === "critical" ? "bg-rose-100 text-rose-700" : queue.priority === "warning" ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-600"}`}>
                  {priorityBadge[queue.priority]}
                </span>
              </div>
              <div className="mt-4 flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-500">จำนวนงานค้าง</p>
                  <p className="text-3xl font-black text-navy">{queue.count.toLocaleString("th-TH")}</p>
                </div>
                <div className="text-right text-xs font-semibold text-slate-500">
                  <p>SLA {queue.slaDays ?? "-"} วัน</p>
                  <p>ค้าง {queue.agingDays} วัน</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="grid gap-3 lg:grid-cols-2">
        <div className="rounded-lg bg-white p-4 shadow-sm">
          <h3 className="text-sm font-black text-navy">สถานภาพพัสดุ</h3>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {data.materialStatuses.map((status) => (
              <div key={status.id} className="rounded-lg bg-slate-50 p-3">
                <p className="text-xs text-slate-500">{status.label}</p>
                <p className="mt-1 text-lg font-black text-navy">{status.count.toLocaleString("th-TH")}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <div className="rounded-lg bg-white p-4 shadow-sm">
            <h3 className="text-sm font-black text-navy">Notification Rules</h3>
            <div className="mt-3 space-y-2">
              {data.notificationRules.slice(0, 3).map((rule) => (
                <div key={rule.id} className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs font-bold text-air-force">{rule.templateCode}</p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">{rule.triggerCondition}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-lg bg-white p-4 shadow-sm">
            <h3 className="text-sm font-black text-navy">กระดานข่าว</h3>
            {data.news.map((news) => (
              <p key={news.id} className="mt-2 rounded-lg bg-cyan-50 p-3 text-sm font-semibold leading-6 text-navy">{news.message}</p>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

