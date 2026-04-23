"use server"

import { importProspectsHandler } from "./commands/import-prospects.handler"
import type { ImportProspectsCommand } from "./commands/ImportProspectsCommand"

export async function importProspects(command: ImportProspectsCommand) {
  return importProspectsHandler(command)
}
