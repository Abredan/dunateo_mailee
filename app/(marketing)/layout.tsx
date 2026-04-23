import Link from "next/link"
import { SITE } from "@/shared/config/site"
import { Button } from "@/shared/components/ui/button"
import { Separator } from "@/shared/components/ui/separator"
import {
  IconBolt,
  IconBrandTwitter,
  IconBrandLinkedin,
} from "@tabler/icons-react"

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex size-7 items-center justify-center rounded-md bg-primary">
              <IconBolt className="size-4 text-primary-foreground" />
            </div>
            <span className="font-heading text-sm font-semibold">{SITE.name}</span>
          </Link>

          <nav className="hidden items-center gap-6 sm:flex">
            <Link
              href="/#features"
              className="text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              Features
            </Link>
            <Link
              href="/pricing"
              className="text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              Pricing
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Log in
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm">Get started</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border/40 bg-muted/30">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
            <div className="flex flex-col gap-2">
              <Link href="/" className="flex items-center gap-2">
                <div className="flex size-6 items-center justify-center rounded bg-primary">
                  <IconBolt className="size-3.5 text-primary-foreground" />
                </div>
                <span className="font-heading text-xs font-semibold">{SITE.name}</span>
              </Link>
              <p className="text-xs text-muted-foreground">
                &copy; {new Date().getFullYear()} {SITE.company.name}. All rights reserved.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link
                href={SITE.legal.termsUrl}
                className="text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                Terms
              </Link>
              <Link
                href={SITE.legal.privacyPolicyUrl}
                className="text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                Privacy
              </Link>
              <Link
                href={SITE.legal.cookiesUrl}
                className="text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                Cookies
              </Link>
              <Separator orientation="vertical" className="hidden h-3 sm:block" />
              <div className="flex items-center gap-3">
                <a
                  href={SITE.social.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                  aria-label="Twitter"
                >
                  <IconBrandTwitter className="size-3.5" />
                </a>
                <a
                  href={SITE.social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                  aria-label="LinkedIn"
                >
                  <IconBrandLinkedin className="size-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
