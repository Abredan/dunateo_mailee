import { SITE } from "@/shared/config/site"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: `Cookie Policy — ${SITE.name}`,
  description: `Cookie Policy for ${SITE.name}.`,
}

const EFFECTIVE_DATE = "1 January 2025"

type CookieRow = {
  name: string
  provider: string
  purpose: string
  duration: string
}

const cookieTable: CookieRow[] = [
  {
    name: "session",
    provider: SITE.name,
    purpose: "Maintains your authenticated session",
    duration: "Session",
  },
  {
    name: "__stripe_mid",
    provider: "Stripe",
    purpose: "Fraud prevention and payment processing",
    duration: "1 year",
  },
  {
    name: "__stripe_sid",
    provider: "Stripe",
    purpose: "Fraud prevention during checkout",
    duration: "30 minutes",
  },
  {
    name: "_vercel_analytics",
    provider: "Vercel",
    purpose: "Anonymous page-view analytics (no PII)",
    duration: "1 year",
  },
  {
    name: "cookie_consent",
    provider: SITE.name,
    purpose: "Stores your cookie consent preference",
    duration: "1 year",
  },
]

export default function CookiesPage() {
  return (
    <div className="py-16 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Cookie Policy
        </h1>
        <p className="mt-2 text-xs text-muted-foreground">Effective date: {EFFECTIVE_DATE}</p>

        <div className="mt-10 space-y-10 text-xs leading-relaxed text-muted-foreground sm:text-sm">
          <section>
            <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
              1. What are cookies?
            </h2>
            <p className="mt-3">
              Cookies are small text files stored on your device by your browser when you visit a
              website. They allow the site to remember information about your visit — for example,
              that you are logged in — and to improve your experience on return visits.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
              2. Cookies we use
            </h2>
            <p className="mt-3">
              The table below lists every cookie set by {SITE.name} or our third-party partners
              when you use the Service.
            </p>

            <div className="mt-4 overflow-x-auto rounded-lg border border-border/60">
              <table className="w-full text-xs">
                <thead className="bg-muted/50">
                  <tr>
                    {["Cookie", "Provider", "Purpose", "Duration"].map((header) => (
                      <th
                        key={header}
                        className="px-3 py-2.5 text-left font-semibold text-foreground"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {cookieTable.map((row) => (
                    <tr key={row.name} className="even:bg-muted/20">
                      <td className="px-3 py-2.5 font-mono text-foreground">{row.name}</td>
                      <td className="px-3 py-2.5">{row.provider}</td>
                      <td className="px-3 py-2.5">{row.purpose}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap">{row.duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
              3. Cookie categories
            </h2>
            <div className="mt-3 space-y-4">
              <div>
                <p className="font-semibold text-foreground">Strictly necessary</p>
                <p className="mt-1">
                  Required for the platform to function. These include the session cookie and
                  Stripe security cookies. You cannot opt out of these without disabling core
                  features.
                </p>
              </div>
              <div>
                <p className="font-semibold text-foreground">Analytics</p>
                <p className="mt-1">
                  We use Vercel Analytics to collect anonymous, aggregated page-view data. No
                  personally identifiable information is stored. You may opt out by enabling
                  &ldquo;Do Not Track&rdquo; in your browser.
                </p>
              </div>
              <div>
                <p className="font-semibold text-foreground">Payment</p>
                <p className="mt-1">
                  Stripe sets cookies to detect fraud and process payments securely. These are
                  strictly necessary for paid plan features. See Stripe&apos;s{" "}
                  <a
                    href="https://stripe.com/cookies-policy/legal"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground underline underline-offset-2"
                  >
                    Cookie Policy
                  </a>{" "}
                  for more detail.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
              4. How to manage cookies
            </h2>
            <p className="mt-3">
              Most browsers allow you to view, block, or delete cookies through your browser
              settings. Note that blocking strictly necessary cookies will prevent you from logging
              in and using the Service. Common browser guides:
            </p>
            <ul className="mt-2 list-inside list-disc space-y-1 pl-2">
              <li>
                <a
                  href="https://support.google.com/chrome/answer/95647"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-foreground underline underline-offset-2"
                >
                  Google Chrome
                </a>
              </li>
              <li>
                <a
                  href="https://support.mozilla.org/en-US/kb/cookies-information-websites-store-on-your-computer"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-foreground underline underline-offset-2"
                >
                  Mozilla Firefox
                </a>
              </li>
              <li>
                <a
                  href="https://support.apple.com/en-gb/guide/safari/sfri11471/mac"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-foreground underline underline-offset-2"
                >
                  Apple Safari
                </a>
              </li>
            </ul>
          </section>

          <section>
            <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
              5. Changes to this policy
            </h2>
            <p className="mt-3">
              We may update this Cookie Policy as we add or remove cookies or as regulations change.
              Material updates will be communicated via email or an in-app notice.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-base font-semibold text-foreground sm:text-lg">
              6. Contact
            </h2>
            <p className="mt-3">
              Questions about our use of cookies? Email us at{" "}
              <a
                href={`mailto:${SITE.contact.email}`}
                className="text-foreground underline underline-offset-2"
              >
                {SITE.contact.email}
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
