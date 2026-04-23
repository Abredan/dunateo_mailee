import { inngest } from "@/lib/inngest/client"
import { DrizzleCampaignRepository } from "../adapters/DrizzleCampaignRepository.adapter"

const repository = new DrizzleCampaignRepository()

export async function launchCampaignHandler(campaignId: string, userId: string): Promise<void> {
  const campaign = await repository.findById(campaignId)
  if (!campaign) throw new Error("Campaign not found")
  if (campaign.userId !== userId) throw new Error("Forbidden")
  if (campaign.status !== "draft" && campaign.status !== "paused") {
    throw new Error("Only draft or paused campaigns can be launched")
  }

  await inngest.send({ name: "campaign/launch", data: { campaignId, userId } })
}
