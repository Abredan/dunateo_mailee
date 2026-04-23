import { SITE } from "@/shared/config/site"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: `Terms of Service — ${SITE.name}`,
  description: `Terms of Service for ${SITE.name}.`,
}

const EFFECTIVE_DATE = "1 January 2025"

export default function TermsPage() {
  return (
    <div className="py-16 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Terms of Service
        </h1>
        <p className="mt-2 text-xs text-muted-foreground">Effective date: {EFFECTIVE_DATE}</p>

        <div className="mt-10 space-y-10 text-xs leading-relaxed text-muted-foreground sm:text-sm">
          <section>
            <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
              1. Introduction
            </h2>
            <p className="mt-3">
              These Terms of Service (&ldquo;Terms&rdquo;) govern your access to and use of the
              services provided by <strong className="text-foreground">{SITE.company.name}</strong>{" "}
              (&ldquo;ProspectAI&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;),
              including the ProspectAI platform accessible at {SITE.url} and any related APIs or
              applications (collectively, the &ldquo;Service&rdquo;).
            </p>
            <p className="mt-3">
              By creating an account or using the Service, you agree to be bound by these Terms. If
              you do not agree, do not use the Service.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
              2. Account registration
            </h2>
            <p className="mt-3">
              To use the Service you must create an account by providing a valid email address and
              password. You are responsible for maintaining the confidentiality of your credentials
              and for all activity that occurs under your account. You must notify us immediately at{" "}
              <a
                href={`mailto:${SITE.contact.supportEmail}`}
                className="text-foreground underline underline-offset-2"
              >
                {SITE.contact.supportEmail}
              </a>{" "}
              if you suspect any unauthorised use of your account.
            </p>
            <p className="mt-3">
              You must be at least 18 years old and have the legal authority to enter into these
              Terms on behalf of yourself or the organisation you represent.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
              3. Acceptable use
            </h2>
            <p className="mt-3">You agree not to use the Service to:</p>
            <ul className="mt-2 list-inside list-disc space-y-1 pl-2">
              <li>Send unsolicited bulk email (spam) or violate applicable anti-spam laws;</li>
              <li>
                Harass, threaten, defame, or otherwise harm individuals or organisations;
              </li>
              <li>
                Distribute malware, phishing content, or any material intended to deceive;
              </li>
              <li>
                Circumvent rate limits, scrape data beyond permitted API usage, or reverse-engineer
                the platform;
              </li>
              <li>
                Violate any applicable law or regulation, including data protection legislation.
              </li>
            </ul>
            <p className="mt-3">
              We reserve the right to suspend or terminate accounts that violate these rules without
              prior notice and without refund.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
              4. Subscriptions and payment
            </h2>
            <p className="mt-3">
              Paid plans are billed monthly in advance via Stripe. Prices are displayed exclusive of
              VAT. By providing payment details you authorise us to charge the applicable amount on
              each renewal date.
            </p>
            <p className="mt-3">
              You may cancel your subscription at any time from your account settings. Cancellation
              takes effect at the end of the current billing period; no partial refunds are issued
              for unused time unless required by applicable law.
            </p>
            <p className="mt-3">
              We may change our pricing on 30 days&apos; written notice. Continued use of the Service
              after the effective date of a price change constitutes acceptance of the new price.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
              5. Intellectual property
            </h2>
            <p className="mt-3">
              The Service and all underlying technology, trademarks, and content are the exclusive
              property of {SITE.company.name} or its licensors. Nothing in these Terms transfers any
              intellectual property rights to you.
            </p>
            <p className="mt-3">
              You retain all rights to the data you input into the Service (&ldquo;Customer
              Data&rdquo;). You grant us a limited licence to process Customer Data solely to
              provide the Service and as described in our Privacy Policy.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
              6. Limitation of liability
            </h2>
            <p className="mt-3">
              To the maximum extent permitted by applicable law, {SITE.company.name} shall not be
              liable for any indirect, incidental, special, consequential, or punitive damages,
              including but not limited to loss of profits, data, or goodwill, arising out of or
              related to your use of or inability to use the Service.
            </p>
            <p className="mt-3">
              Our total aggregate liability to you for any claims arising under or related to these
              Terms shall not exceed the amount you paid us in the twelve months preceding the claim.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
              7. Disclaimer of warranties
            </h2>
            <p className="mt-3">
              The Service is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo; without any
              warranty of any kind, express or implied, including warranties of merchantability,
              fitness for a particular purpose, or non-infringement. We do not guarantee that the
              Service will be error-free, uninterrupted, or meet your specific requirements.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
              8. Governing law and jurisdiction
            </h2>
            <p className="mt-3">
              These Terms are governed by French law. Any dispute arising out of or in connection
              with these Terms shall be subject to the exclusive jurisdiction of the courts of Paris,
              France, unless mandatory consumer protection laws in your country of residence provide
              otherwise.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
              9. Changes to these Terms
            </h2>
            <p className="mt-3">
              We may update these Terms from time to time. We will notify you by email or via an
              in-app notice at least 15 days before material changes take effect. Your continued use
              of the Service after the effective date constitutes your acceptance of the updated
              Terms.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
              10. Contact
            </h2>
            <p className="mt-3">
              Questions about these Terms? Reach us at{" "}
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
