import { z } from "zod"

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  NEXT_PUBLIC_APP_URL: z.string().url(),
  NEXT_PUBLIC_APP_NAME: z.string().default("ProspectAI"),

  // Database
  DATABASE_URL: z.string().min(1),
  DATABASE_URL_UNPOOLED: z.string().min(1),

  // Better Auth
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.string().url(),

  // OAuth
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),

  // Inngest
  INNGEST_EVENT_KEY: z.string().min(1),
  INNGEST_SIGNING_KEY: z.string().min(1),
  INNGEST_BASE_URL: z.string().url().optional(),

  // Resend
  RESEND_API_KEY: z.string().min(1),
  RESEND_FROM_EMAIL: z.string().email(),
  RESEND_WEBHOOK_SECRET: z.string().min(1),

  // Anthropic
  ANTHROPIC_API_KEY: z.string().min(1),

  // Stripe
  STRIPE_SECRET_KEY: z.string().min(1),
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: z.string().min(1),
  STRIPE_WEBHOOK_SECRET: z.string().min(1),
  STRIPE_STARTER_MONTHLY_PRICE_ID: z.string().min(1),
  STRIPE_STARTER_YEARLY_PRICE_ID: z.string().min(1),
  STRIPE_GROWTH_MONTHLY_PRICE_ID: z.string().min(1),
  STRIPE_GROWTH_YEARLY_PRICE_ID: z.string().min(1),
  STRIPE_SCALE_MONTHLY_PRICE_ID: z.string().min(1),
  STRIPE_SCALE_YEARLY_PRICE_ID: z.string().min(1),

  // MCP data.gouv.fr
  DATAGOUV_MCP_URL: z.string().url().default("https://mcp.data.gouv.fr/mcp"),

  // Feature flags
  ENABLE_AI_GENERATION: z.coerce.boolean().default(true),
  ENABLE_MCP_SEARCH: z.coerce.boolean().default(true),
  ENABLE_EMAIL_SENDING: z.coerce.boolean().default(false),
  MAX_PROSPECTS_PER_SEARCH: z.coerce.number().int().positive().default(50),
})

type Env = z.infer<typeof envSchema>

function validateEnv(): Env {
  const parsed = envSchema.safeParse(process.env)
  if (!parsed.success) {
    console.error("❌ Invalid environment variables:")
    console.error(parsed.error.flatten().fieldErrors)
    throw new Error("Invalid environment variables. Check logs above.")
  }
  return parsed.data
}

export const env = validateEnv()
