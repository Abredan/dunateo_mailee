import { serve } from "inngest/next"
import { inngest } from "@/lib/inngest/client"
import { sendCampaignEmails } from "@/lib/inngest/functions/send-campaign"
import { sendSequenceStep } from "@/lib/inngest/functions/send-sequence-step"
import { trackEmailEvents } from "@/lib/inngest/functions/track-email-events"

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [sendCampaignEmails, sendSequenceStep, trackEmailEvents],
})
