import { eq, and } from "drizzle-orm"
import { Resend } from "resend"
import { inngest } from "../client"
import { db } from "@/infrastructure/db"
import { prospects, emailJobs } from "@/infrastructure/db/schema"
import { generateEmail } from "@/lib/ai/generate-email"

const resend = new Resend(process.env.RESEND_API_KEY)

export const sendSequenceStep = inngest.createFunction(
  {
    id: "send-sequence-step",
    triggers: [{ event: "campaign/sequence-step" }],
    retries: 2,
  },
  async ({ event, step }) => {
    const { campaignId, stepNumber, delayDays } = event.data as {
      campaignId: string
      stepNumber: number
      delayDays: string
    }

    await step.sleep("wait-delay", delayDays)

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const pendingProspects: typeof prospects.$inferSelect[] = (await step.run("fetch-pending", async () => {
      return db
        .select()
        .from(prospects)
        .where(and(eq(prospects.campaignId, campaignId), eq(prospects.status, "emailed")))
    })) as any

    for (const prospect of pendingProspects) {
      await step.run(`followup-${prospect.id}-step${stepNumber}`, async () => {
        const { subject, bodyHtml, bodyText } = await generateEmail({
          prospect,
          campaignId,
          step: stepNumber,
          isFollowUp: true,
        })

        await resend.emails.send({
          from: `noreply <${process.env.RESEND_FROM_EMAIL}>`,
          to: prospect.email!,
          subject,
          html: bodyHtml,
          text: bodyText,
        })

        await db.insert(emailJobs).values({
          prospectId: prospect.id,
          campaignId,
          step: stepNumber,
          subject,
          bodyHtml,
          bodyText,
          status: "sent",
          sentAt: new Date(),
        })
      })

      await step.sleep(`throttle-${prospect.id}`, "1s")
    }

    return { processed: pendingProspects.length }
  },
)
