import type { Material, MaterialMatch, Requisition, SearchFilters, SearchMode, SearchResult, TodoDashboardData, TodoDocument, TodoQueueItem, TodoRoleCode } from "./types";

export interface CatalogRepository {
  searchMaterials(query: string, filters?: SearchFilters, mode?: SearchMode): Promise<SearchResult>;
  getMaterialById(id: string): Promise<Material | undefined>;
  getMaterialByNsn(nsn: string): Promise<Material | undefined>;
  getMaterialsBySrd(srdCode: string): Promise<Material[]>;
  getNsnCandidates(materialId: string): Promise<MaterialMatch[]>;
  getRequisitionStatusByNsn(nsn: string): Promise<Requisition[]>;
  getTodoDashboard(roleCode: TodoRoleCode): Promise<TodoDashboardData>;
  getTodoDocuments(queueCode: string): Promise<TodoDocument[]>;
  getApprovalCenter(roleCode: TodoRoleCode): Promise<TodoDocument[]>;
  getTodoQueueByCode(queueCode: string): Promise<TodoQueueItem | undefined>;
}
