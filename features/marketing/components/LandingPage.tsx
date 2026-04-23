import Link from "next/link"
import { cn } from "@/shared/lib/utils"
import { Button } from "@/shared/components/ui/button"
import { Badge } from "@/shared/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card"
import {
  IconSparkles,
  IconMailFast,
  IconSearch,
  IconChartBar,
  IconCreditCard,
  IconUsers,
  IconArrowRight,
  IconCheck,
} from "@tabler/icons-react"

type FeatureCard = {
  icon: React.ReactNode
  title: string
  description: string
}

const features: FeatureCard[] = [
  {
    icon: <IconSparkles className="size-5 text-primary" />,
    title: "AI-generated emails",
    description:
      "Let the AI craft compelling, personalised outreach emails based on each prospect's company profile. No more copy-paste templates.",
  },
  {
    icon: <IconMailFast className="size-5 text-primary" />,
    title: "Multi-step sequences",
    description:
      "Build automated follow-up sequences that keep your pipeline warm without any manual effort. Set delays, conditions, and branching.",
  },
  {
    icon: <IconSearch className="size-5 text-primary" />,
    title: "SIRENE prospect discovery",
    description:
      "Tap into official French company data to identify and filter your ideal accounts by NAF code, headcount, revenue, and location.",
  },
  {
    icon: <IconChartBar className="size-5 text-primary" />,
    title: "Open & click tracking",
    description:
      "Know exactly who opened your email and when they clicked. Focus your energy on the leads that are already warm.",
  },
  {
    icon: <IconCreditCard className="size-5 text-primary" />,
    title: "Stripe billing built-in",
    description:
      "Plans and payments handled natively with Stripe. Upgrade, downgrade, or cancel from within the app — no invoices to chase.",
  },
  {
    icon: <IconUsers className="size-5 text-primary" />,
    title: "Team-ready",
    description:
      "Invite colleagues, share campaigns and prospects, and work on deals together without stepping on each other's toes.",
  },
]

type Step = {
  number: string
  title: string
  description: string
}

const steps: Step[] = [
  {
    number: "01",
    title: "Discover your prospects",
    description:
      "Search millions of verified companies using SIRENE data. Filter by industry, size, and geography to build a laser-focused target list.",
  },
  {
    number: "02",
    title: "Generate personalised sequences",
    description:
      "The AI writes a unique multi-step email sequence for every prospect. Review, tweak, and launch in minutes — not days.",
  },
  {
    number: "03",
    title: "Track results and close deals",
    description:
      "Monitor opens, clicks, and replies in real time. ProspectAI surfaces the hottest leads so you always know who to call first.",
  },
]

type Stat = {
  value: string
  label: string
}

const stats: Stat[] = [
  { value: "10k+", label: "Emails sent" },
  { value: "35%", label: "Avg. open rate" },
  { value: "3x", label: "Faster outreach" },
]

function StatCard({ stat }: { stat: Stat }) {
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <span className="font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
        {stat.value}
      </span>
      <span className="text-xs text-muted-foreground">{stat.label}</span>
    </div>
  )
}

function FeatureCardItem({ feature }: { feature: FeatureCard }) {
  return (
    <Card className="h-full transition-shadow hover:shadow-md">
      <CardHeader>
        <div className="mb-2 flex size-9 items-center justify-center rounded-md bg-primary/10">
          {feature.icon}
        </div>
        <CardTitle className="text-sm">{feature.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-xs text-muted-foreground">{feature.description}</p>
      </CardContent>
    </Card>
  )
}

function StepItem({ step, isLast }: { step: Step; isLast: boolean }) {
  return (
    <div className="flex gap-6">
      <div className="flex flex-col items-center">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
          {step.number}
        </div>
        {!isLast && <div className="mt-2 w-px flex-1 bg-border" />}
      </div>
      <div className={cn("pb-10", isLast && "pb-0")}>
        <h3 className="font-heading text-sm font-semibold text-foreground">{step.title}</h3>
        <p className="mt-1 text-xs text-muted-foreground">{step.description}</p>
      </div>
    </div>
  )
}

export function LandingPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-background pb-24 pt-20 sm:pt-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
          <div className="absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-primary/8 blur-3xl" />
        </div>

        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <Badge variant="outline" className="mb-6 gap-1.5 px-3 py-1">
            <IconSparkles className="size-3 text-primary" />
            AI-powered email prospecting
          </Badge>

          <h1 className="font-heading text-4xl font-bold tracking-tight text-foreground sm:text-6xl lg:text-7xl">
            Reach the right people,{" "}
            <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              automatically.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-sm text-muted-foreground sm:text-base">
            ProspectAI discovers your ideal accounts, writes personalised email sequences with AI,
            and tracks every open and click — so your team spends time closing, not copy-pasting.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/register">
              <Button size="lg" className="gap-1.5 px-6 py-5 text-sm">
                Get started free
                <IconArrowRight className="size-3.5" />
              </Button>
            </Link>
            <Link href="/pricing">
              <Button variant="outline" size="lg" className="px-6 py-5 text-sm">
                See pricing
              </Button>
            </Link>
          </div>

          <p className="mt-4 text-xs text-muted-foreground">
            No credit card required &nbsp;·&nbsp; Free plan available
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-border/60 bg-muted/30 py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="grid grid-cols-3 divide-x divide-border/60">
            {stats.map((stat) => (
              <StatCard key={stat.label} stat={stat} />
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-12 text-center">
            <Badge variant="outline" className="mb-4">
              Features
            </Badge>
            <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Everything you need to fill your pipeline
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-xs text-muted-foreground sm:text-sm">
              From prospect discovery to deal close, ProspectAI handles the heavy lifting so your
              team can focus on conversations that matter.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <FeatureCardItem key={feature.title} feature={feature} />
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-muted/30 py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-16 lg:grid-cols-2 lg:items-start">
            <div>
              <Badge variant="outline" className="mb-4">
                How it works
              </Badge>
              <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                From zero to booked meetings in three steps
              </h2>
              <p className="mt-3 text-xs text-muted-foreground sm:text-sm">
                ProspectAI removes the manual grind between finding a company and landing the call.
              </p>
            </div>

            <div className="mt-4 lg:mt-0">
              {steps.map((step, index) => (
                <StepItem key={step.number} step={step} isLast={index === steps.length - 1} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="relative overflow-hidden rounded-2xl bg-primary px-8 py-14 text-center shadow-lg sm:px-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-0"
            >
              <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/5 blur-2xl" />
              <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-white/5 blur-2xl" />
            </div>

            <div className="relative z-10">
              <h2 className="font-heading text-2xl font-bold tracking-tight text-primary-foreground sm:text-3xl">
                Start prospecting smarter today
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-xs text-primary-foreground/80 sm:text-sm">
                Join teams already using ProspectAI to close more deals with less effort. Get started
                for free — no credit card required.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link href="/register">
                  <Button
                    size="lg"
                    variant="secondary"
                    className="gap-1.5 px-6 py-5 text-sm font-semibold"
                  >
                    Create your free account
                    <IconArrowRight className="size-3.5" />
                  </Button>
                </Link>
              </div>

              <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-primary-foreground/70">
                {["Free plan available", "No credit card required", "Cancel anytime"].map(
                  (item) => (
                    <li key={item} className="flex items-center gap-1.5">
                      <IconCheck className="size-3" />
                      {item}
                    </li>
                  )
                )}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
