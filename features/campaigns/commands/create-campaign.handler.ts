import { DrizzleCampaignRepository } from "../adapters/DrizzleCampaignRepository.adapter"
import { isWithinLimits } from "@/lib/stripe/plans"
import { db } from "@/infrastructure/db"
import { users } from "@/infrastructure/db/schema"
import { eq } from "drizzle-orm"
import type { CreateCampaignCommand } from "./CreateCampaignCommand"
import type { Campaign } from "@/infrastructure/db/schema"

const repository = new DrizzleCampaignRepository()

export async function createCampaignHandler(command: CreateCampaignCommand): Promise<Campaign> {
  const user = await db.query.users.findFirst({ where: eq(users.id, command.userId) })
  const plan = user?.plan ?? "free"

  const activeCount = await repository.countActive(command.userId)
  if (!isWithinLimits(plan, "activeCampaigns", activeCount + 1)) {
    throw new Error(`Plan limit reached: your ${plan} plan allows limited active campaigns.`)
  }

  return repository.save({
    userId: command.userId,
    name: command.name,
    mode: command.mode,
    sector: command.sector,
    region: command.region ?? null,
    targetSize: command.targetSize ?? null,
    targetPersona: command.targetPersona ?? null,
    saasContext: command.saasContext ?? null,
    sequenceSteps: command.sequenceSteps ?? 1,
    language: command.language ?? "fr",
    status: "draft",
    totalProspects: 0,
    totalSent: 0,
    totalOpened: 0,
    totalReplied: 0,
    launchedAt: null,
  })
}
