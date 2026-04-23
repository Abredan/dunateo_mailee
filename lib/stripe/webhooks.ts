import Stripe from "stripe"
import { eq } from "drizzle-orm"
import { stripe } from "./client"
import { db } from "@/infrastructure/db"
import { users, subscriptions } from "@/infrastructure/db/schema"
import type { Plan } from "./plans"

export async function constructWebhookEvent(body: string, signature: string): Promise<Stripe.Event> {
  return stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!)
}

export async function handleStripeWebhook(event: Stripe.Event) {
  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session
      const plan = session.metadata?.plan as Plan
      const userId = session.metadata?.userId
      if (!userId) break
      await db
        .update(users)
        .set({
          plan,
          stripeCustomerId: session.customer as string,
          stripeSubscriptionId: session.subscription as string,
          subscriptionStatus: "active",
        })
        .where(eq(users.id, userId))
      break
    }

    case "customer.subscription.updated": {
      const sub = event.data.object as Stripe.Subscription
      await db
        .update(subscriptions)
        .set({
          status: sub.status,
          currentPeriodStart: new Date(sub.items.data[0].current_period_start * 1000),
          currentPeriodEnd: new Date(sub.items.data[0].current_period_end * 1000),
          cancelAtPeriodEnd: sub.cancel_at_period_end,
          updatedAt: new Date(),
        })
        .where(eq(subscriptions.stripeSubscriptionId, sub.id))
      break
    }

    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription
      await db
        .update(users)
        .set({ plan: "free", subscriptionStatus: "canceled" })
        .where(eq(users.stripeSubscriptionId, sub.id))
      break
    }

    case "invoice.payment_failed": {
      const invoice = event.data.object as Stripe.Invoice
      await db
        .update(users)
        .set({ subscriptionStatus: "past_due" })
        .where(eq(users.stripeCustomerId, invoice.customer as string))
      break
    }
  }
}
