import type { Material, MaterialMatch, SearchFilters, SearchMode, SearchResult } from "./types";

export const normalizeThaiText = (text: string) =>
  text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[^\u0E00-\u0E7Fa-z0-9 .:-]/gi, "");

const levenshtein = (source: string, target: string) => {
  const a = normalizeThaiText(source);
  const b = normalizeThaiText(target);
  const matrix = Array.from({ length: b.length + 1 }, (_, i) => [i]);

  for (let j = 0; j <= a.length; j += 1) matrix[0][j] = j;

  for (let i = 1; i <= b.length; i += 1) {
    for (let j = 1; j <= a.length; j += 1) {
      matrix[i][j] =
        b.charAt(i - 1) === a.charAt(j - 1)
          ? matrix[i - 1][j - 1]
          : Math.min(matrix[i - 1][j - 1] + 1, matrix[i][j - 1] + 1, matrix[i - 1][j] + 1);
    }
  }

  return matrix[b.length][a.length];
};

export const calculateSimilarity = (input: string, target: string) => {
  const normalizedInput = normalizeThaiText(input);
  const normalizedTarget = normalizeThaiText(target);

  if (!normalizedInput || !normalizedTarget) return 0;
  if (normalizedInput === normalizedTarget) return 1;
  if (normalizedTarget.includes(normalizedInput) || normalizedInput.includes(normalizedTarget)) return 0.92;

  const distance = levenshtein(normalizedInput, normalizedTarget);
  const maxLength = Math.max(normalizedInput.length, normalizedTarget.length);
  return Math.max(0, 1 - distance / maxLength);
};

const fieldTargets = (material: Material, mode: SearchMode) => {
  if (mode === "nsn") return [material.nsn, material.niin, material.inventoryCode ?? ""];
  if (mode === "partNumber") return material.partNumbers;
  if (mode === "srd") return [material.srdCode, material.srdName];

  return [
    material.itemNameTh,
    material.itemNameEn,
    material.commonName,
    material.tradeName,
    material.inventoryCode ?? "",
    material.organizationCode ?? "",
    material.organizationName ?? "",
    material.itemTypeCode ?? "",
    material.itemTypeName ?? "",
    material.categoryCode ?? "",
    material.categoryName ?? "",
    material.specifications ?? "",
    ...material.synonyms,
    ...material.partNumbers
  ].filter(Boolean);
};

const filterMaterial = (material: Material, filters?: SearchFilters) => {
  if (!filters) return true;
  if (filters.fsc && material.fsc !== filters.fsc) return false;
  if (filters.fsg && material.fsg !== filters.fsg) return false;
  if (filters.srdCode && material.srdCode !== filters.srdCode) return false;
  if (filters.errcd && material.errcd !== filters.errcd) return false;
  if (filters.assetType && material.assetType !== filters.assetType) return false;
  if (filters.structureId && material.structureId !== filters.structureId) return false;
  if (filters.organizationCode && material.organizationCode !== filters.organizationCode) return false;
  if (filters.itemTypeCode && material.itemTypeCode !== filters.itemTypeCode) return false;
  if (filters.categoryCode && material.categoryCode !== filters.categoryCode) return false;
  if (filters.countryCode && (material.countryCode ?? material.manufacturerCountry) !== filters.countryCode) return false;
  if (filters.controlFlags?.length && !filters.controlFlags.every((flag) => material.controlFlags.includes(flag))) return false;
  return true;
};

export const searchMaterials = (
  materials: Material[],
  query: string,
  mode: SearchMode = "name",
  filters?: SearchFilters
): SearchResult => {
  const normalizedQuery = normalizeThaiText(query);

  if (!normalizedQuery) {
    return { exactMatches: [], similarMatches: [], nsnCandidates: [] };
  }

  const matches = materials
    .filter((material) => filterMaterial(material, filters))
    .map<MaterialMatch>((material) => {
      const scoredTargets = fieldTargets(material, mode).map((target) => ({
        target,
        score: calculateSimilarity(normalizedQuery, target)
      }));
      const best = scoredTargets.sort((a, b) => b.score - a.score)[0];
      const sameFscHint = material.fsc.includes(normalizedQuery) || material.fsg.includes(normalizedQuery);
      const score = sameFscHint ? Math.max(best?.score ?? 0, 0.72) : best?.score ?? 0;
      const reason =
        score >= 0.98
          ? "ตรงกับข้อมูลหลัก"
          : mode === "nsn"
            ? "หมายเลข NSN/NIIN ใกล้เคียง"
            : mode === "partNumber"
              ? "Part Number ใกล้เคียง"
              : mode === "srd"
                ? "อยู่ในแบบบริภัณฑ์หลักเดียวกัน"
              : "ชื่อหรือคำพ้องใกล้เคียง";

      return { material, score, reason };
    })
    .filter((match) => match.score >= 0.42)
    .sort((a, b) => b.score - a.score);

  return {
    exactMatches: matches.filter((match) => match.score >= 0.98),
    similarMatches: matches.filter((match) => match.score < 0.98).slice(0, 8),
    nsnCandidates: matches.filter((match) => match.material.nsn.includes(normalizedQuery) || match.score >= 0.7).slice(0, 5)
  };
};

export const getNsnCandidates = (materials: Material[], materialId: string): MaterialMatch[] => {
  const material = materials.find((item) => item.id === materialId);
  if (!material) return [];

  const direct = material.relatedNsns
    .map((nsn) => materials.find((item) => item.nsn === nsn))
    .filter((item): item is Material => Boolean(item))
    .map<MaterialMatch>((item) => ({
      material: item,
      score: item.fsc === material.fsc ? 0.9 : item.fsg === material.fsg ? 0.82 : 0.74,
      reason: item.fsc === material.fsc ? "FSC เดียวกัน" : item.fsg === material.fsg ? "FSG เดียวกัน" : "เชื่อมโยงจาก related NSN"
    }));

  const inferred = materials
    .filter((item) => item.id !== material.id && !direct.some((match) => match.material.id === item.id))
    .map<MaterialMatch>((item) => ({
      material: item,
      score: Math.max(calculateSimilarity(material.itemNameTh, item.itemNameTh), material.fsc === item.fsc ? 0.78 : 0),
      reason: material.fsc === item.fsc ? "FSC เดียวกัน" : "ชื่อคล้ายกัน"
    }))
    .filter((match) => match.score >= 0.55)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  return [...direct, ...inferred].slice(0, 6);
};
