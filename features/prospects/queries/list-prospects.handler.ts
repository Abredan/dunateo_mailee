import { eq, and } from "drizzle-orm"
import { db } from "@/infrastructure/db"
import { prospects } from "@/infrastructure/db/schema"
import type { Prospect } from "@/infrastructure/db/schema"
import type { ListProspectsQuery, ProspectDto } from "./ListProspectsQuery"

export async function listProspectsHandler(query: ListProspectsQuery): Promise<ProspectDto[]> {
  const conditions = [eq(prospects.campaignId, query.campaignId)]
  if (query.status) {
    conditions.push(eq(prospects.status, query.status as NonNullable<Prospect["status"]>))
  }

  const rows = await db
    .select({
      id: prospects.id,
      companyName: prospects.companyName,
      ownerName: prospects.ownerName,
      email: prospects.email,
      city: prospects.city,
      sector: prospects.sector,
      status: prospects.status,
      score: prospects.score,
      lastContactedAt: prospects.lastContactedAt,
    })
    .from(prospects)
    .where(and(...conditions))

  return rows.map((r) => ({
    ...r,
    status: r.status ?? "pending",
  }))
}
