"use server"

import { redirect } from "next/navigation"
import { createCampaignHandler } from "./commands/create-campaign.handler"
import { launchCampaignHandler } from "./commands/launch-campaign.handler"
import { DrizzleCampaignRepository } from "./adapters/DrizzleCampaignRepository.adapter"
import type { CreateCampaignCommand } from "./commands/CreateCampaignCommand"

const repository = new DrizzleCampaignRepository()

export async function createCampaign(command: CreateCampaignCommand) {
  const campaign = await createCampaignHandler(command)
  redirect(`/campaigns/${campaign.id}`)
}

export async function launchCampaign(campaignId: string, userId: string) {
  await launchCampaignHandler(campaignId, userId)
}

export async function pauseCampaign(campaignId: string, userId: string) {
  const campaign = await repository.findById(campaignId)
  if (!campaign || campaign.userId !== userId) throw new Error("Forbidden")
  await repository.update(campaignId, { status: "paused" })
}

export async function deleteCampaign(campaignId: string, userId: string) {
  const campaign = await repository.findById(campaignId)
  if (!campaign || campaign.userId !== userId) throw new Error("Forbidden")
  await repository.delete(campaignId)
}
