import { SITE } from "@/shared/config/site"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: `Privacy Policy — ${SITE.name}`,
  description: `Privacy Policy for ${SITE.name}. GDPR-compliant.`,
}

const EFFECTIVE_DATE = "1 January 2025"

export default function PrivacyPage() {
  return (
    <div className="py-16 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-2 text-xs text-muted-foreground">Effective date: {EFFECTIVE_DATE}</p>

        <div className="mt-10 space-y-10 text-xs leading-relaxed text-muted-foreground sm:text-sm">
          <section>
            <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
              1. Who we are
            </h2>
            <p className="mt-3">
              <strong className="text-foreground">{SITE.company.name}</strong> (&ldquo;we&rdquo;,
              &ldquo;our&rdquo;, &ldquo;us&rdquo;) is the data controller for the personal data
              processed through the ProspectAI platform. Our registered address is{" "}
              {SITE.company.address} (SIRET: {SITE.company.siret}).
            </p>
          </section>

          <section>
            <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
              2. Data we collect
            </h2>
            <p className="mt-3">We collect the following categories of personal data:</p>
            <ul className="mt-2 list-inside list-disc space-y-1.5 pl-2">
              <li>
                <strong className="text-foreground">Account data:</strong> name, email address,
                password hash, company name, and billing information.
              </li>
              <li>
                <strong className="text-foreground">Usage data:</strong> pages visited, features
                used, campaigns created, and interaction timestamps.
              </li>
              <li>
                <strong className="text-foreground">Communication data:</strong> email content you
                draft or send through the platform and associated delivery/engagement metadata
                (opens, clicks).
              </li>
              <li>
                <strong className="text-foreground">Technical data:</strong> IP address, browser
                type, operating system, device identifiers, and crash reports.
              </li>
              <li>
                <strong className="text-foreground">Third-party prospect data:</strong> company
                information sourced from public databases (SIRENE) that you import or search within
                the platform.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
              3. Legal basis and purposes
            </h2>
            <div className="mt-3 space-y-3">
              <p>
                <strong className="text-foreground">Contract performance:</strong> We process your
                account and billing data to provide, maintain, and improve the Service you signed
                up for.
              </p>
              <p>
                <strong className="text-foreground">Legitimate interests:</strong> We analyse
                aggregated usage patterns to improve product quality, prevent fraud, and ensure
                platform security.
              </p>
              <p>
                <strong className="text-foreground">Legal obligation:</strong> We retain certain
                financial records as required by French accounting and tax law.
              </p>
              <p>
                <strong className="text-foreground">Consent:</strong> We send marketing emails only
                with your explicit opt-in. You may withdraw consent at any time.
              </p>
            </div>
          </section>

          <section>
            <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
              4. Data retention
            </h2>
            <p className="mt-3">
              We retain your account data for as long as your account is active. If you delete your
              account, we will delete or anonymise your personal data within 90 days, except where
              retention is required by law (e.g. billing records retained for 10 years under French
              law). Anonymised, aggregated analytics data may be retained indefinitely.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
              5. Data sharing
            </h2>
            <p className="mt-3">
              We do not sell your personal data. We share data only with trusted sub-processors to
              operate the Service, including:
            </p>
            <ul className="mt-2 list-inside list-disc space-y-1 pl-2">
              <li>
                <strong className="text-foreground">Stripe</strong> — payment processing (US,
                Privacy Shield / SCCs)
              </li>
              <li>
                <strong className="text-foreground">Resend</strong> — transactional email delivery
              </li>
              <li>
                <strong className="text-foreground">Vercel / AWS</strong> — cloud hosting and
                infrastructure
              </li>
            </ul>
            <p className="mt-3">
              All sub-processors are contractually bound to process data only on our instructions
              and in compliance with GDPR.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
              6. International transfers
            </h2>
            <p className="mt-3">
              Some of our sub-processors are located outside the EEA. Where data is transferred
              outside the EEA, we rely on Standard Contractual Clauses (SCCs) approved by the
              European Commission or other appropriate safeguards.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
              7. Your rights under GDPR
            </h2>
            <p className="mt-3">
              As a data subject under the GDPR you have the following rights:
            </p>
            <ul className="mt-2 list-inside list-disc space-y-1.5 pl-2">
              <li>
                <strong className="text-foreground">Access:</strong> request a copy of the personal
                data we hold about you.
              </li>
              <li>
                <strong className="text-foreground">Rectification:</strong> request correction of
                inaccurate data.
              </li>
              <li>
                <strong className="text-foreground">Erasure:</strong> request deletion of your
                personal data (&ldquo;right to be forgotten&rdquo;).
              </li>
              <li>
                <strong className="text-foreground">Portability:</strong> receive your data in a
                structured, machine-readable format.
              </li>
              <li>
                <strong className="text-foreground">Restriction:</strong> ask us to restrict
                processing while a complaint is being resolved.
              </li>
              <li>
                <strong className="text-foreground">Objection:</strong> object to processing based
                on legitimate interests.
              </li>
              <li>
                <strong className="text-foreground">Withdraw consent:</strong> withdraw consent for
                marketing emails at any time.
              </li>
            </ul>
            <p className="mt-3">
              To exercise any of these rights, email us at{" "}
              <a
                href={`mailto:${SITE.contact.email}`}
                className="text-foreground underline underline-offset-2"
              >
                {SITE.contact.email}
              </a>
              . We will respond within 30 days. You also have the right to lodge a complaint with the
              French data protection authority (CNIL) at{" "}
              <a
                href="https://www.cnil.fr"
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground underline underline-offset-2"
              >
                www.cnil.fr
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
              8. Security
            </h2>
            <p className="mt-3">
              We implement industry-standard technical and organisational measures to protect your
              personal data, including TLS encryption in transit, bcrypt password hashing, role-based
              access controls, and regular security reviews.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
              9. Changes to this Policy
            </h2>
            <p className="mt-3">
              We may update this Privacy Policy to reflect changes in our practices or legal
              requirements. We will notify you by email or via an in-app notice before material
              changes take effect.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
              10. Contact the DPO
            </h2>
            <p className="mt-3">
              For any privacy-related questions or to exercise your rights, contact our Data
              Protection Officer at{" "}
              <a
                href={`mailto:${SITE.contact.email}`}
                className="text-foreground underline underline-offset-2"
              >
                {SITE.contact.email}
              </a>{" "}
              or by post at {SITE.company.address}.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
