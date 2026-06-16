import type { CatalogRepository } from "./repository";
import type { Material, MaterialMatch, Requisition, SearchFilters, SearchMode, SearchResult, TodoDashboardData, TodoDocument, TodoQueueItem, TodoRoleCode } from "./types";

export class LmisRepository implements CatalogRepository {
  async searchMaterials(_query: string, _filters?: SearchFilters, _mode?: SearchMode): Promise<SearchResult> {
    /*
      Future implementation note:
      Connect through a backend API Gateway or server-side service only.
      The mobile web app must never connect directly to Oracle.

      The catalog dataset should follow the real INVS report logic:
      INVSReportProcess.GetItemReport() -> invs_reports_pkg.invs_get_item

      Recommended parameters:
      :p_structure_id, :p_organization_id, :p_inventory_code_f, :p_inventory_code_t,
      :p_description, :p_errcd, :p_item_type_id, :p_category_id, :p_srd,
      :p_country_code, :p_creation_date_f, :p_creation_date_t

      If exposed as a read-only view/API, use parameterized query bindings only:

      SELECT inventory_item_id, organization_id, organization_code, organization_name,
             structure_id, inventory_code, SUBSTR(inventory_code, 1, 4) AS fsc,
             item_name, specifications, errcd, dodic, category_id, category_code,
             item_type_id, item_type_code, item_type_name, primary_uom_code,
             unit_of_measure, lot_control_code, serial_number_control_code,
             eid_control_code, status, country_code, creation_date, last_update_date,
             part_number, srd, standard_cost, currency_code
      FROM V_LMIS_MATERIAL_CATALOG
      WHERE (:query IS NULL OR normalized_item_name LIKE :query)
      AND (:nsn IS NULL OR inventory_code = :nsn)
      AND (:partNo IS NULL OR part_number LIKE :partNo)
      AND (:srdCode IS NULL OR srd = :srdCode)
      AND (:structureId IS NULL OR structure_id = :structureId)
      AND (:organizationId IS NULL OR organization_id = :organizationId)

      Keep on-hand and transaction data in separate endpoints/datasets because they change
      faster than master catalog data.
    */
    throw new Error("LmisRepository is a future adapter. Use MockCatalogRepository for this demo.");
  }

  async getMaterialById(_id: string): Promise<Material | undefined> {
    throw new Error("LmisRepository is not implemented in the read-only demo.");
  }

  async getMaterialByNsn(_nsn: string): Promise<Material | undefined> {
    throw new Error("LmisRepository is not implemented in the read-only demo.");
  }

  async getMaterialsBySrd(_srdCode: string): Promise<Material[]> {
    /*
      Future implementation note:

      SELECT item_id, item_name_th, nsn, niin, fsc, fsg, errcd, asset_type, unit_code, srd_code, srd_name
      FROM V_LMIS_MATERIAL_CATALOG
      WHERE srd_code = :srdCode
      ORDER BY item_name_th

      This should be exposed by a read-only backend endpoint such as:
      GET /api/catalog/srd/:srdCode/materials
    */
    throw new Error("LmisRepository is not implemented in the read-only demo.");
  }

  async getNsnCandidates(_materialId: string): Promise<MaterialMatch[]> {
    throw new Error("LmisRepository is not implemented in the read-only demo.");
  }

  async getRequisitionStatusByNsn(_nsn: string): Promise<Requisition[]> {
    /*
      Future implementation note:

      The requisition-status feature was mapped from the legacy INVS issue-slip flow:

      - BaseDataTier/Process/INVSLookupIssueSlipProcess.cs
        -> mtl_material_transactions_pkg.invs_lookup_issue_slip
      - BaseDataTier/Process/INVSIssueHeaderProcess.cs
        -> mtl_material_tran_headers_pkg.* issue-slip procedures
      - mtl_material_tran_headers_pkg.mmth_invs_send_for_approval
        updates header authorization_status from INCOMPLETE to INPROCESS.
      - mmth_invs_1st_ip_issue_slip / mmth_invs_1st_apv_issue_slip
        represent first approval.
      - mmth_invs_2nd_ip_issue_slip / mmth_invs_2nd_apv_issue_slip
        represent second approval.
      - mmth_invs_3rd_apved_issue_slip
        is the approved/dispense worklist and exposes approved, allocated,
        dispensed, back-order, unapproved, and close quantities.
      - mmth_invs_close_slip and mmth_invs_cancel_slip set CLOSED/CANCELLED.

      Recommended read-only API/view shape:

      SELECT mmth.transaction_set_id,
             mmt.transaction_id,
             mmth.slip_number AS requisition_no,
             msi.inventory_code AS nsn,
             msi.description AS item_name_th,
             mmth.transaction_date AS created_date,
             mmt.transaction_type_lookup_code,
             mmth.authorization_status,
             mmth.organization_id,
             org.organization_code,
             mmth.transfer_organization_id,
             xfer.organization_code AS transfer_organization_code,
             mmth.secondary_inventory_name,
             mmth.priority_type_lookup_code,
             mmt.allocated_quantity,
             mmt.approved_quantity,
             mmt.back_order_quantity,
             mmt.unapproved_quantity,
             mmt.closed_quantity,
             mmt.transaction_quantity AS issue_quantity,
             mmt.condition_code,
             mmt.grade_code,
             mmt.need_by_date
      FROM mtl_material_tran_headers mmth
      JOIN mtl_material_transactions mmt
        ON mmt.transaction_set_id = mmth.transaction_set_id
      JOIN mtl_system_items msi
        ON msi.inventory_item_id = mmt.inventory_item_id
       AND msi.organization_id = mmt.organization_id
      JOIN mtl_inventory_organizations org
        ON org.organization_id = mmt.organization_id
      LEFT JOIN mtl_inventory_organizations xfer
        ON xfer.organization_id = mmth.transfer_organization_id
      WHERE org.inv_category_lookup_code = 'INVS'
        AND mmt.transaction_type_lookup_code = 'ISSUE'
        AND msi.inventory_code = :nsn
        AND mmth.authorization_status IN (
          'INCOMPLETE', 'INPROCESS', 'APPROVED', 'CLOSED', 'CANCELLED', 'REJECTED'
        )
      ORDER BY mmth.transaction_date DESC

      Production rules:
      - Use read-only Oracle views for LMIS data.
      - Keep the same organization visibility rules as invs_lookup_issue_slip:
        own organization, approved/closed transfer organization, and department hierarchy.
      - Use parameterized query bindings only.
      - Do not concatenate SQL strings from user input.
      - Route requests through a backend service with authentication, audit logs, and least-privilege DB access.
    */
    throw new Error("LmisRepository is not implemented in the read-only demo.");
  }

  async getTodoDashboard(_roleCode: TodoRoleCode): Promise<TodoDashboardData> {
    /*
      Future implementation note:

      Build this endpoint from a read-only dashboard service, not from frontend SQL.

      Suggested endpoints/views from the TODOLIST knowledge file:
      - GET /api/invs/todo-summary?roleCode=&unitCode=&fiscalYear=
      - GET /api/invs/todo-queues?roleCode=&unitCode=&processGroup=&priority=
      - GET /api/invs/material-status-summary?roleCode=&unitCode=
      - GET /api/invs/news?roleCode=&unitCode=

      The backend should resolve roleCode/unitCode from session claims and apply the same
      organization visibility rules used by INVS. Do not trust role/unit query parameters
      from the browser without server-side authorization.
    */
    throw new Error("LmisRepository is not implemented in the read-only demo.");
  }

  async getTodoQueueByCode(_queueCode: string): Promise<TodoQueueItem | undefined> {
    throw new Error("LmisRepository is not implemented in the read-only demo.");
  }

  async getTodoDocuments(_queueCode: string): Promise<TodoDocument[]> {
    /*
      Future implementation note:

      GET /api/invs/todo-queues/{queueCode}/documents?status=&agingBucket=

      Return only documents visible to the authenticated role/unit. Include document_no,
      process_group, status_code, requester_unit, owner_unit, created_at, updated_at,
      aging_days, priority, and a deeplink target for the real INVS workflow.
    */
    throw new Error("LmisRepository is not implemented in the read-only demo.");
  }

  async getApprovalCenter(_roleCode: TodoRoleCode): Promise<TodoDocument[]> {
    /*
      Future implementation note:

      GET /api/invs/approval-center?roleCode=&unitCode=

      This should combine approval queues such as issue, dispense, return, survey, dispose,
      LP/DP/FMS purchase and work-order demand into one read-only review list. Write actions
      such as approve/reject/send-back must go through a separate audited command API.
    */
    throw new Error("LmisRepository is not implemented in the read-only demo.");
  }
}
