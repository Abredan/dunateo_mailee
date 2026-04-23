export type ListCampaignsQuery = {
  userId: string
}

export type CampaignDto = {
  id: string
  name: string
  mode: string
  sector: string
  status: string
  totalProspects: number
  totalSent: number
  totalOpened: number
  totalReplied: number
  sequenceSteps: number
  createdAt: Date
  launchedAt: Date | null
}
