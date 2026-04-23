import { eq, and } from "drizzle-orm"
import { Resend } from "resend"
import { inngest } from "../client"
import { db } from "@/infrastructure/db"
import { campaigns, prospects, emailJobs, unsubscribes } from "@/infrastructure/db/schema"
import { generateEmail } from "@/lib/ai/generate-email"

const resend = new Resend(process.env.RESEND_API_KEY)

export const sendCampaignEmails = inngest.createFunction(
  {
    id: "send-campaign-emails",
    triggers: [{ event: "campaign/launch" }],
    retries: 3,
    throttle: {
      limit: 50,
      period: "1m",
      key: "event.data.userId",
    },
    concurrency: {
      limit: 5,
      key: "event.data.campaignId",
    },
  },
  async ({ event, step, logger }) => {
    const { campaignId, userId } = event.data as { campaignId: string; userId: string }

    const campaign = await step.run("fetch-campaign", async () => {
      return db.query.campaigns.findFirst({ where: eq(campaigns.id, campaignId) })
    })

    if (!campaign) throw new Error(`Campaign ${campaignId} not found`)

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const campaignProspects: typeof prospects.$inferSelect[] = (await step.run("fetch-prospects", async () => {
      return db.select().from(prospects).where(eq(prospects.campaignId, campaignId))
    })) as any

    logger.info(`Sending to ${campaignProspects.length} prospects`)

    for (const prospect of campaignProspects) {
      await step.run(`generate-send-${prospect.id}`, async () => {
        const isUnsubscribed = await db
          .select()
          .from(unsubscribes)
          .where(eq(unsubscribes.email, prospect.email!))
        if (isUnsubscribed.length) {
          return { skipped: true }
        }

        const { subject, bodyHtml, bodyText } = await generateEmail({ prospect, campaignId, step: 1 })

        const response = await resend.emails.send({
          from: `${campaign.saasContext?.senderName} <${campaign.saasContext?.fromEmail}>`,
          to: prospect.email!,
          replyTo: campaign.saasContext?.fromEmail,
          subject,
          html: bodyHtml,
          text: bodyText,
          tags: [
            { name: "campaign", value: campaignId },
            { name: "step", value: "1" },
          ],
        })

        const resendId = response.data?.id

        await db.insert(emailJobs).values({
          prospectId: prospect.id,
          campaignId,
          step: 1,
          resendEmailId: resendId ?? null,
          subject,
          bodyHtml,
          bodyText,
          status: "sent",
          sentAt: new Date(),
        })

        await db
          .update(prospects)
          .set({ status: "emailed", lastContactedAt: new Date() })
          .where(eq(prospects.id, prospect.id))
      })

      await step.sleep(`throttle-${prospect.id}`, "2s")
    }

    if (campaign.sequenceSteps && campaign.sequenceSteps > 1) {
      const delayMap: Record<number, string> = { 2: "3d", 3: "7d", 4: "14d" }
      for (let s = 2; s <= campaign.sequenceSteps; s++) {
        await inngest.send({
          name: "campaign/sequence-step",
          data: { campaignId, userId, stepNumber: s, delayDays: delayMap[s] },
        })
      }
    }

    await db
      .update(campaigns)
      .set({ status: "active", totalSent: campaignProspects.length, launchedAt: new Date() })
      .where(eq(campaigns.id, campaignId))

    return { sent: campaignProspects.length }
  },
)
