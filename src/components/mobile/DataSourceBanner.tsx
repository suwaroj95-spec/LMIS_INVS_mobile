import type { DataSourceMode } from "@/lib/types";

interface DataSourceBannerProps {
  mode: DataSourceMode;
  apiConfigured: boolean;
  compact?: boolean;
}

export function DataSourceBanner({ mode, apiConfigured, compact = false }: DataSourceBannerProps) {
  const message =
    mode === "lmis"
      ? "เชื่อมต่อ LMIS API แบบอ่านข้อมูลอย่างเดียว ไม่มีการเขียนกลับฐานข้อมูล"
      : apiConfigured
        ? "ใช้ข้อมูลตัวอย่างสำรองชั่วคราว หาก LMIS API ไม่พร้อมตอบกลับ"
        : "โหมดข้อมูลตัวอย่าง: ตั้งค่า NEXT_PUBLIC_LMIS_API_BASE_URL เมื่อต้องการเชื่อมต่อ LMIS API";

  const tone = mode === "lmis" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-amber-200 bg-amber-50 text-amber-800";

  return (
    <div className={`rounded-lg border px-3 py-2 text-xs font-semibold shadow-sm ${tone} ${compact ? "leading-5" : ""}`}>
      {message}
    </div>
  );
}
