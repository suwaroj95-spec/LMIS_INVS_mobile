"use client";

import { useEffect, useMemo, useState } from "react";
import { FilterSheet } from "@/components/catalog/FilterSheet";
import { MaterialCard } from "@/components/catalog/MaterialCard";
import { NsnCandidateCard } from "@/components/catalog/NsnCandidateCard";
import { SearchBar } from "@/components/catalog/SearchBar";
import { ControlFlagChips } from "@/components/catalog/ControlFlagChips";
import { RequisitionStatusCard } from "@/components/requisition/RequisitionStatusCard";
import { ApprovalCenter } from "@/components/todo/ApprovalCenter";
import { TodoDashboard } from "@/components/todo/TodoDashboard";
import { TodoQueueDetail } from "@/components/todo/TodoQueueDetail";
import { AppShell } from "@/components/mobile/AppShell";
import type { AppView } from "@/components/mobile/BottomNav";
import { DataSourceBanner } from "@/components/mobile/DataSourceBanner";
import { EmptyState } from "@/components/mobile/EmptyState";
import { LoadingSkeleton } from "@/components/mobile/LoadingSkeleton";
import { materials } from "@/lib/mockData";
import { clearHistory, readHistory, saveHistoryItem } from "@/lib/localStorage";
import { RTAF_EMAIL_DOMAIN, isValidRtafEmailName, normalizeRtafEmailName } from "@/lib/lmisAuth";
import { catalogRepository, isLmisApiConfigured, loginWithRtafEmailName } from "@/lib/lmisRepository";
import { roleProfiles } from "@/lib/todoData";
import type {
  AuthenticatedUser,
  Material,
  MaterialMatch,
  Requisition,
  SearchFilters,
  SearchHistoryItem,
  SearchMode,
  SearchResult,
  TodoDashboardData,
  TodoDocument,
  TodoQueueItem,
  TodoRoleCode
} from "@/lib/types";

type Screen = "home" | "queueList" | "todoQueue" | "approval" | "search" | "detail" | "srdMaterials" | "requisition" | "history" | "profile";

const emptyResult: SearchResult = {
  exactMatches: [],
  similarMatches: [],
  nsnCandidates: []
};

const fieldRow = (label: string, value?: string | number | null) => (
  <div className="rounded-lg bg-slate-50 p-3">
    <p className="text-xs text-slate-500">{label}</p>
    <p className="mt-1 break-words text-sm font-bold text-navy">{value || "-"}</p>
  </div>
);

const titleByScreen: Record<Screen, string> = {
  home: "ภาพรวม",
  queueList: "คิวงานค้าง",
  todoQueue: "รายละเอียดคิวงาน",
  approval: "ศูนย์อนุมัติ",
  search: "ค้นหาพัสดุ",
  detail: "รายละเอียดพัสดุ",
  srdMaterials: "พัสดุในแบบบริภัณฑ์",
  requisition: "สถานะใบเบิก",
  history: "ประวัติการค้นหา",
  profile: "ข้อมูลผู้ใช้"
};

export default function Page() {
  const [authenticatedUser, setAuthenticatedUser] = useState<AuthenticatedUser | undefined>();
  const [rtafEmailName, setRtafEmailName] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [screen, setScreen] = useState<Screen>("home");
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<SearchMode>("name");
  const [filters, setFilters] = useState<SearchFilters>({});
  const [searchResult, setSearchResult] = useState<SearchResult>(emptyResult);
  const [selectedMaterial, setSelectedMaterial] = useState<Material | undefined>();
  const [srdMaterials, setSrdMaterials] = useState<Material[]>([]);
  const [candidates, setCandidates] = useState<MaterialMatch[]>([]);
  const [requisitions, setRequisitions] = useState<Requisition[]>([]);
  const [loading, setLoading] = useState(false);
  const [todoLoading, setTodoLoading] = useState(false);
  const [history, setHistory] = useState<SearchHistoryItem[]>([]);
  const [selectedRole, setSelectedRole] = useState<TodoRoleCode>("CENTRAL_WAREHOUSE");
  const [todoDashboard, setTodoDashboard] = useState<TodoDashboardData | undefined>();
  const [selectedTodoQueue, setSelectedTodoQueue] = useState<TodoQueueItem | undefined>();
  const [todoDocuments, setTodoDocuments] = useState<TodoDocument[]>([]);
  const [approvalDocuments, setApprovalDocuments] = useState<TodoDocument[]>([]);

  const apiConfigured = isLmisApiConfigured();
  const dataMode = authenticatedUser?.mode ?? "demo";

  useEffect(() => {
    setHistory(readHistory());
  }, []);

  useEffect(() => {
    if (!authenticatedUser) return;
    let active = true;
    setTodoLoading(true);
    catalogRepository
      .getTodoDashboard(selectedRole)
      .then((data) => {
        if (active) setTodoDashboard(data);
      })
      .finally(() => {
        if (active) setTodoLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authenticatedUser, selectedRole]);

  const activeView: AppView =
    screen === "profile"
      ? "profile"
      : screen === "approval"
        ? "approval"
        : screen === "queueList" || screen === "todoQueue"
          ? "queues"
          : screen === "search" || screen === "detail" || screen === "srdMaterials" || screen === "requisition"
            ? "search"
            : "home";

  const suggestions = useMemo(() => {
    if (!query.trim()) {
      if (mode === "srd") {
        return ["SRD-CIV-01", "SRD-AIR-02", "SRD-ENG-01", "SRD-ELE-03"];
      }
      return ["ฝาครอบ", "ยางล้อ", "ไส้กรอง", "แบตเตอรี่"];
    }

    const normalized = query.trim().toLowerCase();
    return materials
      .filter((material) =>
        [material.itemNameTh, material.nsn, material.commonName, material.srdCode, material.srdName, ...material.synonyms, ...material.partNumbers]
          .join(" ")
          .toLowerCase()
          .includes(normalized)
      )
      .slice(0, 5)
      .map((material) => (mode === "nsn" ? material.nsn : mode === "partNumber" ? material.partNumbers[0] : mode === "srd" ? material.srdCode : material.itemNameTh))
      .filter((value, index, list) => list.indexOf(value) === index);
  }, [mode, query]);

  const navigate = (view: AppView) => {
    if (view === "home") setScreen("home");
    if (view === "queues") setScreen("queueList");
    if (view === "approval") {
      setScreen("approval");
      setTodoLoading(true);
      void catalogRepository
        .getApprovalCenter(selectedRole)
        .then(setApprovalDocuments)
        .finally(() => setTodoLoading(false));
    }
    if (view === "search") setScreen("search");
    if (view === "profile") setScreen("profile");
  };

  const handleLogin = async () => {
    const emailName = normalizeRtafEmailName(rtafEmailName);
    if (!emailName || !isValidRtafEmailName(emailName)) {
      setLoginError("กรุณากรอกเฉพาะชื่ออีเมล ทอ. เช่น somchai ไม่ต้องใส่ @rtaf.mi.th");
      return;
    }

    setLoginLoading(true);
    setLoginError("");
    try {
      const user = await loginWithRtafEmailName(emailName);
      setAuthenticatedUser(user);
      setRtafEmailName(emailName);
      setScreen("home");
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : "ไม่สามารถเข้าสู่ระบบ LMIS ได้");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSelectMaterial = async (material: Material) => {
    setLoading(true);
    setSelectedMaterial(material);
    setCandidates(await catalogRepository.getNsnCandidates(material.id));
    setLoading(false);
    setScreen("detail");
  };

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    const result = await catalogRepository.searchMaterials(query, filters, mode);
    setSearchResult(result);
    setLoading(false);

    if (result.exactMatches.length === 1) {
      await handleSelectMaterial(result.exactMatches[0].material);
    } else {
      setScreen("search");
    }
  };

  const handleCheckRequisition = async (material = selectedMaterial) => {
    if (!material) return;
    setLoading(true);
    const found = await catalogRepository.getRequisitionStatusByNsn(material.nsn);
    setRequisitions(found);
    const historyItem: SearchHistoryItem = {
      id: `${material.nsn}-${Date.now()}`,
      materialId: material.id,
      itemNameTh: material.itemNameTh,
      nsn: material.nsn,
      searchedAt: new Date().toLocaleString("th-TH"),
      requisitionFound: found.length > 0
    };
    saveHistoryItem(historyItem);
    setHistory(readHistory());
    setLoading(false);
    setScreen("requisition");
  };

  const handleOpenSrdMaterials = async (material = selectedMaterial) => {
    if (!material) return;
    setLoading(true);
    const found = await catalogRepository.getMaterialsBySrd(material.srdCode);
    setSrdMaterials(found);
    setLoading(false);
    setScreen("srdMaterials");
  };

  const handleOpenTodoQueue = async (queue: TodoQueueItem) => {
    setSelectedTodoQueue(queue);
    setTodoLoading(true);
    const documents = await catalogRepository.getTodoDocuments(queue.queueCode);
    setTodoDocuments(documents);
    setTodoLoading(false);
    setScreen("todoQueue");
  };

  const handleOpenApprovalCenter = async () => {
    setTodoLoading(true);
    const documents = await catalogRepository.getApprovalCenter(selectedRole);
    setApprovalDocuments(documents);
    setTodoLoading(false);
    setScreen("approval");
  };

  const handleRoleChange = (roleCode: TodoRoleCode) => {
    setSelectedRole(roleCode);
    setSelectedTodoQueue(undefined);
    setTodoDocuments([]);
    setApprovalDocuments([]);
    setScreen("home");
  };

  const handleOpenHistoryItem = async (item: SearchHistoryItem) => {
    const material = await catalogRepository.getMaterialById(item.materialId);
    if (!material) return;
    setSelectedMaterial(material);
    setCandidates(await catalogRepository.getNsnCandidates(material.id));
    await handleCheckRequisition(material);
  };

  const handleClearSearchHistory = () => {
    clearHistory();
    setHistory([]);
  };

  if (!authenticatedUser) {
    const emailName = normalizeRtafEmailName(rtafEmailName);

    return (
      <main className="grid min-h-screen place-items-center px-4 py-8">
        <section className="w-full max-w-md animate-slide-up rounded-lg bg-white p-5 shadow-glow lg:max-w-lg">
          <div className="rounded-lg bg-navy p-5 text-white">
            <div className="flex items-center justify-between gap-4">
              <div className="grid h-14 w-14 place-items-center rounded-lg bg-cyan-300/15 text-lg font-black text-sky-cyan">LMIS</div>
              <span className="rounded-full bg-cyan-300 px-3 py-1 text-xs font-black text-navy">
                {apiConfigured ? "LMIS API" : "โหมดตัวอย่าง"}
              </span>
            </div>
            <h1 className="mt-5 text-2xl font-black leading-tight">LMIS INVS Mobile</h1>
            <p className="mt-2 text-sm leading-6 text-blue-100">ค้นหาพัสดุ ตรวจสอบหมายเลขพัสดุ และติดตามสถานะใบเบิกสำหรับผู้ใช้งาน ทอ.</p>
          </div>

          <div className="mt-5 space-y-3">
            <DataSourceBanner mode="demo" apiConfigured={apiConfigured} compact />
            <label className="block">
              <span className="text-sm font-bold text-navy">ชื่ออีเมล ทอ.</span>
              <div className="mt-2 flex min-h-12 overflow-hidden rounded-lg border border-slate-200 bg-white ring-cyan-300 focus-within:ring-2">
                <input
                  value={rtafEmailName}
                  onChange={(event) => setRtafEmailName(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") void handleLogin();
                  }}
                  placeholder="เช่น somchai"
                  className="min-w-0 flex-1 px-4 outline-none"
                />
                <span className="grid place-items-center border-l border-slate-200 bg-slate-50 px-3 text-sm font-bold text-slate-500">
                  @{RTAF_EMAIL_DOMAIN}
                </span>
              </div>
            </label>
            {emailName ? <p className="text-xs font-semibold text-slate-500">ระบบจะตรวจสอบเป็น {emailName}@{RTAF_EMAIL_DOMAIN}</p> : null}
            {loginError ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700">{loginError}</p> : null}
            <button
              type="button"
              onClick={() => void handleLogin()}
              disabled={loginLoading}
              className="min-h-12 w-full rounded-lg bg-air-force text-base font-black text-white disabled:cursor-wait disabled:opacity-70"
            >
              {loginLoading ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <AppShell
      active={activeView}
      title={titleByScreen[screen]}
      subtitle="LMIS INVS Mobile"
      onNavigate={navigate}
      onBack={
        screen === "detail" || screen === "srdMaterials" || screen === "requisition" || screen === "todoQueue" || screen === "approval"
          ? () => setScreen(screen === "requisition" || screen === "srdMaterials" ? "detail" : screen === "todoQueue" ? "queueList" : screen === "approval" ? "home" : "search")
          : undefined
      }
    >
      {screen === "home" ? (
        <div className="space-y-4">
          {todoLoading && !todoDashboard ? <LoadingSkeleton /> : todoDashboard ? (
            <TodoDashboard
              data={todoDashboard}
              roles={roleProfiles}
              selectedRole={selectedRole}
              onRoleChange={handleRoleChange}
              onOpenQueue={handleOpenTodoQueue}
              onOpenApproval={handleOpenApprovalCenter}
            />
          ) : null}
          <HomeView
            mode={dataMode}
            apiConfigured={apiConfigured}
            onSearchName={() => { setMode("name"); setScreen("search"); }}
            onSearchNsn={() => { setMode("nsn"); setScreen("search"); }}
            onHistory={() => { setHistory(readHistory()); setScreen("history"); }}
          />
        </div>
      ) : null}

      {screen === "queueList" ? (
        <div className="space-y-4">
          <DataSourceBanner mode={dataMode} apiConfigured={apiConfigured} />
          {todoLoading && !todoDashboard ? <LoadingSkeleton /> : todoDashboard ? (
            <TodoDashboard
              data={todoDashboard}
              roles={roleProfiles}
              selectedRole={selectedRole}
              onRoleChange={handleRoleChange}
              onOpenQueue={handleOpenTodoQueue}
              onOpenApproval={handleOpenApprovalCenter}
              mode="queues"
            />
          ) : null}
        </div>
      ) : null}

      {screen === "todoQueue" && selectedTodoQueue ? (
        todoLoading ? <LoadingSkeleton /> : <TodoQueueDetail queue={selectedTodoQueue} documents={todoDocuments} />
      ) : null}

      {screen === "approval" ? (
        todoLoading ? <LoadingSkeleton /> : <ApprovalCenter roleCode={selectedRole} documents={approvalDocuments} />
      ) : null}

      {screen === "search" ? (
        <div className="space-y-4">
          <DataSourceBanner mode={dataMode} apiConfigured={apiConfigured} />
          <SearchBar
            query={query}
            mode={mode}
            suggestions={suggestions}
            onQueryChange={setQuery}
            onModeChange={setMode}
            onSearch={handleSearch}
            onSuggestion={(value) => {
              setQuery(value);
              void catalogRepository.searchMaterials(value, filters, mode).then(setSearchResult);
            }}
          />
          <FilterSheet filters={filters} onChange={setFilters} />
          {loading ? <LoadingSkeleton /> : <SearchResults result={searchResult} mode={mode} onSelect={handleSelectMaterial} />}
        </div>
      ) : null}

      {screen === "detail" && selectedMaterial ? (
        <MaterialDetailView
          material={selectedMaterial}
          candidates={candidates}
          loading={loading}
          onSelectCandidate={handleSelectMaterial}
          onCheckRequisition={() => handleCheckRequisition()}
          onOpenSrdMaterials={() => handleOpenSrdMaterials()}
          onSaveHistory={() => {
            saveHistoryItem({
              id: `${selectedMaterial.nsn}-${Date.now()}`,
              materialId: selectedMaterial.id,
              itemNameTh: selectedMaterial.itemNameTh,
              nsn: selectedMaterial.nsn,
              searchedAt: new Date().toLocaleString("th-TH"),
              requisitionFound: false
            });
            setHistory(readHistory());
          }}
          onNewSearch={() => {
            setQuery("");
            setSearchResult(emptyResult);
            setScreen("search");
          }}
        />
      ) : null}

      {screen === "srdMaterials" && selectedMaterial ? (
        <SrdMaterialsView
          sourceMaterial={selectedMaterial}
          materials={srdMaterials}
          loading={loading}
          onSelect={handleSelectMaterial}
        />
      ) : null}

      {screen === "requisition" && selectedMaterial ? (
        <RequisitionView material={selectedMaterial} requisitions={requisitions} loading={loading} onNewSearch={() => setScreen("search")} onSimilar={() => setScreen("detail")} />
      ) : null}

      {screen === "history" ? (
        <HistoryView
          mode={dataMode}
          apiConfigured={apiConfigured}
          history={history}
          onOpen={handleOpenHistoryItem}
          onClear={handleClearSearchHistory}
        />
      ) : null}

      {screen === "profile" ? (
        <ProfileView
          user={authenticatedUser}
          apiConfigured={apiConfigured}
          onLogout={() => {
            setAuthenticatedUser(undefined);
            setTodoDashboard(undefined);
            setSelectedTodoQueue(undefined);
            setTodoDocuments([]);
            setApprovalDocuments([]);
          }}
        />
      ) : null}
    </AppShell>
  );
}

function HomeView({
  mode,
  apiConfigured,
  onSearchName,
  onSearchNsn,
  onHistory
}: {
  mode: "lmis" | "demo";
  apiConfigured: boolean;
  onSearchName: () => void;
  onSearchNsn: () => void;
  onHistory: () => void;
}) {
  return (
    <div className="space-y-4">
      <DataSourceBanner mode={mode} apiConfigured={apiConfigured} />
      <section className="rounded-lg bg-navy p-5 text-white shadow-glow lg:p-6">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-cyan">INVS / Supply Catalog</p>
        <h2 className="mt-3 text-2xl font-black leading-tight">ระบบค้นหาพัสดุ</h2>
        <p className="mt-2 text-sm leading-6 text-blue-100">ค้นหาพัสดุ ตรวจสอบหมายเลขพัสดุ และติดตามสถานะใบเบิกจากข้อมูล LMIS แบบอ่านอย่างเดียว</p>
        <button type="button" onClick={onSearchName} className="mt-5 min-h-12 w-full rounded-lg bg-sky-cyan text-sm font-black text-navy">
          เริ่มค้นหาพัสดุ
        </button>
      </section>
      <section className="grid grid-cols-3 gap-3 lg:grid-cols-3">
        <button type="button" onClick={onSearchName} className="rounded-lg bg-white p-3 text-left shadow-sm">
          <span className="text-lg">⌕</span>
          <p className="mt-2 text-xs font-bold text-navy">ค้นหาชื่อพัสดุ</p>
        </button>
        <button type="button" onClick={onSearchNsn} className="rounded-lg bg-white p-3 text-left shadow-sm">
          <span className="text-lg">#</span>
          <p className="mt-2 text-xs font-bold text-navy">ค้นหา NSN</p>
        </button>
        <button type="button" onClick={onHistory} className="rounded-lg bg-white p-3 text-left shadow-sm">
          <span className="text-lg">◷</span>
          <p className="mt-2 text-xs font-bold text-navy">ประวัติการค้นหา</p>
        </button>
      </section>
      <section className="rounded-lg bg-white p-4 shadow-sm">
        <h3 className="font-bold text-navy">เหมาะกับการใช้งานบนมือถือ</h3>
        <p className="mt-2 text-sm leading-6 text-slate-500">ปรับรูปแบบจาก LMIS Web เดิมให้ค้นหาและเปิดรายละเอียดด้วยนิ้วแตะได้เร็วขึ้น โดยยังคงความหมายของข้อมูลพัสดุและใบเบิกจากระบบเดิม</p>
      </section>
    </div>
  );
}

function SearchResults({ result, mode, onSelect }: { result: SearchResult; mode: SearchMode; onSelect: (material: Material) => void }) {
  const allMatches = result.exactMatches.length ? result.exactMatches : result.similarMatches;

  if (!allMatches.length) {
    return (
      <EmptyState
        title={mode === "srd" ? "ไม่พบพัสดุในแบบบริภัณฑ์นี้" : "ไม่พบรายการพัสดุที่ตรงกัน"}
        description={mode === "srd" ? "ลองพิมพ์รหัส SRD เช่น SRD-CIV-01 หรือชื่อแบบบริภัณฑ์ เช่น งานโยธา, ระบบล้อ" : "ลองพิมพ์ชื่อบางส่วน หมายเลข NSN หรือ Part Number เช่น ฝาครอบ, 5335357070100, CV-028-050"}
      />
    );
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-black text-navy">
          {mode === "srd" ? "พัสดุในแบบบริภัณฑ์" : result.exactMatches.length ? "รายการที่ตรงกัน" : "รายการที่ใกล้เคียง"}
        </h2>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-500">{allMatches.length} รายการ</span>
      </div>
      <div className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
        {allMatches.map((match) => (
          <MaterialCard key={match.material.id} match={match} onSelect={() => onSelect(match.material)} />
        ))}
      </div>
    </section>
  );
}

function MaterialDetailView({
  material,
  candidates,
  loading,
  onSelectCandidate,
  onCheckRequisition,
  onOpenSrdMaterials,
  onSaveHistory,
  onNewSearch
}: {
  material: Material;
  candidates: MaterialMatch[];
  loading: boolean;
  onSelectCandidate: (material: Material) => void;
  onCheckRequisition: () => void;
  onOpenSrdMaterials: () => void;
  onSaveHistory: () => void;
  onNewSearch: () => void;
}) {
  return (
    <div className="space-y-4">
      <section className="rounded-lg bg-navy p-4 text-white shadow-glow">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-xl font-black leading-7">{material.itemNameTh}</h2>
            <p className="mt-2 text-sm font-semibold text-blue-100">NSN หลัก {material.nsn}</p>
          </div>
          <div className="flex shrink-0 flex-col gap-2">
            <span className="rounded-full bg-cyan-300 px-3 py-1 text-xs font-black text-navy">{material.errcd}</span>
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white">{material.assetType}</span>
          </div>
        </div>
      </section>

      <DetailSection title="ข้อมูลทั่วไป">
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
          {fieldRow("รหัสพัสดุ", material.inventoryCode ?? material.nsn)}
          {fieldRow("NSN", material.nsn)}
          {fieldRow("รหัสรายการพัสดุ", material.inventoryItemId)}
          {fieldRow("NIIN", material.niin)}
          {fieldRow("FSC", material.fsc)}
          {fieldRow("FSG", material.fsg)}
          {fieldRow("หมายเลขชิ้นส่วน", material.partNumbers.join(", "))}
          {fieldRow("INC", material.inc)}
          {fieldRow("หน่วยนับ", material.unit)}
          {fieldRow("สกุลเงิน", material.currency)}
          {fieldRow("ราคามาตรฐาน", material.standardCost ? `${material.standardCost.toLocaleString("th-TH")} ${material.currency.split(":")[0].trim()}` : undefined)}
          {fieldRow("จำนวนต่อหน่วยบรรจุ", material.quantityUnitPack)}
          {fieldRow("GPSC", material.gpsc)}
          {fieldRow("UNSPSC", material.unspsc)}
          {fieldRow("เอกสารคุณลักษณะ", material.technicalSpecNo)}
          {fieldRow("อายุใช้งาน", material.serviceLife)}
          {fieldRow("อายุจัดเก็บ", material.shelfLife)}
        </div>
      </DetailSection>

      <DetailSection title="ข้อมูลหลักจาก LMIS">
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
          {fieldRow("รหัสหน่วยงาน", material.organizationId)}
          {fieldRow("รหัสคลัง/หน่วย", material.organizationCode)}
          {fieldRow("ชื่อคลัง/หน่วย", material.organizationName)}
          {fieldRow("รหัสโครงสร้าง", material.structureId)}
          {fieldRow("ประเภทพัสดุ", [material.itemTypeCode, material.itemTypeName].filter(Boolean).join(" : "))}
          {fieldRow("หมวดพัสดุ", [material.categoryCode, material.categoryName].filter(Boolean).join(" : "))}
          {fieldRow("หน่วยนับหลัก", material.primaryUomCode)}
          {fieldRow("สถานะ", material.status)}
          {fieldRow("รหัสประเทศ", material.countryCode)}
          {fieldRow("รหัสควบคุม Lot", material.lotControlCode)}
          {fieldRow("รหัสควบคุม Serial", material.serialNumberControlCode)}
          {fieldRow("รหัสควบคุม EID", material.eidControlCode)}
          {fieldRow("รหัสระบบงาน", material.applicationCode)}
          {fieldRow("วันที่สร้าง", material.creationDate)}
          {fieldRow("วันที่ปรับปรุงล่าสุด", material.lastUpdateDate)}
          <div className="lg:col-span-3">{fieldRow("คุณลักษณะ/รายละเอียด", material.specifications)}</div>
        </div>
      </DetailSection>

      <DetailSection title="สายวิทยาการและข้อมูลประกอบ">
        <div className="grid grid-cols-1 gap-2">
          {fieldRow("สายวิทยาการ/เจ้าของคลัง", material.warehouseOwner)}
          {fieldRow("วิธีกำหนดหมายเลข", material.numberingMethod)}
          {fieldRow("ประเทศผู้ผลิต", material.manufacturerCountry)}
          {fieldRow("ชื่อทางการค้า", material.tradeName)}
          {fieldRow("ชื่อสามัญ", material.commonName)}
        </div>
      </DetailSection>

      <DetailSection title="รหัสควบคุมพัสดุ">
        <ControlFlagChips flags={material.controlFlags} />
      </DetailSection>

      <DetailSection title="แบบบริภัณฑ์หลัก">
        <div className="grid grid-cols-1 gap-2">
          {fieldRow("SRD", material.srdCode)}
          {fieldRow("ชื่อแบบบริภัณฑ์หลัก", material.srdName)}
          {fieldRow("วันสิ้นสุดการใช้งาน", material.mainEquipmentEndDate)}
          {fieldRow("เป็นรายการหลัก", material.isMainItem ? "ใช่" : "ไม่ใช่")}
          {fieldRow("DODIC", material.dodic)}
          {fieldRow("T.O. Name / Vol / Chapter / Fig", [material.toName, material.toVol, material.toChapter, material.toFig].filter(Boolean).join(" / "))}
          {fieldRow("MMAC", material.mmac)}
          {fieldRow("รายละเอียดเพิ่มเติม", material.description)}
        </div>
        <button
          type="button"
          onClick={onOpenSrdMaterials}
          className="mt-3 min-h-12 w-full rounded-lg bg-sky-cyan text-sm font-black text-navy"
        >
          ดูพัสดุทั้งหมดในแบบบริภัณฑ์นี้
        </button>
      </DetailSection>

      <DetailSection title="หมายเลขพัสดุใกล้เคียง">
        {loading ? <LoadingSkeleton /> : candidates.length ? (
          <div className="space-y-2">
            {candidates.map((candidate) => (
              <NsnCandidateCard key={candidate.material.id} match={candidate} onSelect={() => onSelectCandidate(candidate.material)} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">ยังไม่พบหมายเลขพัสดุใกล้เคียงในชุดข้อมูลปัจจุบัน</p>
        )}
      </DetailSection>

      <div className="grid grid-cols-1 gap-2 lg:grid-cols-3">
        <button type="button" onClick={onCheckRequisition} className="min-h-12 rounded-lg bg-air-force text-sm font-black text-white">
          ตรวจสอบใบเบิก
        </button>
        <button type="button" onClick={onSaveHistory} className="min-h-12 rounded-lg bg-white text-sm font-black text-navy shadow-sm">
          บันทึกในประวัติ
        </button>
        <button type="button" onClick={onNewSearch} className="min-h-12 rounded-lg border border-slate-200 bg-white text-sm font-black text-slate-600">
          ค้นหาใหม่
        </button>
      </div>
    </div>
  );
}

function SrdMaterialsView({
  sourceMaterial,
  materials,
  loading,
  onSelect
}: {
  sourceMaterial: Material;
  materials: Material[];
  loading: boolean;
  onSelect: (material: Material) => void;
}) {
  if (loading) return <LoadingSkeleton />;

  return (
    <div className="space-y-4">
      <section className="rounded-lg bg-navy p-4 text-white shadow-glow">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-cyan">SRD / แบบบริภัณฑ์หลัก</p>
        <h2 className="mt-2 text-2xl font-black">{sourceMaterial.srdCode}</h2>
        <p className="mt-2 text-sm leading-6 text-blue-100">{sourceMaterial.srdName}</p>
        <div className="mt-4 grid grid-cols-2 gap-2 text-xs font-bold lg:max-w-xl">
          <div className="rounded-lg bg-white/10 p-3">
            <p className="text-blue-100">จำนวนพัสดุ</p>
            <p className="mt-1 text-lg text-white">{materials.length} รายการ</p>
          </div>
          <div className="rounded-lg bg-white/10 p-3">
            <p className="text-blue-100">อ้างอิงจาก</p>
            <p className="mt-1 truncate text-sm text-white">{sourceMaterial.itemNameTh}</p>
          </div>
        </div>
      </section>

      <section className="rounded-lg bg-cyan-50 p-3 text-sm leading-6 text-navy">
        รายการนี้ค้นจากรหัสแบบบริภัณฑ์หลัก (SRD) เพื่อแสดงพัสดุที่อยู่ภายใต้แบบบริภัณฑ์เดียวกัน
      </section>

      {materials.length ? (
        <div className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
          {materials.map((material) => (
            <button
              key={material.id}
              type="button"
              onClick={() => onSelect(material)}
              className="w-full animate-slide-up rounded-lg bg-white p-4 text-left shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-base font-black leading-6 text-navy">{material.itemNameTh}</p>
                  <p className="mt-1 text-xs font-semibold text-slate-500">NSN {material.nsn}</p>
                </div>
                <span className="shrink-0 rounded-full bg-cyan-50 px-3 py-1 text-xs font-bold text-air-force">{material.errcd}</span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-semibold">
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">FSC {material.fsc}</span>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">FSG {material.fsg}</span>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">{material.unit}</span>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">{material.assetType}</span>
              </div>
              <p className="mt-3 text-xs leading-5 text-slate-500">{material.description}</p>
            </button>
          ))}
        </div>
      ) : (
        <EmptyState
          title="ไม่พบพัสดุใน SRD นี้"
          description="ยังไม่พบรายการอื่นที่ใช้รหัสแบบบริภัณฑ์หลักเดียวกันในชุดข้อมูลปัจจุบัน"
        />
      )}
    </div>
  );
}

function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg bg-white p-4 shadow-sm">
      <h3 className="mb-3 text-sm font-black text-navy">{title}</h3>
      {children}
    </section>
  );
}

function RequisitionView({ material, requisitions, loading, onNewSearch, onSimilar }: { material: Material; requisitions: Requisition[]; loading: boolean; onNewSearch: () => void; onSimilar: () => void }) {
  if (loading) return <LoadingSkeleton />;

  if (!requisitions.length) {
    return (
      <div className="space-y-4">
        <section className="rounded-lg bg-white p-4 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs text-slate-500">NSN {material.nsn}</p>
              <h2 className="text-lg font-black text-navy">{material.itemNameTh}</h2>
            </div>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700">ยังไม่พบใบเบิก</span>
          </div>
        </section>
        <EmptyState
          title="ยังไม่พบใบเบิก"
          description="ตรวจสอบชื่อพัสดุ หมายเลขพัสดุ หรือ Part Number อีกครั้ง"
        />
        <div className="grid grid-cols-2 gap-2 lg:max-w-lg">
          <button type="button" onClick={onNewSearch} className="min-h-12 rounded-lg bg-navy text-sm font-bold text-white">ค้นหาใหม่</button>
          <button type="button" onClick={onSimilar} className="min-h-12 rounded-lg bg-white text-sm font-bold text-navy shadow-sm">ดูหมายเลขใกล้เคียง</button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <section className="rounded-lg bg-white p-4 shadow-sm lg:col-span-2">
        <p className="text-xs text-slate-500">NSN {material.nsn}</p>
        <h2 className="text-lg font-black text-navy">{material.itemNameTh}</h2>
      </section>
      {requisitions.map((requisition) => (
        <RequisitionStatusCard key={requisition.requisitionId} requisition={requisition} />
      ))}
    </div>
  );
}

function HistoryView({
  mode,
  apiConfigured,
  history,
  onOpen,
  onClear
}: {
  mode: "lmis" | "demo";
  apiConfigured: boolean;
  history: SearchHistoryItem[];
  onOpen: (item: SearchHistoryItem) => void;
  onClear: () => void;
}) {
  return (
    <div className="space-y-4">
      <DataSourceBanner mode={mode} apiConfigured={apiConfigured} />
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-black text-navy">ประวัติในเครื่องนี้</h2>
        <button type="button" onClick={onClear} className="rounded-full bg-white px-3 py-2 text-xs font-bold text-rose-600 shadow-sm">
          ล้างประวัติ
        </button>
      </div>
      {history.length ? (
        <div className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
          {history.map((item) => (
            <button key={item.id} type="button" onClick={() => onOpen(item)} className="w-full rounded-lg bg-white p-4 text-left shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-black text-navy">{item.itemNameTh}</p>
                  <p className="mt-1 text-xs text-slate-500">NSN {item.nsn}</p>
                  <p className="mt-1 text-xs text-slate-400">{item.searchedAt}</p>
                </div>
                <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${item.requisitionFound ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                  {item.requisitionFound ? "พบใบเบิก" : "ไม่พบใบเบิก"}
                </span>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <EmptyState title="ยังไม่มีประวัติ" description="เมื่อกดตรวจสอบใบเบิก ระบบจะบันทึกชื่อพัสดุ NSN เวลา และผลการค้นหาไว้ในเครื่องนี้" />
      )}
    </div>
  );
}

function ProfileView({ user, apiConfigured, onLogout }: { user: AuthenticatedUser; apiConfigured: boolean; onLogout: () => void }) {
  const responsibilitySummary = user.responsibilities.length ? user.responsibilities.map((item) => item.responsibilityName).join(", ") : "อ่านข้อมูล INVS";

  return (
    <div className="space-y-4 lg:grid lg:grid-cols-[360px_1fr] lg:gap-4 lg:space-y-0">
      <section className="rounded-lg bg-navy p-5 text-white shadow-glow">
        <div className="grid h-16 w-16 place-items-center rounded-lg bg-cyan-300/15 text-xl font-black text-sky-cyan">RT</div>
        <h2 className="mt-4 text-xl font-black">{user.employeeName}</h2>
        <p className="mt-1 text-sm text-blue-100">{user.organizationName || "กองทัพอากาศ"} / LMIS INVS Mobile</p>
        <button type="button" onClick={onLogout} className="mt-5 hidden min-h-12 w-full rounded-lg bg-rose-600 text-sm font-black text-white lg:block">
          ออกจากระบบ
        </button>
      </section>
      <section className="rounded-lg bg-white p-4 shadow-sm">
        <div className="grid gap-2">
          {fieldRow("ชื่อผู้ใช้งาน", user.userName)}
          {fieldRow("อีเมล", user.email)}
          {fieldRow("หน่วยงาน", user.organizationName || user.organizationCode)}
          {fieldRow("แผนก/โครงสร้าง", user.departmentName || user.departmentCode)}
          {fieldRow("สิทธิ์ใช้งาน", responsibilitySummary)}
          {fieldRow("แหล่งข้อมูล", user.mode === "lmis" ? "LMIS API" : apiConfigured ? "ข้อมูลตัวอย่างสำรอง" : "ข้อมูลตัวอย่าง")}
        </div>
      </section>
      <button type="button" onClick={onLogout} className="min-h-12 w-full rounded-lg bg-rose-600 text-sm font-black text-white lg:hidden">
        ออกจากระบบ
      </button>
    </div>
  );
}
