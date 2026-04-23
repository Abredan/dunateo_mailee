import { eq, and, inArray } from "drizzle-orm"
import { db } from "@/infrastructure/db"
import { campaigns } from "@/infrastructure/db/schema"
import type { Campaign } from "@/infrastructure/db/schema"
import type { CampaignRepository } from "../ports/CampaignRepository.port"

export class DrizzleCampaignRepository implements CampaignRepository {
  async findById(id: string): Promise<Campaign | undefined> {
    return db.query.campaigns.findFirst({ where: eq(campaigns.id, id) })
  }

  async findByUser(userId: string): Promise<Campaign[]> {
    return db.select().from(campaigns).where(eq(campaigns.userId, userId))
  }

  async save(campaign: Omit<Campaign, "id" | "createdAt" | "updatedAt">): Promise<Campaign> {
    const [created] = await db.insert(campaigns).values(campaign).returning()
    return created
  }

  async update(id: string, data: Partial<Campaign>): Promise<void> {
    await db.update(campaigns).set({ ...data, updatedAt: new Date() }).where(eq(campaigns.id, id))
  }

  async delete(id: string): Promise<void> {
    await db.delete(campaigns).where(eq(campaigns.id, id))
  }

  async countActive(userId: string): Promise<number> {
    const result = await db
      .select()
      .from(campaigns)
      .where(and(eq(campaigns.userId, userId), inArray(campaigns.status, ["active", "paused"])))
    return result.length
  }
}
