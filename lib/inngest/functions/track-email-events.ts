import { eq } from "drizzle-orm"
import { inngest } from "../client"
import { db } from "@/infrastructure/db"
import { emailJobs, prospects } from "@/infrastructure/db/schema"

export const trackEmailEvents = inngest.createFunction(
  {
    id: "track-email-events",
    triggers: [{ event: "resend/event.received" }],
  },
  async ({ event, step }) => {
    const { type, data } = event.data as { type: string; data: { email_id: string } }

    if (type === "email.opened") {
      await step.run("mark-opened", async () => {
        await db
          .update(emailJobs)
          .set({ openedAt: new Date() })
          .where(eq(emailJobs.resendEmailId, data.email_id))

        const job = await db.query.emailJobs.findFirst({
          where: eq(emailJobs.resendEmailId, data.email_id),
        })
        if (job) {
          await db.update(prospects).set({ status: "opened" }).where(eq(prospects.id, job.prospectId))
        }
      })
    }

    if (type === "email.clicked") {
      await step.run("mark-clicked", async () => {
        await db
          .update(emailJobs)
          .set({ clickedAt: new Date() })
          .where(eq(emailJobs.resendEmailId, data.email_id))

        const job = await db.query.emailJobs.findFirst({
          where: eq(emailJobs.resendEmailId, data.email_id),
        })
        if (job) {
          await db.update(prospects).set({ status: "clicked" }).where(eq(prospects.id, job.prospectId))
        }
      })
    }

    if (type === "email.bounced") {
      await step.run("mark-bounced", async () => {
        await db
          .update(emailJobs)
          .set({ bouncedAt: new Date(), status: "failed" })
          .where(eq(emailJobs.resendEmailId, data.email_id))

        const job = await db.query.emailJobs.findFirst({
          where: eq(emailJobs.resendEmailId, data.email_id),
        })
        if (job) {
          await db.update(prospects).set({ status: "bounced" }).where(eq(prospects.id, job.prospectId))
        }
      })
    }
  },
)
