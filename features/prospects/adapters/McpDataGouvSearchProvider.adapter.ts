import type { ProspectSearchProvider, SearchProspectsParams, SearchResult } from "../ports/ProspectSearchProvider.port"

const MCP_URL = process.env.DATAGOUV_MCP_URL ?? "https://mcp.data.gouv.fr/mcp"

type McpRequest = {
  jsonrpc: "2.0"
  id: number
  method: string
  params: { name: string; arguments: Record<string, unknown> }
}

async function mcpCall(id: number, name: string, args: Record<string, unknown>) {
  const body: McpRequest = {
    jsonrpc: "2.0",
    id,
    method: "tools/call",
    params: { name, arguments: args },
  }
  const res = await fetch(MCP_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  return res.json()
}

function extractFirstDatasetId(data: unknown): string {
  const d = data as { result?: { content?: Array<{ text?: string }> } }
  const text = d?.result?.content?.[0]?.text ?? "{}"
  const parsed = JSON.parse(text) as { data?: Array<{ id?: string }> }
  return parsed?.data?.[0]?.id ?? ""
}

function extractCsvResourceId(data: unknown): string {
  const d = data as { result?: { content?: Array<{ text?: string }> } }
  const text = d?.result?.content?.[0]?.text ?? "{}"
  const parsed = JSON.parse(text) as { data?: Array<{ id?: string; format?: string }> }
  const csv = parsed?.data?.find((r) => r.format?.toLowerCase() === "csv")
  return csv?.id ?? parsed?.data?.[0]?.id ?? ""
}

function mapRawToSearchResult(raw: Record<string, unknown>): SearchResult {
  return {
    companyName: String(raw.denominationUniteLegale ?? raw.nom_raison_sociale ?? raw.name ?? ""),
    siret: raw.siret ? String(raw.siret) : null,
    siren: raw.siren ? String(raw.siren) : null,
    sector: raw.activitePrincipaleUniteLegale ? String(raw.activitePrincipaleUniteLegale) : null,
    apeCode: raw.activitePrincipaleUniteLegale ? String(raw.activitePrincipaleUniteLegale) : null,
    city: raw.libelleCommuneEtablissement ? String(raw.libelleCommuneEtablissement) : null,
    postalCode: raw.codePostalEtablissement ? String(raw.codePostalEtablissement) : null,
    address: raw.numeroVoieEtablissement
      ? `${raw.numeroVoieEtablissement} ${raw.typeVoieEtablissement ?? ""} ${raw.libelleVoieEtablissement ?? ""}`.trim()
      : null,
    ownerName: raw.nomDirigeant ? String(raw.nomDirigeant) : null,
    email: raw.email ? String(raw.email) : null,
    website: raw.siteWeb ? String(raw.siteWeb) : null,
    rawData: raw,
  }
}

export class McpDataGouvSearchProvider implements ProspectSearchProvider {
  async search({ sector, region, limit = 50 }: SearchProspectsParams): Promise<SearchResult[]> {
    const searchData = await mcpCall(1, "search_datasets", {
      query: `SIRENE ${sector} entreprises`,
      page_size: 5,
    })
    const datasetId = extractFirstDatasetId(searchData)
    if (!datasetId) return []

    const resourcesData = await mcpCall(2, "list_dataset_resources", { dataset_id: datasetId })
    const resourceId = extractCsvResourceId(resourcesData)
    if (!resourceId) return []

    const dataRes = await mcpCall(3, "query_resource_data", {
      question: `Entreprises du secteur ${sector} ${region ? `en ${region}` : "en France"} actives`,
      resource_id: resourceId,
      page_size: limit,
    })

    const content = (dataRes as { result?: { content?: Array<{ text?: string }> } })
      ?.result?.content?.[0]?.text ?? "[]"
    const rows = JSON.parse(content) as Record<string, unknown>[]

    return rows.map(mapRawToSearchResult)
  }
}
