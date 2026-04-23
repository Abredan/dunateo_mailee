import type { Prospect } from "@/infrastructure/db/schema"

export interface ProspectRepository {
  findById(id: string): Promise<Prospect | undefined>
  findByCampaign(campaignId: string): Promise<Prospect[]>
  save(prospect: Omit<Prospect, "id" | "createdAt">): Promise<Prospect>
  saveMany(prospects: Omit<Prospect, "id" | "createdAt">[]): Promise<Prospect[]>
  updateStatus(id: string, status: Prospect["status"]): Promise<void>
  delete(id: string): Promise<void>
}
