import type { Campaign } from "@/infrastructure/db/schema"

export interface CampaignRepository {
  findById(id: string): Promise<Campaign | undefined>
  findByUser(userId: string): Promise<Campaign[]>
  save(campaign: Omit<Campaign, "id" | "createdAt" | "updatedAt">): Promise<Campaign>
  update(id: string, data: Partial<Campaign>): Promise<void>
  delete(id: string): Promise<void>
  countActive(userId: string): Promise<number>
}
