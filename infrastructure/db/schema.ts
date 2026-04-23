import {
  pgTable, pgEnum, text, integer, timestamp,
  boolean, jsonb, uuid, index,
} from "drizzle-orm/pg-core"
import { relations } from "drizzle-orm"

// ── Enums ──────────────────────────────────────────────────────────────────

export const campaignStatusEnum = pgEnum("campaign_status", [
  "draft", "active", "paused", "completed", "archived",
])

export const prospectStatusEnum = pgEnum("prospect_status", [
  "pending", "emailed", "opened", "clicked", "replied", "bounced", "unsubscribed",
])

export const emailJobStatusEnum = pgEnum("email_job_status", [
  "queued", "sending", "sent", "failed", "skipped",
])

export const planEnum = pgEnum("plan", ["free", "starter", "growth", "scale"])

// ── Tables ─────────────────────────────────────────────────────────────────

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name"),
  avatarUrl: text("avatar_url"),
  plan: planEnum("plan").default("free"),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  stripePriceId: text("stripe_price_id"),
  subscriptionStatus: text("subscription_status"),
  trialEndsAt: timestamp("trial_ends_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
})

export const campaigns = pgTable("campaigns", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  name: text("name").notNull(),
  status: campaignStatusEnum("status").default("draft"),
  mode: text("mode").notNull(),
  sector: text("sector").notNull(),
  region: text("region"),
  targetSize: text("target_size"),
  targetPersona: text("target_persona"),
  saasContext: jsonb("saas_context").$type<{
    productName: string
    category: string
    valueProposition: string
    socialProof: string
    offer: string
    tone: string
    senderName: string
    fromEmail: string
  }>(),
  sequenceSteps: integer("sequence_steps").default(1),
  language: text("language").default("fr"),
  totalProspects: integer("total_prospects").default(0),
  totalSent: integer("total_sent").default(0),
  totalOpened: integer("total_opened").default(0),
  totalReplied: integer("total_replied").default(0),
  launchedAt: timestamp("launched_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (t) => [
  index("campaigns_user_idx").on(t.userId),
])

export const prospects = pgTable("prospects", {
  id: uuid("id").primaryKey().defaultRandom(),
  campaignId: uuid("campaign_id").references(() => campaigns.id, { onDelete: "cascade" }).notNull(),
  userId: uuid("user_id").references(() => users.id).notNull(),
  companyName: text("company_name").notNull(),
  siret: text("siret"),
  siren: text("siren"),
  sector: text("sector"),
  apeCode: text("ape_code"),
  city: text("city"),
  postalCode: text("postal_code"),
  address: text("address"),
  ownerName: text("owner_name"),
  email: text("email"),
  website: text("website"),
  score: integer("score"),
  status: prospectStatusEnum("status").default("pending"),
  lastContactedAt: timestamp("last_contacted_at"),
  repliedAt: timestamp("replied_at"),
  unsubscribedAt: timestamp("unsubscribed_at"),
  source: text("source").default("mcp"),
  rawData: jsonb("raw_data"),
  createdAt: timestamp("created_at").defaultNow(),
}, (t) => [
  index("prospects_campaign_idx").on(t.campaignId),
  index("prospects_email_idx").on(t.email),
])

export const emailTemplates = pgTable("email_templates", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  name: text("name").notNull(),
  subject: text("subject").notNull(),
  bodyHtml: text("body_html").notNull(),
  bodyText: text("body_text"),
  variables: jsonb("variables").$type<string[]>(),
  mode: text("mode"),
  step: integer("step"),
  tone: text("tone"),
  isDefault: boolean("is_default").default(false),
  isAiGenerated: boolean("is_ai_generated").default(false),
  naturalityScore: integer("naturality_score"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
})

export const emailJobs = pgTable("email_jobs", {
  id: uuid("id").primaryKey().defaultRandom(),
  prospectId: uuid("prospect_id").references(() => prospects.id, { onDelete: "cascade" }).notNull(),
  campaignId: uuid("campaign_id").references(() => campaigns.id).notNull(),
  templateId: uuid("template_id").references(() => emailTemplates.id),
  step: integer("step").default(1),
  inngestEventId: text("inngest_event_id"),
  resendEmailId: text("resend_email_id"),
  subject: text("subject"),
  bodyHtml: text("body_html"),
  bodyText: text("body_text"),
  status: emailJobStatusEnum("status").default("queued"),
  scheduledAt: timestamp("scheduled_at"),
  sentAt: timestamp("sent_at"),
  openedAt: timestamp("opened_at"),
  clickedAt: timestamp("clicked_at"),
  repliedAt: timestamp("replied_at"),
  bouncedAt: timestamp("bounced_at"),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow(),
}, (t) => [
  index("email_jobs_campaign_idx").on(t.campaignId),
  index("email_jobs_prospect_idx").on(t.prospectId),
])

export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id).notNull().unique(),
  stripeSubscriptionId: text("stripe_subscription_id").notNull().unique(),
  stripePriceId: text("stripe_price_id").notNull(),
  plan: planEnum("plan").notNull(),
  status: text("status").notNull(),
  currentPeriodStart: timestamp("current_period_start"),
  currentPeriodEnd: timestamp("current_period_end"),
  cancelAtPeriodEnd: boolean("cancel_at_period_end").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
})

export const unsubscribes = pgTable("unsubscribes", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  reason: text("reason"),
  createdAt: timestamp("created_at").defaultNow(),
})

// ── Relations ──────────────────────────────────────────────────────────────

export const usersRelations = relations(users, ({ many, one }) => ({
  campaigns: many(campaigns),
  templates: many(emailTemplates),
  subscription: one(subscriptions, { fields: [users.id], references: [subscriptions.userId] }),
}))

export const campaignsRelations = relations(campaigns, ({ one, many }) => ({
  user: one(users, { fields: [campaigns.userId], references: [users.id] }),
  prospects: many(prospects),
  emailJobs: many(emailJobs),
}))

export const prospectsRelations = relations(prospects, ({ one, many }) => ({
  campaign: one(campaigns, { fields: [prospects.campaignId], references: [campaigns.id] }),
  emailJobs: many(emailJobs),
}))

export const emailJobsRelations = relations(emailJobs, ({ one }) => ({
  prospect: one(prospects, { fields: [emailJobs.prospectId], references: [prospects.id] }),
  campaign: one(campaigns, { fields: [emailJobs.campaignId], references: [campaigns.id] }),
  template: one(emailTemplates, { fields: [emailJobs.templateId], references: [emailTemplates.id] }),
}))

export const emailTemplatesRelations = relations(emailTemplates, ({ one }) => ({
  user: one(users, { fields: [emailTemplates.userId], references: [users.id] }),
}))

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  user: one(users, { fields: [subscriptions.userId], references: [users.id] }),
}))

// ── Type helpers ───────────────────────────────────────────────────────────

export type User = typeof users.$inferSelect
export type Campaign = typeof campaigns.$inferSelect
export type Prospect = typeof prospects.$inferSelect
export type EmailJob = typeof emailJobs.$inferSelect
export type EmailTemplate = typeof emailTemplates.$inferSelect
export type Subscription = typeof subscriptions.$inferSelect
