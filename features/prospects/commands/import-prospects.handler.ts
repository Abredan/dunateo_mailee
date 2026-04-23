import { eq } from "drizzle-orm"
import { db } from "@/infrastructure/db"
import { unsubscribes } from "@/infrastructure/db/schema"
import { McpDataGouvSearchProvider } from "../adapters/McpDataGouvSearchProvider.adapter"
import { DrizzleProspectRepository } from "../adapters/DrizzleProspectRepository.adapter"
import type { ImportProspectsCommand } from "./ImportProspectsCommand"

const searchProvider = new McpDataGouvSearchProvider()
const repository = new DrizzleProspectRepository()

export async function importProspectsHandler(command: ImportProspectsCommand): Promise<{ imported: number; skipped: number }> {
  const results = await searchProvider.search({
    sector: command.sector,
    region: command.region,
    size: command.size,
    limit: command.limit ?? 50,
  })

  const blocklisted = await db
    .select({ email: unsubscribes.email })
    .from(unsubscribes)

  const blocklistedEmails = new Set(blocklisted.map((u) => u.email))

  const eligible = results.filter(
    (r) => !r.email || !blocklistedEmails.has(r.email),
  )

  await repository.saveMany(
    eligible.map((r) => ({
      campaignId: command.campaignId,
      userId: command.userId,
      companyName: r.companyName,
      siret: r.siret,
      siren: r.siren,
      sector: r.sector,
      apeCode: r.apeCode,
      city: r.city,
      postalCode: r.postalCode,
      address: r.address,
      ownerName: r.ownerName,
      email: r.email ?? null,
      website: r.website,
      score: null,
      status: "pending" as const,
      lastContactedAt: null,
      repliedAt: null,
      unsubscribedAt: null,
      source: "mcp",
      rawData: r.rawData as Record<string, unknown>,
    })),
  )

  return { imported: eligible.length, skipped: results.length - eligible.length }
}
