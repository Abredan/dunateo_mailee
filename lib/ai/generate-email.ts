import Anthropic from "@anthropic-ai/sdk"
import { eq } from "drizzle-orm"
import { db } from "@/infrastructure/db"
import { campaigns } from "@/infrastructure/db/schema"
import type { Prospect } from "@/infrastructure/db/schema"
import { resolveVariables } from "@/shared/lib/variables"

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

type GenerateParams = {
  prospect: Prospect
  campaignId: string
  step: number
  isFollowUp?: boolean
}

const stepDescriptions: Record<number, string> = {
  1: "Premier contact — éveiller la curiosité, ne rien vendre",
  2: "Relance douce — apporter de la valeur (stat, insight, ressource)",
  3: "Relance finale — créer une légère urgence, CTA alternatif",
  4: "Breakup email — court, direct, porte de sortie gracieuse",
}

export async function generateEmail({ prospect, campaignId, step, isFollowUp = false }: GenerateParams) {
  const campaign = await db.query.campaigns.findFirst({
    where: eq(campaigns.id, campaignId),
  })

  const ctx = campaign?.saasContext
  const mode = campaign?.mode ?? "b2b"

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
{"subject": "...", "bodyText": "...", "bodyHtml": "..."}`

  const userPrompt = `
Rédige l'email ${step} (${stepDescriptions[step]}) pour :
- Entreprise : ${prospect.companyName}
- Secteur : ${prospect.sector}
- Ville : ${prospect.city}
- Dirigeant : ${prospect.ownerName}
- Produit à promouvoir : ${ctx?.productName}
- Valeur : ${ctx?.valueProposition}
- Preuve sociale : ${ctx?.socialProof}
- Offre d'entrée : ${ctx?.offer}
- Mode : ${mode.toUpperCase()}
${isFollowUp ? "\nC'est un email de suivi. Référence naturellement l'absence de réponse sans être insistant." : ""}`

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 600,
    system: systemPrompt,
    messages: [{ role: "user", content: userPrompt }],
  })

  const raw = response.content[0].type === "text" ? response.content[0].text : "{}"
  const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim()) as {
    subject: string
    bodyText: string
    bodyHtml: string
  }

  const vars = {
    companyName: prospect.companyName,
    ownerName: prospect.ownerName,
    city: prospect.city,
    sector: prospect.sector,
    productName: ctx?.productName,
    offer: ctx?.offer,
  }

  return {
    subject: resolveVariables(parsed.subject, vars),
    bodyText: resolveVariables(parsed.bodyText, vars),
    bodyHtml: resolveVariables(parsed.bodyHtml, vars),
  }
}
