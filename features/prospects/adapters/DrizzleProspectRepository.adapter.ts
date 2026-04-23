import { eq } from "drizzle-orm"
import { db } from "@/infrastructure/db"
import { prospects } from "@/infrastructure/db/schema"
import type { Prospect } from "@/infrastructure/db/schema"
import type { ProspectRepository } from "../ports/ProspectRepository.port"

export class DrizzleProspectRepository implements ProspectRepository {
  async findById(id: string): Promise<Prospect | undefined> {
    return db.query.prospects.findFirst({ where: eq(prospects.id, id) })
  }

  async findByCampaign(campaignId: string): Promise<Prospect[]> {
    return db.select().from(prospects).where(eq(prospects.campaignId, campaignId))
  }

  async save(prospect: Omit<Prospect, "id" | "createdAt">): Promise<Prospect> {
    const [created] = await db.insert(prospects).values(prospect).returning()
    return created
  }

  async saveMany(items: Omit<Prospect, "id" | "createdAt">[]): Promise<Prospect[]> {
    return db.insert(prospects).values(items).returning()
  }

  async updateStatus(id: string, status: Prospect["status"]): Promise<void> {
    await db.update(prospects).set({ status }).where(eq(prospects.id, id))
  }

  async delete(id: string): Promise<void> {
    await db.delete(prospects).where(eq(prospects.id, id))
  }
}
