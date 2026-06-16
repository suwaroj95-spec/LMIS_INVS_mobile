const RTAF_EMAIL_DOMAIN = "rtaf.mi.th";

const normalizeEmailName = (value = "") =>
  String(value)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/@rtaf\.mi\.th$/i, "");

export const toRtafEmail = (value = "") => {
  const emailName = normalizeEmailName(value);
  return emailName ? `${emailName}@${RTAF_EMAIL_DOMAIN}` : "";
};

export const isOracleConfigured = () =>
  Boolean(
    process.env.LMIS_ORACLE_CONNECT_STRING ||
      (process.env.LMIS_ORACLE_HOST && process.env.LMIS_ORACLE_SERVICE_NAME && process.env.LMIS_ORACLE_USER && process.env.LMIS_ORACLE_PASSWORD)
  );

const getConnectString = () => {
  if (process.env.LMIS_ORACLE_CONNECT_STRING) return process.env.LMIS_ORACLE_CONNECT_STRING;
  const host = process.env.LMIS_ORACLE_HOST;
  const port = process.env.LMIS_ORACLE_PORT || "1521";
  const serviceName = process.env.LMIS_ORACLE_SERVICE_NAME;
  return `(DESCRIPTION=(ADDRESS_LIST=(ADDRESS=(PROTOCOL=TCP)(HOST=${host})(PORT=${port})))(CONNECT_DATA=(SERVICE_NAME=${serviceName})))`;
};

const loadOracle = async () => {
  const oracleModule = await import("oracledb");
  const oracle = oracleModule.default ?? oracleModule;
  oracle.outFormat = oracle.OUT_FORMAT_OBJECT;
  return oracle;
};

const withConnection = async (callback) => {
  if (!isOracleConfigured()) {
    throw new Error("LMIS Oracle connection is not configured.");
  }

  const oracledb = await loadOracle();
  const connection = await oracledb.getConnection({
    user: process.env.LMIS_ORACLE_USER,
    password: process.env.LMIS_ORACLE_PASSWORD,
    connectString: getConnectString()
  });

  try {
    return await callback(connection, oracledb);
  } finally {
    await connection.close();
  }
};

const readCursor = async (cursor) => {
  if (!cursor) return [];
  try {
    return await cursor.getRows(Number(process.env.LMIS_CURSOR_LIMIT || 500));
  } finally {
    await cursor.close();
  }
};

const text = (value, fallback = "") => (value === null || value === undefined ? fallback : String(value));
const splitParts = (value) => text(value).split(",").map((part) => part.trim()).filter(Boolean);

const dateText = (value) => {
  if (!value) return undefined;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? text(value) : date.toISOString().slice(0, 10);
};

const controlFlagsFromRow = (row) => {
  const flags = [];
  if (text(row.LOT_CONTROL_CODE).toUpperCase() !== "N" && text(row.LOT_CONTROL_CODE)) flags.push("LOT Control");
  if (text(row.SERIAL_NUMBER_CONTROL_CODE).toUpperCase() !== "N" && text(row.SERIAL_NUMBER_CONTROL_CODE)) flags.push("S/N Control");
  if (text(row.EID_CONTROL_CODE).toUpperCase() !== "N" && text(row.EID_CONTROL_CODE)) flags.push("พัสดุใช้คงรูป");
  return flags;
};

const mapMaterial = (row) => {
  const inventoryCode = text(row.INVENTORY_CODE || row.NSN);
  const itemName = text(row.ITEM_NAME || row.DESCRIPTION, "ไม่ระบุชื่อพัสดุ");
  const fsc = text(row.FSC || inventoryCode.slice(0, 4));
  const fsg = text(row.FSG || inventoryCode.slice(0, 2));
  const partNumbers = splitParts(row.PART_NUMBERS || row.PART_NUMBER);

  return {
    id: `${text(row.INVENTORY_ITEM_ID)}-${text(row.ORGANIZATION_ID)}`,
    inventoryItemId: text(row.INVENTORY_ITEM_ID),
    organizationId: text(row.ORGANIZATION_ID),
    organizationCode: text(row.ORGANIZATION_CODE),
    organizationName: text(row.ORGANIZATION_NAME),
    structureId: text(row.STRUCTURE_ID),
    inventoryCode,
    itemNameTh: itemName,
    itemNameEn: text(row.ITEM_NAME_EN),
    nsn: inventoryCode,
    niin: text(row.NIIN || inventoryCode.slice(-9)),
    fsc,
    fsg,
    partNumbers,
    inc: text(row.INC),
    errcd: text(row.ERRCD, "-"),
    status: text(row.STATUS),
    assetType: text(row.ITEM_TYPE_NAME || row.ASSET_TYPE, "ไม่ระบุ"),
    itemTypeId: text(row.ITEM_TYPE_ID),
    itemTypeCode: text(row.ITEM_TYPE_CODE),
    itemTypeName: text(row.ITEM_TYPE_NAME),
    categoryId: text(row.CATEGORY_ID),
    categoryCode: text(row.CATEGORY_CODE),
    categoryName: text(row.CATEGORY_NAME),
    primaryUomCode: text(row.PRIMARY_UOM_CODE),
    unit: [row.PRIMARY_UOM_CODE, row.UNIT_OF_MEASURE].filter(Boolean).join(" : ") || text(row.UNIT_OF_MEASURE, "-"),
    currency: text(row.CURRENCY_CODE, "THB"),
    standardCost: row.STANDARD_COST === null || row.STANDARD_COST === undefined ? undefined : Number(row.STANDARD_COST),
    quantityUnitPack: Number(row.QUANTITY_UNIT_PACK || 1),
    gpsc: text(row.GPSC),
    unspsc: text(row.UNSPSC),
    srdCode: text(row.SRD_CODE || row.SRD),
    srdName: text(row.SRD_NAME),
    warehouseOwner: text(row.ORGANIZATION_NAME || row.ORGANIZATION_CODE, "ไม่ระบุสายวิทยาการ"),
    numberingMethod: "อ้างอิงจาก LMIS/INVS",
    manufacturerCountry: text(row.COUNTRY_CODE, "-"),
    countryCode: text(row.COUNTRY_CODE),
    tradeName: text(row.TRADE_NAME),
    commonName: itemName,
    lotControlCode: text(row.LOT_CONTROL_CODE),
    serialNumberControlCode: text(row.SERIAL_NUMBER_CONTROL_CODE),
    eidControlCode: text(row.EID_CONTROL_CODE),
    applicationCode: text(row.APPLICATION_CODE),
    controlFlags: controlFlagsFromRow(row),
    relatedNsns: [],
    synonyms: [itemName, ...partNumbers].filter(Boolean),
    technicalSpecNo: text(row.TECHNICAL_SPEC_NO),
    specifications: text(row.SPECIFICATIONS),
    serviceLife: text(row.SERVICE_LIFE),
    shelfLife: text(row.SHELF_LIFE),
    dodic: text(row.DODIC),
    mainEquipmentEndDate: dateText(row.MAIN_EQUIPMENT_END_DATE),
    isMainItem: text(row.IS_MAIN_ITEM).toUpperCase() === "Y",
    creationDate: dateText(row.CREATION_DATE),
    lastUpdateDate: dateText(row.LAST_UPDATE_DATE),
    description: text(row.SPECIFICATIONS || row.DESCRIPTION, itemName)
  };
};

const materialWhere = (filters = {}, mode = "name") => {
  const clauses = ["mio.inv_category_lookup_code = 'INVS'"];
  const binds = {};

  const add = (key, value, clause) => {
    if (value === undefined || value === null || value === "") return;
    binds[key] = value;
    clauses.push(clause);
  };

  add("fsc", filters.fsc, "SUBSTR(msi.inventory_code, 1, 4) = :fsc");
  add("fsg", filters.fsg, "SUBSTR(msi.inventory_code, 1, 2) = :fsg");
  add("errcd", filters.errcd, "UPPER(miav.errcd) = UPPER(:errcd)");
  add("structureId", filters.structureId, "TO_CHAR(mio.structure_id) = :structureId");
  add("organizationCode", filters.organizationCode, "UPPER(mio.organization_code) = UPPER(:organizationCode)");
  add("itemTypeCode", filters.itemTypeCode, "UPPER(mit.item_type_code) = UPPER(:itemTypeCode)");
  add("categoryCode", filters.categoryCode, "UPPER(mic.category_code) = UPPER(:categoryCode)");
  add("countryCode", filters.countryCode, "UPPER(msi.country_code) = UPPER(:countryCode)");

  if (filters.srdCode) {
    binds.srdCode = `%${String(filters.srdCode).toUpperCase()}%`;
    clauses.push("(UPPER(srd.srd_code) LIKE :srdCode OR UPPER(srd.description) LIKE :srdCode)");
  }

  if (mode === "nsn") {
    clauses.push("msi.inventory_code LIKE :query");
  } else if (mode === "partNumber") {
    clauses.push("EXISTS (SELECT 1 FROM mtl_mfg_part_numbers mpn WHERE mpn.inventory_item_id = msi.inventory_item_id AND UPPER(mpn.mfg_part_num) LIKE UPPER(:query))");
  } else if (mode === "srd") {
    clauses.push("(UPPER(srd.srd_code) LIKE UPPER(:query) OR UPPER(srd.description) LIKE UPPER(:query))");
  } else {
    clauses.push("(UPPER(msi.description) LIKE UPPER(:query) OR UPPER(msi.inventory_code) LIKE UPPER(:query))");
  }

  return { clauses, binds };
};

const materialSql = (whereSql) => `
SELECT *
FROM (
  SELECT
    msi.inventory_item_id,
    msi.organization_id,
    mio.organization_code,
    mio.description AS organization_name,
    mio.structure_id,
    msi.inventory_code,
    msi.niin,
    SUBSTR(msi.inventory_code, 1, 4) AS fsc,
    SUBSTR(msi.inventory_code, 1, 2) AS fsg,
    msi.description AS item_name,
    msi.description,
    msi.primary_uom_code,
    msi.unit_of_measure,
    msi.lot_control_code,
    msi.serial_number_control_code,
    msi.eid_control_code,
    msi.status,
    msi.country_code,
    msi.creation_date,
    msi.last_update_date,
    miav.errcd,
    miav.dodic,
    miav.specifications,
    miav.shelf_life,
    miav.application_code,
    mit.item_type_id,
    mit.item_type_code,
    mit.description AS item_type_name,
    mic.category_id,
    mic.category_code,
    mic.description AS category_name,
    srd.srd_code,
    srd.description AS srd_name,
    (
      SELECT LISTAGG(mpn.mfg_part_num, ', ') WITHIN GROUP (ORDER BY mpn.mfg_part_num)
      FROM mtl_mfg_part_numbers mpn
      WHERE mpn.inventory_item_id = msi.inventory_item_id
    ) AS part_numbers
  FROM mtl_system_items msi
  JOIN mtl_inventory_organizations mio
    ON mio.organization_id = msi.organization_id
  LEFT JOIN mtl_item_attribute_values miav
    ON miav.inventory_item_id = msi.inventory_item_id
   AND miav.organization_id = msi.organization_id
  LEFT JOIN mtl_item_types mit
    ON mit.item_type_id = msi.item_type_id
  LEFT JOIN mtl_item_categories mic
    ON mic.category_id = msi.category_id
  LEFT JOIN mtl_item_srd mis
    ON mis.inventory_item_id = msi.inventory_item_id
   AND mis.organization_id = msi.organization_id
  LEFT JOIN mtl_srd srd
    ON srd.srd_id = mis.srd_id
  WHERE ${whereSql}
  ORDER BY msi.description, msi.inventory_code
)
WHERE ROWNUM <= :limit`;

const rowsToSearchResult = (rows, query, mode) => {
  const matches = rows.map((row, index) => ({
    material: mapMaterial(row),
    score: index === 0 && mode === "nsn" ? 1 : 0.9,
    reason: mode === "nsn" ? "ตรงกับหมายเลขพัสดุจาก LMIS" : "พบจากฐานข้อมูล LMIS"
  }));
  const exactMatches = matches.filter((match) => match.material.nsn === query || match.material.inventoryCode === query);
  return {
    exactMatches,
    similarMatches: exactMatches.length ? [] : matches,
    nsnCandidates: matches.slice(0, 5)
  };
};

export const authenticateUserByEmailName = async (emailName) => {
  const email = toRtafEmail(emailName);
  return withConnection(async (connection, oracledb) => {
    const result = await connection.execute(
      `BEGIN fnd_user_pkg.authenticate_user(:p_user_name, :p_user, :p_user_resp); END;`,
      {
        p_user_name: email,
        p_user: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR },
        p_user_resp: { dir: oracledb.BIND_OUT, type: oracledb.CURSOR }
      }
    );
    const users = await readCursor(result.outBinds.p_user);
    const responsibilities = await readCursor(result.outBinds.p_user_resp);
    const user = users[0];
    if (!user) throw new Error("ไม่พบผู้ใช้งานใน LMIS");

    return {
      userId: text(user.USER_ID),
      userName: text(user.USER_NAME, email),
      email,
      employeeName: text(user.EMPLOYEE_NAME, "ผู้ใช้งาน LMIS"),
      employeeNumber: text(user.EMPLOYEE_NUM),
      organizationId: text(user.ORG_ID),
      organizationCode: text(user.ORG_CODE),
      organizationName: text(user.DESCRIPTION),
      departmentId: text(user.DEPARTMENT_ID),
      departmentName: text(user.STRUCTURE_DESC),
      responsibilities: responsibilities.map((row) => ({
        responsibilityId: text(row.RESPONSIBILITY_ID),
        responsibilityName: text(row.RESPONSIBILITY_NAME),
        applicationCode: text(row.APPLICATION_CODE),
        menuId: text(row.MENU_ID)
      })),
      mode: "lmis"
    };
  });
};

export const searchMaterials = async ({ query, mode = "name", filters = {}, limit = 40 }) => {
  return withConnection(async (connection) => {
    const searchText = mode === "nsn" ? `${query}%` : `%${query}%`;
    const { clauses, binds } = materialWhere(filters, mode);
    const result = await connection.execute(materialSql(clauses.join("\n    AND ")), {
      ...binds,
      query: searchText,
      limit
    });
    return rowsToSearchResult(result.rows || [], query, mode);
  });
};

export const getMaterialById = async (id) => {
  const [inventoryItemId, organizationId] = String(id).split("-");
  return withConnection(async (connection) => {
    const result = await connection.execute(materialSql("msi.inventory_item_id = :inventoryItemId AND msi.organization_id = :organizationId"), {
      inventoryItemId,
      organizationId,
      limit: 1
    });
    return result.rows?.[0] ? mapMaterial(result.rows[0]) : undefined;
  });
};

export const getMaterialByNsn = async (nsn) => {
  return withConnection(async (connection) => {
    const result = await connection.execute(materialSql("msi.inventory_code = :inventoryCode"), {
      inventoryCode: nsn,
      limit: 1
    });
    return result.rows?.[0] ? mapMaterial(result.rows[0]) : undefined;
  });
};

export const getMaterialsBySrd = async (srdCode) => {
  return withConnection(async (connection) => {
    const result = await connection.execute(materialSql("(UPPER(srd.srd_code) = UPPER(:srdCode) OR UPPER(srd.description) LIKE UPPER(:srdName))"), {
      srdCode,
      srdName: `%${srdCode}%`,
      limit: 100
    });
    return (result.rows || []).map(mapMaterial);
  });
};

export const getNsnCandidates = async (materialId) => {
  const material = await getMaterialById(materialId);
  if (!material) return [];
  const result = await searchMaterials({ query: material.fsc, mode: "nsn", limit: 8 });
  return [...result.exactMatches, ...result.similarMatches]
    .filter((match) => match.material.id !== material.id)
    .map((match) => ({ ...match, reason: "FSC เดียวกันจาก LMIS" }));
};

export const getRequisitionsByNsn = async (nsn) => {
  return withConnection(async (connection) => {
    const result = await connection.execute(
      `
SELECT *
FROM (
  SELECT
    mmth.transaction_set_id,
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
  ORDER BY mmth.transaction_date DESC
)
WHERE ROWNUM <= :limit`,
      { nsn, limit: 30 }
    );

    return (result.rows || []).map((row, index) => ({
      requisitionId: text(row.TRANSACTION_SET_ID || row.TRANSACTION_ID || index),
      transactionSetId: text(row.TRANSACTION_SET_ID),
      transactionId: text(row.TRANSACTION_ID),
      requisitionNo: text(row.REQUISITION_NO),
      issueSlipNumber: text(row.REQUISITION_NO),
      nsn: text(row.NSN),
      itemNameTh: text(row.ITEM_NAME_TH),
      requestUnit: text(row.ORGANIZATION_CODE),
      quantity: Number(row.ISSUE_QUANTITY || row.APPROVED_QUANTITY || 0),
      unit: "-",
      createdDate: dateText(row.CREATED_DATE) || "",
      currentStatus: statusLabel(row.AUTHORIZATION_STATUS),
      authorizationStatus: text(row.AUTHORIZATION_STATUS),
      transactionTypeLookupCode: text(row.TRANSACTION_TYPE_LOOKUP_CODE),
      currentStep: statusStep(row.AUTHORIZATION_STATUS),
      organizationId: text(row.ORGANIZATION_ID),
      organizationCode: text(row.ORGANIZATION_CODE),
      transferOrganizationId: text(row.TRANSFER_ORGANIZATION_ID),
      transferOrganizationCode: text(row.TRANSFER_ORGANIZATION_CODE),
      secondaryInventoryName: text(row.SECONDARY_INVENTORY_NAME),
      priorityTypeLookupCode: text(row.PRIORITY_TYPE_LOOKUP_CODE),
      allocatedQuantity: Number(row.ALLOCATED_QUANTITY || 0),
      approvedQuantity: Number(row.APPROVED_QUANTITY || 0),
      backOrderQuantity: Number(row.BACK_ORDER_QUANTITY || 0),
      unapprovedQuantity: Number(row.UNAPPROVED_QUANTITY || 0),
      closedQuantity: Number(row.CLOSED_QUANTITY || 0),
      needByDate: dateText(row.NEED_BY_DATE),
      conditionCode: text(row.CONDITION_CODE),
      gradeCode: text(row.GRADE_CODE),
      warehouse: text(row.TRANSFER_ORGANIZATION_CODE || row.ORGANIZATION_CODE),
      approver: "LMIS",
      timelineSteps: buildTimeline(row)
    }));
  });
};

const statusLabel = (status) => {
  const code = text(status).toUpperCase();
  if (code === "INCOMPLETE") return "ยังไม่ส่งอนุมัติ";
  if (code === "INPROCESS") return "รออนุมัติ";
  if (code === "APPROVED") return "รอดำเนินการจ่าย";
  if (code === "CLOSED") return "ปิดใบเบิก";
  if (code === "CANCELLED") return "ยกเลิกใบเบิก";
  if (code === "REJECTED") return "ไม่อนุมัติ";
  return "ไม่ระบุสถานะ";
};

const statusStep = (status) => {
  const code = text(status).toUpperCase();
  if (code === "INCOMPLETE") return 0;
  if (code === "INPROCESS") return 1;
  if (code === "APPROVED") return 3;
  if (code === "CLOSED") return 5;
  if (code === "CANCELLED" || code === "REJECTED") return 2;
  return 0;
};

const buildTimeline = (row) => {
  const currentStep = statusStep(row.AUTHORIZATION_STATUS);
  const cancelled = ["CANCELLED", "REJECTED"].includes(text(row.AUTHORIZATION_STATUS).toUpperCase());
  return ["สร้างใบเบิก", "ส่งอนุมัติ", "อนุมัติ", "คลังรับเรื่อง", "ดำเนินการจ่าย", "ปิดใบเบิก"].map((label, index) => ({
    label,
    status: cancelled && index >= currentStep ? "cancelled" : index < currentStep ? "complete" : index === currentStep ? "current" : "pending",
    date: index === 0 ? dateText(row.CREATED_DATE) : undefined,
    note: index === currentStep ? `LMIS authorization_status = ${text(row.AUTHORIZATION_STATUS)}` : undefined
  }));
};
