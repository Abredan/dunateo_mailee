export type Plan = "free" | "starter" | "growth" | "scale"

export type PlanLimits = {
  prospectsPerMonth: number
  activeCampaigns: number
  sequenceSteps: number
  teamMembers: number
}

export const PLANS: Record<Exclude<Plan, "free">, {
  name: string
  monthlyPriceId: string
  yearlyPriceId: string
  limits: PlanLimits
}> = {
  starter: {
    name: "Starter",
    monthlyPriceId: process.env.STRIPE_STARTER_MONTHLY_PRICE_ID!,
    yearlyPriceId: process.env.STRIPE_STARTER_YEARLY_PRICE_ID!,
    limits: { prospectsPerMonth: 500, activeCampaigns: 3, sequenceSteps: 2, teamMembers: 1 },
  },
  growth: {
    name: "Growth",
    monthlyPriceId: process.env.STRIPE_GROWTH_MONTHLY_PRICE_ID!,
    yearlyPriceId: process.env.STRIPE_GROWTH_YEARLY_PRICE_ID!,
    limits: { prospectsPerMonth: 5000, activeCampaigns: -1, sequenceSteps: 4, teamMembers: 5 },
  },
  scale: {
    name: "Scale",
    monthlyPriceId: process.env.STRIPE_SCALE_MONTHLY_PRICE_ID!,
    yearlyPriceId: process.env.STRIPE_SCALE_YEARLY_PRICE_ID!,
    limits: { prospectsPerMonth: -1, activeCampaigns: -1, sequenceSteps: 4, teamMembers: -1 },
  },
}

const FREE_LIMITS: PlanLimits = {
  prospectsPerMonth: 0,
  activeCampaigns: 0,
  sequenceSteps: 1,
  teamMembers: 1,
}

export function getPlanLimits(plan: Plan): PlanLimits {
  if (plan === "free") return FREE_LIMITS
  return PLANS[plan].limits
}

export function isWithinLimits(plan: Plan, key: keyof PlanLimits, value: number): boolean {
  const limits = getPlanLimits(plan)
  const limit = limits[key]
  if (limit === -1) return true
  return value <= limit
}
