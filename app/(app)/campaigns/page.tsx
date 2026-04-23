import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { listCampaignsHandler } from "@/features/campaigns/queries/list-campaigns.handler"
import { Card, CardContent } from "@/shared/components/ui/card"
import { Badge } from "@/shared/components/ui/badge"
import { Button } from "@/shared/components/ui/button"
import Link from "next/link"
import { IconPlus } from "@tabler/icons-react"

export default async function CampaignsPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect("/login")

  const campaigns = await listCampaignsHandler({ userId: session.user.id })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Campaigns</h1>
        <Button size="sm" render={<Link href="/campaigns/new" />}>
          <IconPlus className="size-4 mr-1" />
          New campaign
        </Button>
      </div>

      {campaigns.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center space-y-3">
            <p className="text-muted-foreground">No campaigns yet.</p>
            <Button render={<Link href="/campaigns/new" />}>
              Create your first campaign
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {campaigns.map((campaign) => (
            <Link key={campaign.id} href={`/campaigns/${campaign.id}`}>
              <Card className="hover:bg-muted/50 transition-colors">
                <CardContent className="flex items-center justify-between py-4">
                  <div className="space-y-0.5">
                    <p className="font-medium">{campaign.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {campaign.sector} · {campaign.mode.toUpperCase()} · {campaign.sequenceSteps} step{campaign.sequenceSteps > 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-6 text-sm text-muted-foreground">
                    <div className="text-right hidden sm:block">
                      <p>{campaign.totalSent} sent</p>
                      <p>{campaign.totalOpened} opened</p>
                    </div>
                    <Badge
                      variant={
                        campaign.status === "active" ? "default" :
                        campaign.status === "draft" ? "secondary" : "outline"
                      }
                    >
                      {campaign.status}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
