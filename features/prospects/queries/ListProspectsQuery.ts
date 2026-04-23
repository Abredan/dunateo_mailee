export type ListProspectsQuery = {
  campaignId: string
  status?: string
  page?: number
  pageSize?: number
}

export type ProspectDto = {
  id: string
  companyName: string
  ownerName: string | null
  email: string | null
  city: string | null
  sector: string | null
  status: string
  score: number | null
  lastContactedAt: Date | null
}
