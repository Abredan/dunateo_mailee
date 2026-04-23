import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { db } from "@/infrastructure/db"
import { campaigns } from "@/infrastructure/db/schema"
import { eq } from "drizzle-orm"
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card"

export default async function AnalyticsPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect("/login")

  const userId = session.user.id

  const userCampaigns = await db
    .select({
      id: campaigns.id,
      name: campaigns.name,
      totalSent: campaigns.totalSent,
      totalOpened: campaigns.totalOpened,
      totalReplied: campaigns.totalReplied,
      status: campaigns.status,
    })
    .from(campaigns)
    .where(eq(campaigns.userId, userId))

  const totals = userCampaigns.reduce(
    (acc, c) => ({
      sent: acc.sent + (c.totalSent ?? 0),
      opened: acc.opened + (c.totalOpened ?? 0),
      replied: acc.replied + (c.totalReplied ?? 0),
    }),
    { sent: 0, opened: 0, replied: 0 },
  )

  const openRate = totals.sent > 0 ? ((totals.opened / totals.sent) * 100).toFixed(1) : "0"
  const replyRate = totals.sent > 0 ? ((totals.replied / totals.sent) * 100).toFixed(1) : "0"

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Analytics</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Emails sent" value={totals.sent.toLocaleString()} />
        <StatCard label="Opened" value={totals.opened.toLocaleString()} />
        <StatCard label="Open rate" value={`${openRate}%`} />
        <StatCard label="Reply rate" value={`${replyRate}%`} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">By campaign</CardTitle>
        </CardHeader>
        <CardContent>
          {userCampaigns.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">No campaigns yet.</p>
          ) : (
            <div className="divide-y">
              {userCampaigns.map((c) => {
                const sent = c.totalSent ?? 0
                const opened = c.totalOpened ?? 0
                const replied = c.totalReplied ?? 0
                const or = sent > 0 ? ((opened / sent) * 100).toFixed(1) : "0"
                return (
                  <div key={c.id} className="flex items-center justify-between py-3 text-sm">
                    <span className="font-medium">{c.name}</span>
                    <div className="flex gap-6 text-muted-foreground">
                      <span>{sent} sent</span>
                      <span>{or}% open</span>
                      <span>{replied} replies</span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent className="pt-6">
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-sm text-muted-foreground mt-1">{label}</p>
      </CardContent>
    </Card>
  )
}
