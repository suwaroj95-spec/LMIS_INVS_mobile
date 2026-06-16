import type { SearchMode } from "@/lib/types";

interface SearchBarProps {
  query: string;
  mode: SearchMode;
  suggestions: string[];
  onQueryChange: (query: string) => void;
  onModeChange: (mode: SearchMode) => void;
  onSearch: () => void;
  onSuggestion: (value: string) => void;
}

const modes: Array<{ value: SearchMode; label: string }> = [
  { value: "name", label: "ชื่อพัสดุ" },
  { value: "nsn", label: "NSN" },
  { value: "partNumber", label: "Part No." },
  { value: "srd", label: "แบบบริภัณฑ์" }
];

export function SearchBar({ query, mode, suggestions, onQueryChange, onModeChange, onSearch, onSuggestion }: SearchBarProps) {
  const placeholder =
    mode === "nsn"
      ? "เช่น 5335357070100"
      : mode === "partNumber"
        ? "เช่น CV-028-050"
        : mode === "srd"
          ? "เช่น SRD-CIV-01, ระบบล้อ, งานโยธา"
          : "เช่น ฝาครอบ, ยางล้อ, ไส้กรอง, แบตเตอรี่";

  return (
    <section className="rounded-lg border border-slate-100 bg-white/95 p-4 shadow-[0_8px_24px_rgba(15,23,42,0.06)]">
      <div className="grid grid-cols-4 rounded-lg bg-slate-50 p-1">
        {modes.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => onModeChange(item.value)}
            className={`min-h-10 rounded-md px-2 text-xs font-bold transition ${mode === item.value ? "bg-navy text-white shadow-sm" : "text-slate-500"}`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="mt-4 flex gap-2">
        <input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") onSearch();
          }}
          placeholder={placeholder}
          className="min-h-12 min-w-0 flex-1 rounded-lg border border-slate-200 px-4 text-base outline-none ring-air-force/20 transition focus:border-air-force focus:ring-2"
        />
        <button type="button" onClick={onSearch} className="min-h-12 rounded-lg bg-air-force px-4 text-sm font-bold text-white shadow-sm">
          ค้นหา
        </button>
      </div>
      {suggestions.length ? (
        <div className="mobile-scrollbar mt-3 flex gap-2 overflow-x-auto">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => onSuggestion(suggestion)}
              className="whitespace-nowrap rounded-full bg-slate-50 px-3 py-2 text-xs font-semibold text-air-force ring-1 ring-slate-100"
            >
              {suggestion}
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
}
