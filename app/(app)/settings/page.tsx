import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { db } from "@/infrastructure/db"
import { users } from "@/infrastructure/db/schema"
import { eq } from "drizzle-orm"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/shared/components/ui/card"
import { Badge } from "@/shared/components/ui/badge"
import { getPlanLimits } from "@/lib/stripe/plans"

export default async function SettingsPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect("/login")

  const user = await db.query.users.findFirst({ where: eq(users.id, session.user.id) })

  const plan = (user?.plan ?? "free") as "free" | "starter" | "growth" | "scale"
  const limits = getPlanLimits(plan)

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-semibold">Settings</h1>

      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <Row label="Name" value={session.user.name ?? "—"} />
          <Row label="Email" value={session.user.email} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Plan</CardTitle>
          <CardDescription>Your current subscription</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <Badge variant={plan === "free" ? "secondary" : "default"} className="capitalize">
              {plan}
            </Badge>
            {plan === "free" && (
              <span className="text-sm text-muted-foreground">Upgrade to send more emails</span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <LimitRow label="Active campaigns" value={limits.activeCampaigns === -1 ? "Unlimited" : String(limits.activeCampaigns)} />
            <LimitRow label="Prospects / month" value={limits.prospectsPerMonth === -1 ? "Unlimited" : limits.prospectsPerMonth.toLocaleString()} />
            <LimitRow label="Sequence steps" value={String(limits.sequenceSteps)} />
            <LimitRow label="Team members" value={limits.teamMembers === -1 ? "Unlimited" : String(limits.teamMembers)} />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  )
}

function LimitRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border px-3 py-2">
      <p className="text-muted-foreground text-xs">{label}</p>
      <p className="font-medium mt-0.5">{value}</p>
    </div>
  )
}
