---
name: Marketing site architecture
description: File layout, component patterns, and design decisions for the ProspectAI marketing site
type: project
---

The marketing site is fully built. Key facts:

- `shared/config/site.ts` exports a single `SITE` const with all brand/contact/company/legal info — all legal pages and footer import from here
- `app/(marketing)/layout.tsx` wraps all marketing routes with sticky top navbar (logo + Features/Pricing nav + CTA) and footer (copyright + legal links + social icons)
- `app/(marketing)/page.tsx` renders the landing page by composing `features/marketing/components/LandingPage.tsx`
- The old `app/page.tsx` was deleted — `app/(marketing)/page.tsx` is the `/` route (route groups don't affect URL)
- `features/marketing/components/LandingPage.tsx` is a pure Server Component — no `'use client'` needed; all sections are static HTML

Design language established:
- Primary colour: `oklch(0.457 0.24 277.023)` — a vivid indigo/violet
- Hero uses a radial `bg-primary/8 blur-3xl` gradient blob for depth, no images
- Feature cards use `bg-primary/10` icon wrappers with shadcn Card primitives
- How-it-works uses a vertical timeline with numbered circles and a connecting `w-px bg-border` line
- CTA banner: full `bg-primary` section with white/5 blur blobs for dimensionality
- Stats strip: `border-y bg-muted/30` with a 3-col `divide-x` grid
- All icons from `@tabler/icons-react`

Pricing page:
- 3 plans: Free (€0), Starter (€49/mo), Growth (€149/mo) — matches app plan config
- Highlighted plan gets `ring-2 ring-primary shadow-lg shadow-primary/10`
- Enterprise contact row below cards links to `SITE.contact.email`

Legal pages (terms, privacy, cookies):
- `max-w-3xl` prose layout, `space-y-10` sections
- h1 with effective date subtitle, h2 section headings with `font-heading text-base`
- Body text at `text-xs sm:text-sm text-muted-foreground`
- Links styled `text-foreground underline underline-offset-2`
- Cookie page includes a rendered `<table>` with alternating `even:bg-muted/20` rows
