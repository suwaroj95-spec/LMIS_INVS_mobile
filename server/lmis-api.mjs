import {
  authenticateUserByEmailName,
  getMaterialById,
  getMaterialByNsn,
  getMaterialsBySrd,
  getNsnCandidates,
  getRequisitionsByNsn,
  isOracleConfigured,
  searchMaterials
} from "./lmis-oracle.mjs";

import { createServer } from "node:http";

const port = Number(process.env.LMIS_API_PORT || 4010);

const sendJson = (response, status, payload) => {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": process.env.LMIS_API_CORS_ORIGIN || "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  response.end(JSON.stringify(payload));
};

const readBody = async (request) => {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const text = Buffer.concat(chunks).toString("utf8");
  return text ? JSON.parse(text) : {};
};

const parseFilters = (value) => {
  if (!value) return {};
  try {
    return JSON.parse(value);
  } catch {
    return {};
  }
};

const handle = async (request, response) => {
  if (request.method === "OPTIONS") {
    sendJson(response, 204, {});
    return;
  }

  const url = new URL(request.url || "/", `http://${request.headers.host}`);
  const path = decodeURIComponent(url.pathname);

  try {
    if (path === "/health" && request.method === "GET") {
      sendJson(response, 200, { ok: true, oracleConfigured: isOracleConfigured() });
      return;
    }

    if (path === "/auth/login" && request.method === "POST") {
      const body = await readBody(request);
      sendJson(response, 200, await authenticateUserByEmailName(body.emailName));
      return;
    }

    if (path === "/catalog/search" && request.method === "GET") {
      sendJson(
        response,
        200,
        await searchMaterials({
          query: url.searchParams.get("query") || "",
          mode: url.searchParams.get("mode") || "name",
          filters: parseFilters(url.searchParams.get("filters")),
          limit: Number(url.searchParams.get("limit") || 40)
        })
      );
      return;
    }

    const materialMatch = path.match(/^\/catalog\/material\/([^/]+)$/);
    if (materialMatch && request.method === "GET") {
      sendJson(response, 200, (await getMaterialById(materialMatch[1])) ?? null);
      return;
    }

    const candidateMatch = path.match(/^\/catalog\/material\/([^/]+)\/candidates$/);
    if (candidateMatch && request.method === "GET") {
      sendJson(response, 200, await getNsnCandidates(candidateMatch[1]));
      return;
    }

    const nsnMatch = path.match(/^\/catalog\/nsn\/([^/]+)$/);
    if (nsnMatch && request.method === "GET") {
      sendJson(response, 200, (await getMaterialByNsn(nsnMatch[1])) ?? null);
      return;
    }

    const srdMatch = path.match(/^\/catalog\/srd\/([^/]+)\/materials$/);
    if (srdMatch && request.method === "GET") {
      sendJson(response, 200, await getMaterialsBySrd(srdMatch[1]));
      return;
    }

    const requisitionMatch = path.match(/^\/invs\/requisitions\/([^/]+)$/);
    if (requisitionMatch && request.method === "GET") {
      sendJson(response, 200, await getRequisitionsByNsn(requisitionMatch[1]));
      return;
    }

    sendJson(response, 404, { error: "Not found" });
  } catch (error) {
    sendJson(response, 500, { error: error instanceof Error ? error.message : String(error) });
  }
};

createServer(handle).listen(port, () => {
  console.log(`LMIS API listening on http://localhost:${port}`);
});
