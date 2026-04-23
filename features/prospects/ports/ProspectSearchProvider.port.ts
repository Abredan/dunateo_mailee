import type { Prospect } from "@/infrastructure/db/schema"

export type SearchProspectsParams = {
  sector: string
  region?: string
  size?: string
  keyword?: string
  limit?: number
}

export type SearchResult = Pick<
  Prospect,
  "companyName" | "siret" | "siren" | "sector" | "apeCode" | "city" | "postalCode" | "address" | "ownerName" | "email" | "website" | "rawData"
>

export interface ProspectSearchProvider {
  search(params: SearchProspectsParams): Promise<SearchResult[]>
}
