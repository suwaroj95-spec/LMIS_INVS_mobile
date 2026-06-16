import type { ControlFlag, SearchFilters } from "@/lib/types";

interface FilterSheetProps {
  filters: SearchFilters;
  onChange: (filters: SearchFilters) => void;
}

const controlFlags: ControlFlag[] = ["LOT Control", "พัสดุใช้คงรูป", "ห้ามเบิกจ่าย", "ยุทธภัณฑ์", "งดจ่าย", "งดเบิก", "งดรับ", "เชื้อเพลิง", "S/N Control"];

export function FilterSheet({ filters, onChange }: FilterSheetProps) {
  const toggleFlag = (flag: ControlFlag) => {
    const current = filters.controlFlags ?? [];
    const next = current.includes(flag) ? current.filter((item) => item !== flag) : [...current, flag];
    onChange({ ...filters, controlFlags: next });
  };

  return (
    <details className="rounded-lg border border-slate-100 bg-white/92 shadow-sm">
      <summary className="cursor-pointer list-none px-4 py-3 text-sm font-bold text-navy">
        Filter เพิ่มเติม: FSC, FSG, SRD, คลัง/สายวิทยาการ, ประเภท, Control flags
      </summary>
      <div className="space-y-3 border-t border-slate-100 p-4">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          <input value={filters.fsc ?? ""} onChange={(event) => onChange({ ...filters, fsc: event.target.value })} placeholder="FSC" className="min-h-11 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-air-force" />
          <input value={filters.fsg ?? ""} onChange={(event) => onChange({ ...filters, fsg: event.target.value })} placeholder="FSG" className="min-h-11 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-air-force" />
          <input value={filters.srdCode ?? ""} onChange={(event) => onChange({ ...filters, srdCode: event.target.value.toUpperCase() })} placeholder="SRD" className="min-h-11 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-air-force" />
          <input value={filters.errcd ?? ""} onChange={(event) => onChange({ ...filters, errcd: event.target.value.toUpperCase() })} placeholder="ERRCD" className="min-h-11 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-air-force" />
          <input value={filters.structureId ?? ""} onChange={(event) => onChange({ ...filters, structureId: event.target.value })} placeholder="Structure ID" className="min-h-11 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-air-force" />
          <input value={filters.organizationCode ?? ""} onChange={(event) => onChange({ ...filters, organizationCode: event.target.value.toUpperCase() })} placeholder="Organization Code" className="min-h-11 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-air-force" />
          <input value={filters.itemTypeCode ?? ""} onChange={(event) => onChange({ ...filters, itemTypeCode: event.target.value.toUpperCase() })} placeholder="Item Type" className="min-h-11 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-air-force" />
          <input value={filters.categoryCode ?? ""} onChange={(event) => onChange({ ...filters, categoryCode: event.target.value.toUpperCase() })} placeholder="Category" className="min-h-11 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-air-force" />
          <input value={filters.countryCode ?? ""} onChange={(event) => onChange({ ...filters, countryCode: event.target.value.toUpperCase() })} placeholder="Country Code" className="min-h-11 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-air-force" />
          <select value={filters.assetType ?? ""} onChange={(event) => onChange({ ...filters, assetType: event.target.value || undefined })} className="min-h-11 rounded-lg border border-slate-200 px-3 text-sm">
            <option value="">Asset Type ทั้งหมด</option>
            <option value="ไม่ระบุ">ไม่ระบุ</option>
            <option value="บริภัณฑ์">บริภัณฑ์</option>
            <option value="สิ้นเปลือง">สิ้นเปลือง</option>
          </select>
        </div>
        <div className="flex flex-wrap gap-2">
          {controlFlags.map((flag) => {
            const active = filters.controlFlags?.includes(flag);
            return (
              <button
                key={flag}
                type="button"
                onClick={() => toggleFlag(flag)}
                className={`min-h-9 rounded-full px-3 text-xs font-semibold ${active ? "bg-navy text-white" : "bg-slate-100 text-slate-600"}`}
              >
                {flag}
              </button>
            );
          })}
        </div>
      </div>
    </details>
  );
}
