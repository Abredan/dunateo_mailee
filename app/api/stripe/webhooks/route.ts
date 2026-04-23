import { NextRequest, NextResponse } from "next/server"
import { constructWebhookEvent, handleStripeWebhook } from "@/lib/stripe/webhooks"

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = request.headers.get("stripe-signature")

  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 })
  }

  try {
    const event = await constructWebhookEvent(body, signature)
    await handleStripeWebhook(event)
    return NextResponse.json({ received: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Webhook error"
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
