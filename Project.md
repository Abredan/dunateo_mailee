@AGENTS.md
# ProspectAI — Documentation Technique & Fonctionnelle Complète

> Application Next.js 16 de prospection emailing B2B/B2C avec identification d'entreprises via MCP data.gouv.fr, génération d'emails human-like par IA, envoi asynchrone via Inngest, auth via Better Auth, base de données Neon DB + Drizzle ORM, paiement Stripe, UI shadcn/ui + Tailwind CSS v4.

---

## Table des matières

1. [Stack technique](#1-stack-technique)
2. [Architecture des fichiers](#2-architecture-des-fichiers)
3. [Schéma de base de données](#3-schéma-de-base-de-données-drizzle--neon)
4. [Authentification — Better Auth](#4-authentification--better-auth)
5. [Inngest — Fonctions asynchrones](#5-inngest--fonctions-asynchrones)
6. [Génération IA — Prompt Engineering](#6-génération-ia--prompt-engineering)
7. [Stripe — Paiement & Plans](#7-stripe--paiement--plans)
8. [MCP data.gouv.fr](#8-mcp-datagouvfr)
9. [Variables d'environnement](#9-variables-denvironnement)
10. [Commandes de setup](#10-commandes-de-setup)
11. [User Stories](#11-user-stories)
12. [Stratégie de tests](#12-stratégie-de-tests)
13. [Use Cases métier](#13-use-cases-métier)

---

## 1. Stack technique

| Couche | Technologie | Version | Rôle |
|---|---|---|---|
| Framework | **Next.js** | 16 (App Router) | Frontend + API Routes + Server Actions |
| Auth | **Better Auth** | ^1.x | Sessions, organisations, OAuth |
| Base de données | **Neon DB** | PostgreSQL 16 serverless | Stockage persistant, branchement par env |
| ORM | **Drizzle ORM** | ^0.40 | Schéma typé, migrations, requêtes |
| Background jobs | **Inngest** | ^3.x | Envoi asynchrone, séquences, retry, sleep |
| UI composants | **shadcn/ui** | latest | Radix UI + design system |
| Styling | **Tailwind CSS** | v4 | Utility-first CSS |
| Email rendering | **React Email** | ^3.x | Templates HTML responsive |
| Email sending | **Resend** | ^4.x | Transport via Inngest |
| IA | **Anthropic SDK** | ^0.30 | Claude Sonnet — génération emails |
| Paiement | **Stripe** | ^17.x | Plans, webhooks, portail client |
| Data source | **MCP data.gouv.fr** | public | SIRENE INSEE via MCP protocol |
| Déploiement | **Vercel** | latest | Hosting, Edge, Cron Jobs |
| Validation | **Zod** | ^3.x | Schémas de validation runtime |
| Forms | **React Hook Form** | ^7.x | Formulaires performants |
| Tests unitaires | **Vitest** | ^2.x | Tests rapides, compatible ESM |
| Tests E2E | **Playwright** | ^1.x | Tests navigateur complets |
| Tests API | **Supertest** | ^7.x | Tests routes API Next.js |
| Linting | **ESLint** + **Biome** | latest | Qualité de code |

---
## 3. Schéma de base de données (Drizzle + Neon)

```typescript
// lib/db/schema.ts
import {
  pgTable, pgEnum, text, integer, timestamp,
  boolean, jsonb, uuid, index
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ── Enums ──────────────────────────────────────────────────────────────────

export const campaignStatusEnum = pgEnum("campaign_status", [
  "draft", "active", "paused", "completed", "archived"
]);

export const prospectStatusEnum = pgEnum("prospect_status", [
  "pending", "emailed", "opened", "clicked", "replied", "bounced", "unsubscribed"
]);

export const emailJobStatusEnum = pgEnum("email_job_status", [
  "queued", "sending", "sent", "failed", "skipped"
]);

export const planEnum = pgEnum("plan", ["free", "starter", "growth", "scale"]);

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
  subscriptionStatus: text("subscription_status"),    // active | canceled | past_due
  trialEndsAt: timestamp("trial_ends_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const campaigns = pgTable("campaigns", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  name: text("name").notNull(),
  status: campaignStatusEnum("status").default("draft"),
  mode: text("mode").notNull(),                        // b2b | b2c
  sector: text("sector").notNull(),
  region: text("region"),
  targetSize: text("target_size"),                     // tpe | pme | eti | grand
  targetPersona: text("target_persona"),
  saasContext: jsonb("saas_context").$type<{
    productName: string;
    category: string;
    valueProposition: string;
    socialProof: string;
    offer: string;
    tone: string;
    senderName: string;
    fromEmail: string;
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
}, (t) => ({
  userIdx: index("campaigns_user_idx").on(t.userId),
}));

export const prospects = pgTable("prospects", {
  id: uuid("id").primaryKey().defaultRandom(),
  campaignId: uuid("campaign_id").references(() => campaigns.id, { onDelete: "cascade" }).notNull(),
  userId: uuid("user_id").references(() => users.id).notNull(),
  nom: text("nom").notNull(),
  siret: text("siret"),
  siren: text("siren"),
  secteur: text("secteur"),
  codeApe: text("code_ape"),
  city: text("city"),
  postalCode: text("postal_code"),
  address: text("address"),
  ceo: text("ceo"),
  email: text("email"),
  website: text("website"),
  score: integer("score"),
  status: prospectStatusEnum("status").default("pending"),
  lastContactedAt: timestamp("last_contacted_at"),
  repliedAt: timestamp("replied_at"),
  unsubscribedAt: timestamp("unsubscribed_at"),
  source: text("source").default("mcp"),              // mcp | csv | manual
  rawData: jsonb("raw_data"),                         // données brutes SIRENE
  createdAt: timestamp("created_at").defaultNow(),
}, (t) => ({
  campaignIdx: index("prospects_campaign_idx").on(t.campaignId),
  emailIdx: index("prospects_email_idx").on(t.email),
}));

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
}, (t) => ({
  campaignIdx: index("email_jobs_campaign_idx").on(t.campaignId),
  prospectIdx: index("email_jobs_prospect_idx").on(t.prospectId),
}));

export const emailTemplates = pgTable("email_templates", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  name: text("name").notNull(),
  subject: text("subject").notNull(),
  bodyHtml: text("body_html").notNull(),
  bodyText: text("body_text"),
  variables: jsonb("variables").$type<string[]>(),
  mode: text("mode"),                                  // b2b | b2c | both
  step: integer("step"),                               // 1 | 2 | 3 | 4
  tone: text("tone"),
  isDefault: boolean("is_default").default(false),
  isAiGenerated: boolean("is_ai_generated").default(false),
  naturalityScore: integer("naturality_score"),        // 0-100
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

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
});

export const unsubscribes = pgTable("unsubscribes", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  reason: text("reason"),
  createdAt: timestamp("created_at").defaultNow(),
});

// ── Relations ──────────────────────────────────────────────────────────────

export const usersRelations = relations(users, ({ many, one }) => ({
  campaigns: many(campaigns),
  templates: many(emailTemplates),
  subscription: one(subscriptions),
}));

export const campaignsRelations = relations(campaigns, ({ one, many }) => ({
  user: one(users, { fields: [campaigns.userId], references: [users.id] }),
  prospects: many(prospects),
  emailJobs: many(emailJobs),
}));

export const prospectsRelations = relations(prospects, ({ one, many }) => ({
  campaign: one(campaigns, { fields: [prospects.campaignId], references: [campaigns.id] }),
  emailJobs: many(emailJobs),
}));
```

---

## 4. Authentification — Better Auth

```typescript
// lib/auth.ts
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/lib/db";
import { organization, multiSession, twoFactor } from "better-auth/plugins";

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,

  database: drizzleAdapter(db, {
    provider: "pg",
    usePlural: true,
  }),

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    sendResetPassword: async ({ user, url }) => {
      await sendTransactionalEmail({ to: user.email, subject: "Reset your password", url });
    },
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },

  plugins: [
    organization({
      allowUserToCreateOrganization: true,
    }),
    multiSession({
      maximumSessions: 5,
    }),
    twoFactor(),
  ],

  session: {
    expiresIn: 60 * 60 * 24 * 7,     // 7 jours
    updateAge: 60 * 60 * 24,          // Refresh si > 1 jour
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,                 // Cache 5 minutes
    },
  },

  rateLimit: {
    enabled: true,
    window: 60,
    max: 10,
  },
});

// lib/auth-client.ts
import { createAuthClient } from "better-auth/react";
import { organizationClient, twoFactorClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
  plugins: [organizationClient(), twoFactorClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;
```

---

## 5. Inngest — Fonctions asynchrones

```typescript
// lib/inngest/client.ts
import { Inngest } from "inngest";

export const inngest = new Inngest({
  id: "prospectai",
  eventKey: process.env.INNGEST_EVENT_KEY,
  signingKey: process.env.INNGEST_SIGNING_KEY,
  isDev: process.env.NODE_ENV === "development",
});

// ── Fonction 1 : Lancement campagne ───────────────────────────────────────
// lib/inngest/functions/send-campaign.ts
export const sendCampaignEmails = inngest.createFunction(
  {
    id: "send-campaign-emails",
    retries: 3,
    throttle: {
      count: 50,          // max 50 emails
      period: "1m",       // par minute
      key: "event.data.userId",
    },
    concurrency: {
      limit: 5,
      key: "event.data.campaignId",
    },
  },
  { event: "campaign/launch" },
  async ({ event, step, logger }) => {
    const { campaignId, userId } = event.data;

    const campaignProspects = await step.run("fetch-prospects", async () => {
      return db.select().from(prospects).where(eq(prospects.campaignId, campaignId));
    });

    logger.info(`Sending to ${campaignProspects.length} prospects`);

    for (const prospect of campaignProspects) {
      await step.run(`generate-send-${prospect.id}`, async () => {
        const isUnsubscribed = await db.select()
          .from(unsubscribes).where(eq(unsubscribes.email, prospect.email!));
        if (isUnsubscribed.length) return { skipped: true };

        const { subject, bodyHtml, bodyText } = await generateEmail({
          prospect, campaignId, step: 1,
        });

        const { id: resendId } = await resend.emails.send({
          from: `${campaign.saasContext?.senderName} <${campaign.saasContext?.fromEmail}>`,
          to: prospect.email!,
          subject,
          html: bodyHtml,
          text: bodyText,
          tags: [{ name: "campaign", value: campaignId }, { name: "step", value: "1" }],
        });

        await db.insert(emailJobs).values({
          prospectId: prospect.id, campaignId,
          step: 1, resendEmailId: resendId,
          subject, bodyHtml, bodyText, status: "sent", sentAt: new Date(),
        });

        await db.update(prospects)
          .set({ status: "emailed", lastContactedAt: new Date() })
          .where(eq(prospects.id, prospect.id));
      });

      await step.sleep(`throttle-${prospect.id}`, "2s");
    }

    // Planifier les étapes suivantes
    const campaign = await db.query.campaigns.findFirst({ where: eq(campaigns.id, campaignId) });
    if (campaign && campaign.sequenceSteps > 1) {
      for (let s = 2; s <= campaign.sequenceSteps; s++) {
        const delayMap: Record<number, string> = { 2: "3d", 3: "7d", 4: "14d" };
        await inngest.send({
          name: "campaign/sequence-step",
          data: { campaignId, stepNumber: s, delayDays: delayMap[s] },
        });
      }
    }

    await db.update(campaigns)
      .set({ status: "active", totalSent: campaignProspects.length })
      .where(eq(campaigns.id, campaignId));

    return { sent: campaignProspects.length };
  }
);

// ── Fonction 2 : Étapes de séquence ───────────────────────────────────────
export const sendSequenceStep = inngest.createFunction(
  { id: "send-sequence-step", retries: 2 },
  { event: "campaign/sequence-step" },
  async ({ event, step }) => {
    const { campaignId, stepNumber, delayDays } = event.data;

    await step.sleep("wait-delay", delayDays);

    const pendingProspects = await step.run("fetch-pending", async () => {
      return db.select().from(prospects).where(
        and(eq(prospects.campaignId, campaignId), eq(prospects.status, "emailed"))
      );
    });

    for (const prospect of pendingProspects) {
      await step.run(`followup-${prospect.id}-step${stepNumber}`, async () => {
        const { subject, bodyHtml, bodyText } = await generateEmail({
          prospect, campaignId, step: stepNumber, isFollowUp: true,
        });
        await resend.emails.send({ to: prospect.email!, subject, html: bodyHtml });
        await db.insert(emailJobs).values({
          prospectId: prospect.id, campaignId,
          step: stepNumber, subject, bodyHtml, status: "sent", sentAt: new Date(),
        });
      });
      await step.sleep(`throttle-${prospect.id}`, "1s");
    }
  }
);

// ── Fonction 3 : Tracking webhooks Resend ─────────────────────────────────
export const trackEmailEvents = inngest.createFunction(
  { id: "track-email-events" },
  { event: "resend/event.received" },
  async ({ event, step }) => {
    const { type, data } = event.data;

    if (type === "email.opened") {
      await step.run("mark-opened", async () => {
        await db.update(emailJobs)
          .set({ openedAt: new Date() })
          .where(eq(emailJobs.resendEmailId, data.email_id));
        const job = await db.query.emailJobs.findFirst({
          where: eq(emailJobs.resendEmailId, data.email_id),
        });
        if (job) {
          await db.update(prospects)
            .set({ status: "opened" })
            .where(eq(prospects.id, job.prospectId));
        }
      });
    }
  }
);
```

---

## 6. Génération IA — Prompt Engineering

```typescript
// lib/ai/generate-email.ts
import Anthropic from "@anthropic-ai/sdk";
import { renderAsync } from "@react-email/render";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

type GenerateParams = {
  prospect: typeof prospects.$inferSelect;
  campaignId: string;
  step: number;
  isFollowUp?: boolean;
};

export async function generateEmail({ prospect, campaignId, step, isFollowUp = false }: GenerateParams) {
  const campaign = await db.query.campaigns.findFirst({
    where: eq(campaigns.id, campaignId),
  });

  const ctx = campaign?.saasContext;
  const mode = campaign?.mode ?? "b2b";

  const systemPrompt = `Tu es un expert en copywriting de prospection ${mode.toUpperCase()}.
Tu rédiges des emails courts qui ressemblent à ceux d'un humain réel — jamais d'une IA ou d'un commercial.

RÈGLES NON-NÉGOCIABLES :
- JAMAIS "J'espère que vous allez bien" ou "Je me permets de vous contacter"
- JAMAIS de liste à puces dans le corps
- JAMAIS plus de 5 phrases au total
- TOUJOURS un seul CTA clair
- TOUJOURS signer avec un prénom seul
- TON IMPOSÉ : ${ctx?.tone ?? "conversationnel"}
- Si email de suivi (étape ${step}) : faire référence à l'email précédent naturellement

Réponds UNIQUEMENT avec JSON valide, aucune explication :
{"subject": "...", "bodyText": "...", "bodyHtml": "..."}`;

  const stepDescriptions: Record<number, string> = {
    1: "Premier contact — éveiller la curiosité, ne rien vendre",
    2: "Relance douce — apporter de la valeur (stat, insight, ressource)",
    3: "Relance finale — créer une légère urgence, CTA alternatif",
    4: "Breakup email — court, direct, porte de sortie gracieuse",
  };

  const userPrompt = `
Rédige l'email ${step} (${stepDescriptions[step]}) pour :
- Entreprise : ${prospect.nom}
- Secteur : ${prospect.secteur}
- city : ${prospect.city}
- Dirigeant : ${prospect.dirigeant}
- Produit à promouvoir : ${ctx?.productName}
- Valeur : ${ctx?.valueProposition}
- Preuve sociale : ${ctx?.socialProof}
- Offre d'entrée : ${ctx?.offer}
- Mode : ${mode.toUpperCase()}
${isFollowUp ? `\nC'est un email de suivi. Référence naturellement l'absence de réponse sans être insistant.` : ""}
`;

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 600,
    system: systemPrompt,
    messages: [{ role: "user", content: userPrompt }],
  });

  const raw = response.content[0].type === "text" ? response.content[0].text : "{}";
  const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());

  // Résolution des variables
  const resolve = (str: string) =>
    str
      .replace(/{{prenom}}/g, prospect.dirigeant?.split(" ")[0] ?? "")
      .replace(/{{nom}}/g, prospect.dirigeant ?? "")
      .replace(/{{entreprise}}/g, prospect.nom)
      .replace(/{{city}}/g, prospect.city ?? "")
      .replace(/{{secteur}}/g, prospect.secteur ?? "")
      .replace(/{{produit}}/g, ctx?.productName ?? "")
      .replace(/{{offre}}/g, ctx?.offer ?? "");

  return {
    subject: resolve(parsed.subject),
    bodyText: resolve(parsed.bodyText),
    bodyHtml: resolve(parsed.bodyHtml),
  };
}
```

---

## 7. Stripe — Paiement & Plans

```typescript
// lib/stripe/plans.ts
export const PLANS = {
  starter: {
    name: "Starter",
    monthlyPriceId: process.env.STRIPE_STARTER_MONTHLY_PRICE_ID!,
    yearlyPriceId: process.env.STRIPE_STARTER_YEARLY_PRICE_ID!,
    limits: {
      prospectsPerMonth: 500,
      activeCampaigns: 3,
      sequenceSteps: 2,
      teamMembers: 1,
    },
  },
  growth: {
    name: "Growth",
    monthlyPriceId: process.env.STRIPE_GROWTH_MONTHLY_PRICE_ID!,
    yearlyPriceId: process.env.STRIPE_GROWTH_YEARLY_PRICE_ID!,
    limits: {
      prospectsPerMonth: 5000,
      activeCampaigns: -1,     // illimité
      sequenceSteps: 4,
      teamMembers: 5,
    },
  },
  scale: {
    name: "Scale",
    monthlyPriceId: process.env.STRIPE_SCALE_MONTHLY_PRICE_ID!,
    yearlyPriceId: process.env.STRIPE_SCALE_YEARLY_PRICE_ID!,
    limits: {
      prospectsPerMonth: -1,
      activeCampaigns: -1,
      sequenceSteps: 4,
      teamMembers: -1,
    },
  },
};

// lib/stripe/webhooks.ts
export async function handleStripeWebhook(event: Stripe.Event) {
  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      await db.update(users)
        .set({
          plan: session.metadata?.plan as any,
          stripeCustomerId: session.customer as string,
          stripeSubscriptionId: session.subscription as string,
          subscriptionStatus: "active",
        })
        .where(eq(users.id, session.metadata?.userId!));
      break;
    }
    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      await db.update(users)
        .set({ plan: "free", subscriptionStatus: "canceled" })
        .where(eq(users.stripeSubscriptionId, sub.id));
      break;
    }
    case "invoice.payment_failed": {
      const invoice = event.data.object as Stripe.Invoice;
      await db.update(users)
        .set({ subscriptionStatus: "past_due" })
        .where(eq(users.stripeCustomerId, invoice.customer as string));
      break;
    }
  }
}
```

---

## 8. MCP data.gouv.fr

```typescript
// lib/mcp/datagouv.ts
const MCP_URL = process.env.DATAGOUV_MCP_URL ?? "https://mcp.data.gouv.fr/mcp";

export async function searchProspects(params: {
  sector: string;
  region?: string;
  size?: string;
  keyword?: string;
  limit?: number;
}) {
  // 1. Rechercher le jeu de données SIRENE
  const searchRes = await fetch(MCP_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0", id: 1,
      method: "tools/call",
      params: {
        name: "search_datasets",
        arguments: {
          query: `SIRENE ${params.sector} entreprises`,
          page_size: 5,
        },
      },
    }),
  });

  const searchData = await searchRes.json();
  const datasetId = extractFirstDatasetId(searchData);

  // 2. Lister les ressources
  const resourcesRes = await fetch(MCP_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0", id: 2,
      method: "tools/call",
      params: {
        name: "list_dataset_resources",
        arguments: { dataset_id: datasetId },
      },
    }),
  });

  const resourcesData = await resourcesRes.json();
  const resourceId = extractCsvResourceId(resourcesData);

  // 3. Requêter les données
  const dataRes = await fetch(MCP_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0", id: 3,
      method: "tools/call",
      params: {
        name: "query_resource_data",
        arguments: {
          question: `Entreprises du secteur ${params.sector} ${params.region ? `en ${params.region}` : "en Île-de-France"} actives`,
          resource_id: resourceId,
          page_size: params.limit ?? 50,
        },
      },
    }),
  });

  return await dataRes.json();
}
```

---

## 9. Variables d'environnement

### `.env.local` — Développement local

```env
# ── App ────────────────────────────────────────────────────────────────────
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=ProspectAI

# ── Base de données (Neon DB — branche dev) ────────────────────────────────
DATABASE_URL=postgresql://user:password@ep-xxx-yyy.us-east-1.aws.neon.tech/prospectai_dev?sslmode=require
DATABASE_URL_UNPOOLED=postgresql://user:password@ep-xxx-yyy.us-east-1.aws.neon.tech/prospectai_dev?sslmode=require&pgbouncer=false

# ── Better Auth ────────────────────────────────────────────────────────────
BETTER_AUTH_SECRET=dev-secret-at-least-32-chars-long-here
BETTER_AUTH_URL=http://localhost:3000

# ── OAuth (optionnel en dev) ───────────────────────────────────────────────
GOOGLE_CLIENT_ID=xxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxx

# ── Inngest (dev tunnel) ───────────────────────────────────────────────────
INNGEST_EVENT_KEY=dev_xxx
INNGEST_SIGNING_KEY=signkey-dev-xxx
# En dev, Inngest Dev Server tourne sur http://localhost:8288
INNGEST_BASE_URL=http://localhost:8288

# ── Resend ─────────────────────────────────────────────────────────────────
RESEND_API_KEY=re_test_xxx
RESEND_FROM_EMAIL=test@resend.dev          # adresse sandbox Resend
RESEND_WEBHOOK_SECRET=whsec_xxx

# ── Anthropic ─────────────────────────────────────────────────────────────
ANTHROPIC_API_KEY=sk-ant-api03-xxx

# ── Stripe (test mode) ────────────────────────────────────────────────────
STRIPE_SECRET_KEY=sk_test_xxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_test_xxx

# Plans — Price IDs Stripe TEST
STRIPE_STARTER_MONTHLY_PRICE_ID=price_test_starter_monthly
STRIPE_STARTER_YEARLY_PRICE_ID=price_test_starter_yearly
STRIPE_GROWTH_MONTHLY_PRICE_ID=price_test_growth_monthly
STRIPE_GROWTH_YEARLY_PRICE_ID=price_test_growth_yearly
STRIPE_SCALE_MONTHLY_PRICE_ID=price_test_scale_monthly
STRIPE_SCALE_YEARLY_PRICE_ID=price_test_scale_yearly

# ── MCP data.gouv.fr ──────────────────────────────────────────────────────
DATAGOUV_MCP_URL=https://mcp.data.gouv.fr/mcp

# ── Feature flags (dev) ───────────────────────────────────────────────────
ENABLE_AI_GENERATION=true
ENABLE_MCP_SEARCH=true
ENABLE_EMAIL_SENDING=false                 # Désactivé en local par sécurité
MAX_PROSPECTS_PER_SEARCH=10               # Limite en dev
```

---

### `.env.production` — Production Vercel

```env
# ── App ────────────────────────────────────────────────────────────────────
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://prospectai.com
NEXT_PUBLIC_APP_NAME=ProspectAI

# ── Base de données (Neon DB — branche main) ───────────────────────────────
# Connexion poolée pour Next.js (Edge + serverless)
DATABASE_URL=postgresql://user:password@ep-xxx-yyy.us-east-1.aws.neon.tech/prospectai?sslmode=require
# Connexion directe pour Drizzle migrations
DATABASE_URL_UNPOOLED=postgresql://user:password@ep-xxx-yyy.us-east-1.aws.neon.tech/prospectai?sslmode=require&pgbouncer=false

# ── Better Auth ────────────────────────────────────────────────────────────
BETTER_AUTH_SECRET=prod-secret-64-chars-minimum-generated-with-openssl-rand
BETTER_AUTH_URL=https://prospectai.com

# ── OAuth ─────────────────────────────────────────────────────────────────
GOOGLE_CLIENT_ID=xxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxx

# ── Inngest (production) ──────────────────────────────────────────────────
INNGEST_EVENT_KEY=prod_xxx
INNGEST_SIGNING_KEY=signkey-prod-xxx
# Pas de INNGEST_BASE_URL en production (utilise les serveurs Inngest)

# ── Resend ─────────────────────────────────────────────────────────────────
RESEND_API_KEY=re_live_xxx
RESEND_FROM_EMAIL=hello@prospectai.com
RESEND_WEBHOOK_SECRET=whsec_prod_xxx

# ── Anthropic ─────────────────────────────────────────────────────────────
ANTHROPIC_API_KEY=sk-ant-api03-xxx

# ── Stripe (live mode) ────────────────────────────────────────────────────
STRIPE_SECRET_KEY=sk_live_xxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_xxx
STRIPE_WEBHOOK_SECRET=whsec_prod_xxx

# Plans — Price IDs Stripe LIVE
STRIPE_STARTER_MONTHLY_PRICE_ID=price_live_starter_monthly
STRIPE_STARTER_YEARLY_PRICE_ID=price_live_starter_yearly
STRIPE_GROWTH_MONTHLY_PRICE_ID=price_live_growth_monthly
STRIPE_GROWTH_YEARLY_PRICE_ID=price_live_growth_yearly
STRIPE_SCALE_MONTHLY_PRICE_ID=price_live_scale_monthly
STRIPE_SCALE_YEARLY_PRICE_ID=price_live_scale_yearly

# ── MCP data.gouv.fr ──────────────────────────────────────────────────────
DATAGOUV_MCP_URL=https://mcp.data.gouv.fr/mcp

# ── Feature flags (prod) ──────────────────────────────────────────────────
ENABLE_AI_GENERATION=true
ENABLE_MCP_SEARCH=true
ENABLE_EMAIL_SENDING=true
MAX_PROSPECTS_PER_SEARCH=50
```

---

### Configuration Vercel (`vercel.json`)

```json
{
  "framework": "nextjs",
  "buildCommand": "pnpm run db:migrate && next build",
  "env": {
    "NODE_ENV": "production"
  },
  "crons": [
    {
      "path": "/api/cron/clean-unsubscribes",
      "schedule": "0 3 * * 0"
    },
    {
      "path": "/api/cron/campaign-reports",
      "schedule": "0 8 * * 1"
    }
  ],
  "headers": [
    {
      "source": "/api/inngest",
      "headers": [{ "key": "Access-Control-Allow-Origin", "value": "*" }]
    }
  ]
}
```

---

## 10. Commandes de setup

```bash
# ── Création du projet ────────────────────────────────────────────────────
npx create-next-app@latest prospectai \
  --typescript --tailwind --app --src-dir=false \
  --import-alias="@/*"
cd prospectai

# ── Gestionnaire de paquets ───────────────────────────────────────────────
corepack enable && corepack prepare pnpm@latest --activate

# ── Dépendances production ────────────────────────────────────────────────
pnpm add \
  better-auth \
  drizzle-orm @neondatabase/serverless \
  inngest \
  resend @react-email/components react-email \
  @anthropic-ai/sdk \
  stripe \
  zod react-hook-form @hookform/resolvers \
  @radix-ui/react-sidebar

# ── Dépendances dev ───────────────────────────────────────────────────────
pnpm add -D \
  drizzle-kit \
  vitest @vitest/ui @vitest/coverage-v8 \
  @playwright/test \
  supertest @types/supertest \
  @testing-library/react @testing-library/jest-dom \
  msw \
  biome

# ── shadcn/ui ─────────────────────────────────────────────────────────────
npx shadcn@latest init --base-color neutral
npx shadcn@latest add \
  button card input label select textarea \
  tabs badge dialog alert-dialog \
  form toast progress separator \
  radio-group switch slider tooltip \
  sidebar sheet dropdown-menu \
  avatar skeleton table

# ── Drizzle config ────────────────────────────────────────────────────────
cat > drizzle.config.ts << 'EOF'
import { defineConfig } from "drizzle-kit";
export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./drizzle/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL_UNPOOLED!,
  },
  verbose: true,
  strict: true,
});
EOF

# ── Migrations ────────────────────────────────────────────────────────────
pnpm drizzle-kit generate
pnpm drizzle-kit migrate

# ── Scripts package.json ──────────────────────────────────────────────────
# Ajouter dans package.json :
# "db:generate": "drizzle-kit generate",
# "db:migrate": "drizzle-kit migrate",
# "db:studio": "drizzle-kit studio",
# "db:push": "drizzle-kit push",
# "inngest:dev": "npx inngest-cli@latest dev",
# "email:preview": "email dev --dir ./app/emails",
# "test": "vitest",
# "test:ui": "vitest --ui",
# "test:e2e": "playwright test",
# "test:coverage": "vitest run --coverage"

# ── Lancer en développement ───────────────────────────────────────────────
pnpm dev                       # Next.js sur :3000
pnpm inngest:dev               # Inngest Dev Server sur :8288
pnpm email:preview             # React Email sur :3001
stripe listen --forward-to localhost:3000/api/stripe/webhooks  # Stripe CLI
```

---

## 11. User Stories

### Épopée 1 — Authentification & Onboarding

| ID | User Story | Critères d'acceptation | Priorité |
|---|---|---|---|
| US-01 | En tant que visiteur, je veux créer un compte avec mon email pour accéder à l'app | Formulaire email + mot de passe · Email de vérification envoyé · Redirection vers dashboard | P0 |
| US-02 | En tant que visiteur, je veux me connecter avec Google pour ne pas gérer de mot de passe | Bouton OAuth Google · Création compte si inexistant · Session persistante 7 jours | P0 |
| US-03 | En tant qu'utilisateur, je veux réinitialiser mon mot de passe oublié | Formulaire email · Email envoyé via Resend · Lien valide 1h · Redirection après reset | P1 |
| US-04 | En tant que nouvel utilisateur, je veux voir un onboarding guidé pour comprendre l'outil | Wizard 3 étapes : profil SaaS → premier prospect → première campagne | P1 |
| US-05 | En tant qu'utilisateur, je veux activer le 2FA pour sécuriser mon compte | Option dans paramètres · QR code TOTP · Codes de secours | P2 |

---

### Épopée 2 — Identification des entreprises

| ID | User Story | Critères d'acceptation | Priorité |
|---|---|---|---|
| US-10 | En tant qu'utilisateur, je veux rechercher des entreprises par secteur via MCP data.gouv.fr | Sélecteur secteur + région · Résultats en < 10s · Min 10 résultats | P0 |
| US-11 | En tant qu'utilisateur, je veux filtrer les prospects par taille d'entreprise | Filtres : TPE / PME / ETI / Grand compte · Résultats mis à jour | P1 |
| US-12 | En tant qu'utilisateur, je veux voir le score de prospectabilité de chaque entreprise | Score 0-100 affiché · Logique basée sur : taille, secteur, récence création | P1 |
| US-13 | En tant qu'utilisateur, je veux exclure les emails blacklistés automatiquement | Vérification en base `unsubscribes` avant ajout · Message "1 exclu" | P0 |
| US-14 | En tant qu'utilisateur, je veux importer mes propres prospects en CSV | Upload CSV · Mapping colonnes · Validation email format · Déduplications | P2 |

---

### Épopée 3 — Création de campagne

| ID | User Story | Critères d'acceptation | Priorité |
|---|---|---|---|
| US-20 | En tant qu'utilisateur, je veux créer une campagne en définissant le contexte de mon SaaS | Champs : produit, catégorie, valeur, preuve, offre, ton · Sauvegarde brouillon | P0 |
| US-21 | En tant qu'utilisateur, je veux choisir le mode B2B ou B2C | Toggle B2B/B2C · Changement adapte les suggestions de ton et les prompts IA | P0 |
| US-22 | En tant qu'utilisateur, je veux configurer une séquence de 1 à 4 emails avec délais | Switches par étape · Délais configurables · Résumé J0/J+3/J+7/J+14 | P0 |
| US-23 | En tant qu'utilisateur, je veux prévisualiser ma campagne avant de la lancer | Récapitulatif complet · Nombre prospects · Nb emails total · Budget estimé | P0 |
| US-24 | En tant qu'utilisateur, je veux dupliquer une campagne existante | Bouton dupliquer · Copie en statut "draft" avec "(copie)" dans le nom | P2 |

---

### Épopée 4 — Génération et personnalisation d'emails

| ID | User Story | Critères d'acceptation | Priorité |
|---|---|---|---|
| US-30 | En tant qu'utilisateur, je veux que l'IA génère un email personnalisé pour chaque prospect | Génération < 5s · Toutes les variables résolues · Score naturalité > 70 | P0 |
| US-31 | En tant qu'utilisateur, je veux éditer manuellement le corps d'un email généré | Textarea éditable · Sauvegarde template · Historique versions (3 max) | P0 |
| US-32 | En tant qu'utilisateur, je veux insérer des variables dynamiques en cliquant sur des badges | Clic sur badge insère `{{variable}}` au curseur · Preview se met à jour en live | P1 |
| US-33 | En tant qu'utilisateur, je veux prévisualiser l'email en rendu desktop et mobile | Tabs Desktop / Mobile / Texte brut · Rendu fidèle · Données prospect exemple | P1 |
| US-34 | En tant qu'utilisateur, je veux générer 2 variantes A/B de l'objet | Bouton "Générer A/B" · 2 objets proposés · Sélection de l'un ou l'autre | P2 |
| US-35 | En tant qu'utilisateur, je veux sauvegarder un template pour le réutiliser | Bouton "Sauvegarder comme template" · Nom + catégorie · Accessible depuis bibliothèque | P1 |

---

### Épopée 5 — Envoi et séquences (Inngest)

| ID | User Story | Critères d'acceptation | Priorité |
|---|---|---|---|
| US-40 | En tant qu'utilisateur, je veux lancer une campagne et que les emails partent automatiquement | Bouton "Lancer" → événement Inngest · Feedback en temps réel (progress bar) | P0 |
| US-41 | En tant qu'utilisateur, je veux que les relances s'arrêtent si un prospect répond | Détection réponse via webhook Resend · Statut "replied" · Étapes suivantes annulées | P0 |
| US-42 | En tant qu'utilisateur, je veux pauser une campagne sans perdre les données | Bouton pause · Inngest jobs mis en attente · Reprise possible depuis la même étape | P1 |
| US-43 | En tant qu'utilisateur, je veux voir l'avancement d'un envoi en temps réel | Compteur envoyés/total · Indicateur en cours · Refresh automatique toutes 5s | P1 |
| US-44 | En tant qu'utilisateur, je veux être notifié quand un prospect répond | Notification in-app · Email notification optionnel | P2 |

---

### Épopée 6 — Analytics

| ID | User Story | Critères d'acceptation | Priorité |
|---|---|---|---|
| US-50 | En tant qu'utilisateur, je veux voir les taux d'ouverture par campagne | Tracking via pixel Resend · Données affichées dans les 5 min | P0 |
| US-51 | En tant qu'utilisateur, je veux comparer les performances de mes campagnes | Tableau comparatif : open rate, reply rate, score · Tri par colonne | P1 |
| US-52 | En tant qu'utilisateur, je veux voir quel objet d'email performe le mieux (A/B) | Résultats A vs B · Winner badge · Statistiquement significatif après 100 envois | P2 |
| US-53 | En tant qu'utilisateur, je veux exporter un rapport de campagne en CSV | Bouton export · Fichier avec toutes les colonnes · Nom : `campagne_nom_date.csv` | P2 |

---

### Épopée 7 — Abonnement & Facturation (Stripe)

| ID | User Story | Critères d'acceptation | Priorité |
|---|---|---|---|
| US-60 | En tant que visiteur, je veux voir les plans tarifaires clairement | Page `/pricing` · 3 plans · Toggle mensuel/annuel · Économies calculées | P0 |
| US-61 | En tant qu'utilisateur, je veux m'abonner au plan Growth via Stripe | Checkout Stripe · Redirect sur succès · Plan mis à jour en base | P0 |
| US-62 | En tant qu'abonné, je veux gérer ma facturation depuis le portail Stripe | Bouton "Gérer facturation" → portail Stripe Customer · Historique factures | P0 |
| US-63 | En tant qu'abonné, je veux annuler mon abonnement sans contacter le support | Via portail Stripe · Accès maintenu jusqu'à fin de période · Email de confirmation | P1 |
| US-64 | En tant qu'utilisateur dépassant les limites de son plan, je veux être invité à upgrader | Banner contextuel · Modal d'upgrade · CTA vers checkout | P1 |

---

### Épopée 8 — RGPD & Conformité

| ID | User Story | Critères d'acceptation | Priorité |
|---|---|---|---|
| US-70 | En tant que destinataire, je veux pouvoir me désabonner en 1 clic | Lien dans chaque email · Ajout en base `unsubscribes` · Réponse 200 immédiate | P0 |
| US-71 | En tant qu'utilisateur, je veux que les emails blacklistés soient automatiquement exclus | Vérification avant chaque envoi Inngest · Log "skipped: unsubscribed" | P0 |
| US-72 | En tant qu'utilisateur, je veux exporter toutes mes données personnelles | Page paramètres → Export RGPD · Archive ZIP en < 1min · Email avec lien de téléchargement | P2 |

---

## 12. Stratégie de tests

### 12.1 Tests unitaires (Vitest)

```typescript
// tests/unit/email-generation.test.ts
import { describe, it, expect, vi, beforeEach } from "vitest";
import { generateEmail } from "@/lib/ai/generate-email";
import { mockProspect, mockCampaign } from "../fixtures";

vi.mock("@anthropic-ai/sdk", () => ({
  default: class {
    messages = {
      create: vi.fn().mockResolvedValue({
        content: [{ type: "text", text: JSON.stringify({
          subject: "Marie, une question sur Le Bistrot Parisien",
          bodyText: "Bonjour Marie,\n\nJ'ai remarqué...",
          bodyHtml: "<p>Bonjour Marie,</p><p>J'ai remarqué...</p>",
        })}],
      }),
    };
  },
}));

describe("generateEmail", () => {
  it("génère un email avec toutes les variables résolues", async () => {
    const result = await generateEmail({
      prospect: mockProspect,
      campaignId: mockCampaign.id,
      step: 1,
    });
    expect(result.subject).not.toContain("{{");
    expect(result.bodyText).not.toContain("{{");
    expect(result.subject).toContain("Marie");
  });

  it("ne génère pas 'J'espère que vous allez bien'", async () => {
    const result = await generateEmail({ prospect: mockProspect, campaignId: mockCampaign.id, step: 1 });
    expect(result.bodyText).not.toMatch(/j'espère que vous allez bien/i);
    expect(result.bodyText).not.toMatch(/je me permets/i);
  });

  it("retourne une erreur si la réponse IA est invalide", async () => {
    vi.mocked(anthropic.messages.create).mockResolvedValueOnce({
      content: [{ type: "text", text: "invalid json" }],
    });
    await expect(generateEmail({ prospect: mockProspect, campaignId: mockCampaign.id, step: 1 }))
      .rejects.toThrow();
  });
});
```

```typescripts
// tests/unit/variable-resolution.test.ts
import { resolveVariables } from "@/lib/utils/variables";

describe("resolveVariables", () => {
  const prospect = {
    nom: "Le Bistrot Parisien",
    dirigeant: "Marie Dupont",
    city: "Paris",
    secteur: "Restauration",
  };

  it("résout toutes les variables connues", () => {
    const template = "Bonjour {{prenom}}, {{entreprise}} à {{city}}";
    expect(resolveVariables(template, prospect)).toBe("Bonjour Marie, Le Bistrot Parisien à Paris");
  });

  it("laisse les variables inconnues intactes", () => {
    const template = "Bonjour {{prenom}} {{inconnu}}";
    expect(resolveVariables(template, prospect)).toBe("Bonjour Marie {{inconnu}}");
  });

  it("gère les prospects sans prénom séparable", () => {
    const p = { ...prospect, dirigeant: "Dupont" };
    const result = resolveVariables("Bonjour {{prenom}}", p);
    expect(result).toBe("Bonjour Dupont");
  });
});
```

```typescript
// tests/unit/stripe-plans.test.ts
import { describe, it, expect } from "vitest";
import { getPlanLimits, isWithinLimits } from "@/lib/stripe/plans";

describe("Stripe plan limits", () => {
  it("le plan free a 0 prospects autorisés", () => {
    expect(getPlanLimits("free").prospectsPerMonth).toBe(0);
  });

  it("le plan growth autorise des campagnes illimitées (-1)", () => {
    expect(getPlanLimits("growth").activeCampaigns).toBe(-1);
  });

  it("isWithinLimits retourne false si dépassé", () => {
    expect(isWithinLimits("starter", "prospectsPerMonth", 600)).toBe(false);
  });

  it("isWithinLimits retourne true si -1 (illimité)", () => {
    expect(isWithinLimits("scale", "prospectsPerMonth", 999999)).toBe(true);
  });
});
```

```typescript
// tests/unit/inngest-functions.test.ts
import { describe, it, expect, vi } from "vitest";
import { InngestTestEngine } from "@inngest/test";
import { sendCampaignEmails } from "@/lib/inngest/functions/send-campaign";

describe("sendCampaignEmails Inngest function", () => {
  it("skip si prospect est unsubscribed", async () => {
    const t = new InngestTestEngine({ function: sendCampaignEmails });
    vi.mocked(db.select).mockReturnValue({
      from: vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue([{ email: "test@test.com" }]),
      }),
    });

    const { result } = await t.execute({
      name: "campaign/launch",
      data: { campaignId: "test-id", userId: "user-id" },
    });
    expect(result).toBeDefined();
  });
});
```

---

### 12.2 Tests d'intégration (Vitest + MSW)

```typescript
// tests/integration/api-campaigns.test.ts
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createTestApp } from "../helpers/test-app";
import { seedTestDb, cleanTestDb } from "../helpers/db-seed";

describe("POST /api/campaigns", () => {
  let app: any;
  let authToken: string;

  beforeAll(async () => {
    await seedTestDb();
    app = createTestApp();
    authToken = await getTestAuthToken();
  });

  afterAll(() => cleanTestDb());

  it("crée une campagne avec les bons paramètres", async () => {
    const res = await request(app)
      .post("/api/campaigns")
      .set("Cookie", `auth_session=${authToken}`)
      .send({
        name: "Test Campaign",
        mode: "b2b",
        sector: "Restauration",
        region: "Paris (75)",
        saasContext: {
          productName: "TestSaaS",
          tone: "conversationnel",
        },
      });

    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe("Test Campaign");
    expect(res.body.data.status).toBe("draft");
  });

  it("retourne 401 sans authentification", async () => {
    const res = await request(app).post("/api/campaigns").send({});
    expect(res.status).toBe(401);
  });

  it("retourne 400 si le nom manque", async () => {
    const res = await request(app)
      .post("/api/campaigns")
      .set("Cookie", `auth_session=${authToken}`)
      .send({ mode: "b2b" });
    expect(res.status).toBe(400);
    expect(res.body.error).toContain("name");
  });

  it("retourne 403 si la limite du plan est atteinte (Starter)", async () => {
    // Seed 3 campagnes actives pour l'utilisateur starter
    await seedActiveCampaigns(3, userId);
    const res = await request(app)
      .post("/api/campaigns")
      .set("Cookie", `auth_session=${authToken}`)
      .send({ name: "4th Campaign", mode: "b2b", sector: "BTP" });
    expect(res.status).toBe(403);
    expect(res.body.error).toContain("limit");
  });
});
```

```typescript
// tests/integration/stripe-webhooks.test.ts
import { describe, it, expect } from "vitest";
import Stripe from "stripe";

describe("Stripe webhook handler", () => {
  it("met à jour le plan utilisateur sur checkout.session.completed", async () => {
    const event = createStripeEvent("checkout.session.completed", {
      metadata: { userId: "user-123", plan: "growth" },
      customer: "cus_xxx",
      subscription: "sub_xxx",
    });

    await handleStripeWebhook(event);

    const user = await db.query.users.findFirst({ where: eq(users.id, "user-123") });
    expect(user?.plan).toBe("growth");
    expect(user?.subscriptionStatus).toBe("active");
  });

  it("repasse en free sur subscription.deleted", async () => {
    const event = createStripeEvent("customer.subscription.deleted", {
      id: "sub_xxx",
    });
    await handleStripeWebhook(event);
    const user = await db.query.users.findFirst({ where: eq(users.stripeSubscriptionId, "sub_xxx") });
    expect(user?.plan).toBe("free");
  });
});
```

---

### 12.3 Tests E2E (Playwright)

```typescript
// tests/e2e/auth.spec.ts
import { test, expect } from "@playwright/test";

test.describe("Authentification", () => {
  test("inscription avec email + redirection dashboard", async ({ page }) => {
    await page.goto("/register");
    await page.fill('[name="email"]', `test+${Date.now()}@example.com`);
    await page.fill('[name="password"]', "SecurePassword123!");
    await page.fill('[name="name"]', "Jean Test");
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/overview/, { timeout: 10000 });
    await expect(page.locator("h1")).toContainText("Vue d'ensemble");
  });

  test("connexion invalide affiche une erreur", async ({ page }) => {
    await page.goto("/login");
    await page.fill('[name="email"]', "wrong@example.com");
    await page.fill('[name="password"]', "wrongpassword");
    await page.click('button[type="submit"]');
    await expect(page.locator('[role="alert"]')).toBeVisible();
    await expect(page.locator('[role="alert"]')).toContainText("Email ou mot de passe incorrect");
  });
});
```

```typescript
// tests/e2e/campaign-wizard.spec.ts
import { test, expect } from "@playwright/test";
import { loginAsTestUser } from "../helpers/auth";

test.describe("Wizard création de campagne", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsTestUser(page);
    await page.goto("/campaigns/new");
  });

  test("complète le wizard étape par étape", async ({ page }) => {
    // Étape 1 — Contexte SaaS
    await page.fill('[name="saasName"]', "TestSaaS");
    await page.fill('[name="campaignName"]', "Campagne E2E Test");
    await page.fill('[name="saasValue"]', "Aide les PME à facturer en 2 clics");
    await page.click("text=Suivant →");

    // Étape 2 — Cible
    await page.selectOption('[name="sector"]', "Restauration");
    await page.selectOption('[name="region"]', "Paris (75)");
    await page.click("text=Suivant →");

    // Étape 3 — Séquence
    await expect(page.locator("text=Email 1 — Premier contact")).toBeVisible();
    await page.click("text=Suivant →");

    // Étape 4 — Emails
    await expect(page.locator("text=Personnalisation des emails")).toBeVisible();
    await page.click("text=Suivant →");

    // Étape 5 — Lancer
    await expect(page.locator("text=Prêt à lancer la campagne")).toBeVisible();
    await expect(page.locator("text=Campagne E2E Test")).toBeVisible();
  });

  test("peut sauvegarder en brouillon", async ({ page }) => {
    await page.fill('[name="saasName"]', "DraftSaaS");
    await page.fill('[name="campaignName"]', "Draft Test");
    await page.click("text=← Précédent");
    await expect(page).toHaveURL(/\/campaigns/);
  });
});
```

```typescript
// tests/e2e/pricing.spec.ts
import { test, expect } from "@playwright/test";

test.describe("Page Pricing", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/pricing");
  });

  test("affiche les 3 plans", async ({ page }) => {
    await expect(page.locator("text=Starter")).toBeVisible();
    await expect(page.locator("text=Growth")).toBeVisible();
    await expect(page.locator("text=Scale")).toBeVisible();
  });

  test("toggle mensuel/annuel met à jour les prix", async ({ page }) => {
    const monthlyPrice = await page.locator(".price-starter").textContent();
    await page.click("text=Annuel");
    const yearlyPrice = await page.locator(".price-starter").textContent();
    expect(monthlyPrice).not.toBe(yearlyPrice);
  });

  test("CTA Growth redirige vers Stripe checkout", async ({ page }) => {
    await loginAsTestUser(page);
    await page.goto("/pricing");
    const [checkoutPage] = await Promise.all([
      page.waitForURL(/checkout\.stripe\.com/, { timeout: 10000 }),
      page.click("text=Essai gratuit 14 jours"),
    ]);
    expect(checkoutPage).toBeTruthy();
  });
});
```

---

### 12.4 Configuration des tests

```typescript
// vitest.config.ts
import { defineConfig } from "vitest/config";
import { resolve } from "path";

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      exclude: ["node_modules", ".next", "drizzle", "tests"],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 75,
        statements: 80,
      },
    },
    env: {
      DATABASE_URL: "postgresql://test:test@localhost:5432/prospectai_test",
      BETTER_AUTH_SECRET: "test-secret-32-chars-minimum-here",
      ANTHROPIC_API_KEY: "sk-ant-test",
      RESEND_API_KEY: "re_test",
      STRIPE_SECRET_KEY: "sk_test",
      INNGEST_EVENT_KEY: "test",
    },
  },
  resolve: {
    alias: { "@": resolve(__dirname, "./") },
  },
});
```

```typescript
// playwright.config.ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [["html"], ["list"]],
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "Mobile Chrome", use: { ...devices["Pixel 5"] } },
  ],
  webServer: {
    command: "pnpm dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
  },
});
```

---

### 12.5 Résumé de couverture cible

| Module | Type | Couverture cible |
|---|---|---|
| `lib/ai/generate-email.ts` | Unitaire | 90% |
| `lib/utils/variables.ts` | Unitaire | 100% |
| `lib/stripe/plans.ts` | Unitaire | 95% |
| `lib/stripe/webhooks.ts` | Intégration | 85% |
| `app/api/campaigns/route.ts` | Intégration | 85% |
| `app/api/mcp/search/route.ts` | Intégration | 80% |
| `lib/inngest/functions/` | Unitaire + Intégration | 75% |
| Flows auth (inscription, connexion) | E2E | 100% |
| Wizard campagne | E2E | 90% |
| Checkout Stripe | E2E | 80% |

---

## 13. Use Cases métier

### B2B — SaaS facturation → PME (séquence 3 étapes)

**Config** : Mode B2B · Restauration · Paris (75) · Ton Direct · Offre Essai 30j
**Séquence Inngest** :
- J0 → Premier contact : accroche pain point "no-shows et gestion admin"
- J+3 → Follow-up : stat sectorielle + valeur
- J+7 → Breakup : "On se dit au revoir ?"

---

### B2C — App bien-être → Particuliers (email unique)

**Config** : Mode B2C · Santé · Ton Inspirant · Offre 7j gratuits
**Génération IA** : Email court 4 phrases, accroche émotionnelle, CTA unique, signature prénom

---

### B2B — SaaS RH → ETI (séquence 4 étapes + éditeur manuel)

**Config** : Mode B2B · ETI 200+ · Persona DRH · Pain point turnover
**Particularité** : Template édité manuellement pour la preuve sociale, objet en A/B

---

*ProspectAI · Next.js 16 · Better Auth · Neon DB · Drizzle ORM · Inngest · Stripe · shadcn/ui · Tailwind CSS v4 · Vitest · Playwright*