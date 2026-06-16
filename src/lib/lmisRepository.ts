import { toRtafEmail } from "./lmisAuth";
import { MockCatalogRepository } from "./mockRepository";
import type { CatalogRepository } from "./repository";
import type {
  AuthenticatedUser,
  Material,
  MaterialMatch,
  Requisition,
  SearchFilters,
  SearchMode,
  SearchResult,
  TodoDashboardData,
  TodoDocument,
  TodoQueueItem,
  TodoRoleCode
} from "./types";

const apiBaseUrl = (process.env.NEXT_PUBLIC_LMIS_API_BASE_URL ?? "").replace(/\/$/, "");
const fallbackRepository = new MockCatalogRepository();

export const isLmisApiConfigured = () => Boolean(apiBaseUrl);

class LmisApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LmisApiError";
  }
}

const buildUrl = (path: string, params?: Record<string, string | undefined>) => {
  const base =
    apiBaseUrl.startsWith("http://") || apiBaseUrl.startsWith("https://")
      ? apiBaseUrl
      : typeof window !== "undefined"
        ? `${window.location.origin}${apiBaseUrl}`
        : apiBaseUrl;
  const url = new URL(`${base}${path}`);
  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value) url.searchParams.set(key, value);
  });
  return url.toString();
};

const requestJson = async <T>(path: string, init?: RequestInit, params?: Record<string, string | undefined>): Promise<T> => {
  if (!apiBaseUrl) throw new LmisApiError("LMIS API base URL is not configured.");

  const response = await fetch(buildUrl(path, params), {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    }
  });

  if (!response.ok) {
    const message = await response.text().catch(() => response.statusText);
    throw new LmisApiError(message || response.statusText);
  }

  return response.json() as Promise<T>;
};

export const loginWithRtafEmailName = async (emailName: string): Promise<AuthenticatedUser> => {
  const email = toRtafEmail(emailName);

  if (!apiBaseUrl) {
    return {
      userName: email,
      email,
      employeeName: "ผู้ใช้งาน LMIS",
      organizationCode: "RTAF",
      organizationName: "กองทัพอากาศ",
      responsibilities: [{ responsibilityName: "อ่านข้อมูล INVS" }],
      mode: "demo"
    };
  }

  return requestJson<AuthenticatedUser>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ emailName })
  });
};

export class LmisRepository implements CatalogRepository {
  private async withFallback<T>(apiCall: () => Promise<T>, fallbackCall: () => Promise<T>) {
    try {
      return await apiCall();
    } catch {
      return fallbackCall();
    }
  }

  async searchMaterials(query: string, filters?: SearchFilters, mode: SearchMode = "name"): Promise<SearchResult> {
    return this.withFallback(
      () =>
        requestJson<SearchResult>("/catalog/search", undefined, {
          query,
          mode,
          filters: filters && Object.keys(filters).length ? JSON.stringify(filters) : undefined
        }),
      () => fallbackRepository.searchMaterials(query, filters, mode)
    );
  }

  async getMaterialById(id: string): Promise<Material | undefined> {
    return this.withFallback(
      async () => {
        const material = await requestJson<Material | null>(`/catalog/material/${encodeURIComponent(id)}`);
        return material ?? undefined;
      },
      () => fallbackRepository.getMaterialById(id)
    );
  }

  async getMaterialByNsn(nsn: string): Promise<Material | undefined> {
    return this.withFallback(
      async () => {
        const material = await requestJson<Material | null>(`/catalog/nsn/${encodeURIComponent(nsn)}`);
        return material ?? undefined;
      },
      () => fallbackRepository.getMaterialByNsn(nsn)
    );
  }

  async getMaterialsBySrd(srdCode: string): Promise<Material[]> {
    return this.withFallback(
      () => requestJson<Material[]>(`/catalog/srd/${encodeURIComponent(srdCode)}/materials`),
      () => fallbackRepository.getMaterialsBySrd(srdCode)
    );
  }

  async getNsnCandidates(materialId: string): Promise<MaterialMatch[]> {
    return this.withFallback(
      () => requestJson<MaterialMatch[]>(`/catalog/material/${encodeURIComponent(materialId)}/candidates`),
      () => fallbackRepository.getNsnCandidates(materialId)
    );
  }

  async getRequisitionStatusByNsn(nsn: string): Promise<Requisition[]> {
    return this.withFallback(
      () => requestJson<Requisition[]>(`/invs/requisitions/${encodeURIComponent(nsn)}`),
      () => fallbackRepository.getRequisitionStatusByNsn(nsn)
    );
  }

  async getTodoDashboard(roleCode: TodoRoleCode): Promise<TodoDashboardData> {
    return fallbackRepository.getTodoDashboard(roleCode);
  }

  async getTodoDocuments(queueCode: string): Promise<TodoDocument[]> {
    return fallbackRepository.getTodoDocuments(queueCode);
  }

  async getApprovalCenter(roleCode: TodoRoleCode): Promise<TodoDocument[]> {
    return fallbackRepository.getApprovalCenter(roleCode);
  }

  async getTodoQueueByCode(queueCode: string): Promise<TodoQueueItem | undefined> {
    return fallbackRepository.getTodoQueueByCode(queueCode);
  }
}

export const catalogRepository = new LmisRepository();
