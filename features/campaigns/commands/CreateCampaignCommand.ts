export type CreateCampaignCommand = {
  userId: string
  name: string
  mode: "b2b" | "b2c"
  sector: string
  region?: string
  targetSize?: string
  targetPersona?: string
  saasContext?: {
    productName: string
    category: string
    valueProposition: string
    socialProof: string
    offer: string
    tone: string
    senderName: string
    fromEmail: string
  }
  sequenceSteps?: number
  language?: string
}
