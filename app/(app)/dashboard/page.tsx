import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { listCampaignsHandler } from "@/features/campaigns/queries/list-campaigns.handler"
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card"
import { Badge } from "@/shared/components/ui/badge"
import Link from "next/link"
import { Button } from "@/shared/components/ui/button"
import { IconPlus } from "@tabler/icons-react"

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect("/login")

  const campaigns = await listCampaignsHandler({ userId: session.user.id })

  const stats = {
    total: campaigns.length,
    active: campaigns.filter((c) => c.status === "active").length,
    totalSent: campaigns.reduce((acc, c) => acc + c.totalSent, 0),
    totalOpened: campaigns.reduce((acc, c) => acc + c.totalOpened, 0),
  }

  const openRate = stats.totalSent > 0 ? Math.round((stats.totalOpened / stats.totalSent) * 100) : 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <Button size="sm" render={<Link href="/campaigns/new" />}>
          <IconPlus className="size-4 mr-1" />
          New campaign
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total campaigns" value={stats.total} />
        <StatCard title="Active" value={stats.active} />
        <StatCard title="Emails sent" value={stats.totalSent} />
        <StatCard title="Open rate" value={`${openRate}%`} />
      </div>

      <div className="space-y-2">
        <h2 className="text-lg font-medium">Recent campaigns</h2>
        {campaigns.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              No campaigns yet.{" "}
              <Link href="/campaigns/new" className="underline underline-offset-4 text-foreground">
                Create your first one
              </Link>
              .
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3">
            {campaigns.slice(0, 5).map((campaign) => (
              <Link key={campaign.id} href={`/campaigns/${campaign.id}`}>
                <Card className="hover:bg-muted/50 transition-colors">
                  <CardContent className="flex items-center justify-between py-4">
                    <div>
                      <p className="font-medium">{campaign.name}</p>
                      <p className="text-sm text-muted-foreground">{campaign.sector} · {campaign.mode.toUpperCase()}</p>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>{campaign.totalSent} sent</span>
                      <StatusBadge status={campaign.status} />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function StatCard({ title, value }: { title: string; value: string | number }) {
  return (
    <Card>
      <CardHeader className="pb-1">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-bold">{value}</p>
      </CardContent>
    </Card>
  )
}

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    active: "default",
    draft: "secondary",
    paused: "outline",
    completed: "secondary",
    archived: "outline",
  }
  return <Badge variant={variants[status] ?? "secondary"}>{status}</Badge>
}
