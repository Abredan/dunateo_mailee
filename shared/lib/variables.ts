type ProspectVars = {
  companyName: string
  ownerName?: string | null
  city?: string | null
  sector?: string | null
  productName?: string
  offer?: string
}

export function resolveVariables(template: string, vars: ProspectVars): string {
  const firstName = vars.ownerName?.split(" ")[0] ?? vars.ownerName ?? ""
  return template
    .replace(/{{firstName}}/g, firstName)
    .replace(/{{ownerName}}/g, vars.ownerName ?? "")
    .replace(/{{companyName}}/g, vars.companyName)
    .replace(/{{city}}/g, vars.city ?? "")
    .replace(/{{sector}}/g, vars.sector ?? "")
    .replace(/{{productName}}/g, vars.productName ?? "")
    .replace(/{{offer}}/g, vars.offer ?? "")
    // Legacy French template variables (used inside AI-generated email strings)
    .replace(/{{prenom}}/g, firstName)
    .replace(/{{nom}}/g, vars.ownerName ?? "")
    .replace(/{{entreprise}}/g, vars.companyName)
    .replace(/{{secteur}}/g, vars.sector ?? "")
    .replace(/{{produit}}/g, vars.productName ?? "")
    .replace(/{{offre}}/g, vars.offer ?? "")
}
