import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { notFound, redirect } from "next/navigation"
import { db } from "@/infrastructure/db"
import { campaigns } from "@/infrastructure/db/schema"
import { eq } from "drizzle-orm"
import { listProspectsHandler } from "@/features/prospects/queries/list-prospects.handler"
import { CampaignActions } from "@/features/campaigns/components/CampaignActions"
import { Badge } from "@/shared/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table"

type Params = { params: Promise<{ id: string }> }

export default async function CampaignDetailPage({ params }: Params) {
  const { id } = await params
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect("/login")

  const campaign = await db.query.campaigns.findFirst({ where: eq(campaigns.id, id) })
  if (!campaign || campaign.userId !== session.user.id) notFound()

  const prospects = await listProspectsHandler({ campaignId: id })

  const openRate = campaign.totalSent && campaign.totalSent > 0
    ? Math.round(((campaign.totalOpened ?? 0) / campaign.totalSent) * 100)
    : 0

  const replyRate = campaign.totalSent && campaign.totalSent > 0
    ? Math.round(((campaign.totalReplied ?? 0) / campaign.totalSent) * 100)
    : 0

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold">{campaign.name}</h1>
            <Badge variant={campaign.status === "active" ? "default" : "secondary"}>
              {campaign.status}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            {campaign.sector} · {campaign.mode?.toUpperCase()} · {campaign.sequenceSteps} step{campaign.sequenceSteps !== 1 ? "s" : ""}
          </p>
        </div>
        <CampaignActions campaignId={id} userId={session.user.id} status={campaign.status ?? "draft"} />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Prospects" value={campaign.totalProspects ?? 0} />
        <StatCard title="Sent" value={campaign.totalSent ?? 0} />
        <StatCard title="Open rate" value={`${openRate}%`} />
        <StatCard title="Reply rate" value={`${replyRate}%`} />
      </div>

      <Tabs defaultValue="prospects">
        <TabsList>
          <TabsTrigger value="prospects">Prospects ({prospects.length})</TabsTrigger>
          <TabsTrigger value="details">Campaign details</TabsTrigger>
        </TabsList>

        <TabsContent value="prospects" className="mt-4">
          {prospects.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                No prospects imported yet. Launch the campaign to search via MCP data.gouv.fr.
              </CardContent>
            </Card>
          ) : (
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Company</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>City</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Score</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {prospects.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">{p.companyName}</TableCell>
                      <TableCell>{p.ownerName ?? "—"}</TableCell>
                      <TableCell className="text-muted-foreground">{p.email ?? "—"}</TableCell>
                      <TableCell>{p.city ?? "—"}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">{p.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right">{p.score ?? "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="details" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>SaaS context</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {Object.entries(campaign.saasContext ?? {}).map(([key, value]) => (
                <div key={key} className="flex justify-between gap-4">
                  <span className="text-muted-foreground capitalize">{key.replace(/([A-Z])/g, " $1").trim()}</span>
                  <span className="font-medium text-right">{value as string}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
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
