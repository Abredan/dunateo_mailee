import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { CampaignWizard } from "@/features/campaigns/components/CampaignWizard"

export default async function NewCampaignPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect("/login")

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">New campaign</h1>
      <CampaignWizard userId={session.user.id} />
    </div>
  )
}
