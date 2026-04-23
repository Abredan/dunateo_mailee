import { eq } from "drizzle-orm"
import { db } from "@/infrastructure/db"
import { campaigns } from "@/infrastructure/db/schema"
import type { ListCampaignsQuery, CampaignDto } from "./ListCampaignsQuery"

export async function listCampaignsHandler(query: ListCampaignsQuery): Promise<CampaignDto[]> {
  const rows = await db
    .select({
      id: campaigns.id,
      name: campaigns.name,
      mode: campaigns.mode,
      sector: campaigns.sector,
      status: campaigns.status,
      totalProspects: campaigns.totalProspects,
      totalSent: campaigns.totalSent,
      totalOpened: campaigns.totalOpened,
      totalReplied: campaigns.totalReplied,
      sequenceSteps: campaigns.sequenceSteps,
      createdAt: campaigns.createdAt,
      launchedAt: campaigns.launchedAt,
    })
    .from(campaigns)
    .where(eq(campaigns.userId, query.userId))

  return rows.map((r) => ({
    ...r,
    status: r.status ?? "draft",
    totalProspects: r.totalProspects ?? 0,
    totalSent: r.totalSent ?? 0,
    totalOpened: r.totalOpened ?? 0,
    totalReplied: r.totalReplied ?? 0,
    sequenceSteps: r.sequenceSteps ?? 1,
    createdAt: r.createdAt ?? new Date(),
  }))
}
