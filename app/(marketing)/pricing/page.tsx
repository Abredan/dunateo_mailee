import Link from "next/link"
import { SITE } from "@/shared/config/site"
import { Button } from "@/shared/components/ui/button"
import { Badge } from "@/shared/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card"
import { Separator } from "@/shared/components/ui/separator"
import { IconCheck, IconMinus, IconArrowRight } from "@tabler/icons-react"
import { cn } from "@/shared/lib/utils"

type PlanFeature = {
  label: string
  included: boolean
}

type Plan = {
  name: string
  price: string
  period: string
  description: string
  highlight: boolean
  badge: string | null
  cta: string
  href: string
  features: PlanFeature[]
}

const plans: Plan[] = [
  {
    name: "Free",
    price: "€0",
    period: "forever",
    description: "For solo operators who want to try AI-powered outreach with no commitment.",
    highlight: false,
    badge: null,
    cta: "Get started free",
    href: "/register",
    features: [
      { label: "1 campaign", included: true },
      { label: "1 sequence step", included: true },
      { label: "AI email generation", included: true },
      { label: "SIRENE prospect search", included: true },
      { label: "Open & click tracking", included: false },
      { label: "Multiple team members", included: false },
      { label: "Priority support", included: false },
    ],
  },
  {
    name: "Starter",
    price: "€49",
    period: "per month",
    description: "For growing sales reps who need more campaigns and a deeper follow-up flow.",
    highlight: true,
    badge: "Most popular",
    cta: "Start free trial",
    href: "/register?plan=starter",
    features: [
      { label: "3 campaigns", included: true },
      { label: "2 sequence steps", included: true },
      { label: "AI email generation", included: true },
      { label: "SIRENE prospect search", included: true },
      { label: "Open & click tracking", included: true },
      { label: "500 prospects / month", included: true },
      { label: "Multiple team members", included: false },
      { label: "Priority support", included: false },
    ],
  },
  {
    name: "Growth",
    price: "€149",
    period: "per month",
    description: "For teams that need unlimited scale, deeper sequences, and full collaboration.",
    highlight: false,
    badge: null,
    cta: "Start free trial",
    href: "/register?plan=growth",
    features: [
      { label: "Unlimited campaigns", included: true },
      { label: "4 sequence steps", included: true },
      { label: "AI email generation", included: true },
      { label: "SIRENE prospect search", included: true },
      { label: "Open & click tracking", included: true },
      { label: "5 000 prospects / month", included: true },
      { label: "Multiple team members", included: true },
      { label: "Priority support", included: true },
    ],
  },
]

function PlanCard({ plan }: { plan: Plan }) {
  return (
    <Card
      className={cn(
        "relative flex h-full flex-col",
        plan.highlight &&
          "ring-2 ring-primary shadow-lg shadow-primary/10"
      )}
    >
      {plan.badge && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <Badge className="px-3 py-0.5 text-[0.625rem]">{plan.badge}</Badge>
        </div>
      )}

      <CardHeader className="gap-3 pt-6">
        <CardTitle className="text-base">{plan.name}</CardTitle>
        <div className="flex items-end gap-1">
          <span className="font-heading text-3xl font-bold tracking-tight text-foreground">
            {plan.price}
          </span>
          <span className="mb-0.5 text-xs text-muted-foreground">/ {plan.period}</span>
        </div>
        <p className="text-xs text-muted-foreground">{plan.description}</p>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-6">
        <Link href={plan.href} className="block">
          <Button
            variant={plan.highlight ? "default" : "outline"}
            className="w-full gap-1.5"
            size="sm"
          >
            {plan.cta}
            <IconArrowRight className="size-3" />
          </Button>
        </Link>

        <Separator />

        <ul className="flex flex-col gap-2.5">
          {plan.features.map((feature) => (
            <li key={feature.label} className="flex items-center gap-2">
              {feature.included ? (
                <IconCheck className="size-3.5 shrink-0 text-primary" />
              ) : (
                <IconMinus className="size-3.5 shrink-0 text-muted-foreground/40" />
              )}
              <span
                className={cn(
                  "text-xs",
                  feature.included ? "text-foreground" : "text-muted-foreground/50"
                )}
              >
                {feature.label}
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

export default function PricingPage() {
  return (
    <div className="py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Header */}
        <div className="mb-14 text-center">
          <Badge variant="outline" className="mb-4">
            Pricing
          </Badge>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            Simple, transparent pricing
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm text-muted-foreground">
            Start for free and upgrade as you grow. All plans include AI email generation and
            SIRENE prospect search.
          </p>
        </div>

        {/* Plans */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <PlanCard key={plan.name} plan={plan} />
          ))}
        </div>

        {/* Enterprise row */}
        <div className="mt-8 rounded-xl border border-border/60 bg-muted/30 px-6 py-6 sm:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="font-heading text-sm font-semibold text-foreground">Enterprise</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Need custom limits, SSO, a dedicated account manager, or a DPA? We&apos;ll tailor a
                plan around your team.
              </p>
            </div>
            <a href={`mailto:${SITE.contact.email}`}>
              <Button variant="outline" size="sm" className="shrink-0 gap-1.5">
                Contact us
                <IconArrowRight className="size-3" />
              </Button>
            </a>
          </div>
        </div>

        {/* Footer note */}
        <p className="mt-8 text-center text-xs text-muted-foreground">
          All prices are exclusive of VAT. Billed monthly. Cancel anytime.
        </p>
      </div>
    </div>
  )
}
