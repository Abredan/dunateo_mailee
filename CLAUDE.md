@AGENTS.md

# Mailee — Architecture & Coding Standards

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) + React 19 |
| Language | TypeScript 5 (strict mode) |
| Styling | Tailwind CSS 4 + shadcn/ui (latest) |
| Package manager | Bun |
| Path alias | `@/*` → project root (no `src/`) |

---

## Folder Structure (Feature-First)

`@/*` maps to the project root. There is no `src/` directory.

```
/                                   # project root
├── app/                            # Next.js App Router — routing only, no logic
│   ├── (marketing)/
│   ├── (app)/
│   │   └── [feature]/
│   │       ├── page.tsx            # Server Component — composes feature UI
│   │       └── layout.tsx
│   └── api/
│       └── [feature]/
│           └── route.ts            # HTTP adapter — thin, delegates to use cases
│
├── features/                       # One folder per bounded context
│   └── [feature]/
│       ├── components/             # UI components scoped to this feature
│       │   ├── FeatureView.tsx
│       │   └── FeatureForm.tsx
│       ├── actions.ts              # Server Functions ('use server' at top)
│       ├── commands/               # CQRS — write side
│       │   ├── SendEmailCommand.ts
│       │   └── send-email.handler.ts
│       ├── queries/                # CQRS — read side
│       │   ├── ListEmailsQuery.ts
│       │   └── list-emails.handler.ts
│       ├── domain/                 # Pure business logic (no framework imports)
│       │   ├── Email.ts            # Entity / aggregate root
│       │   └── EmailAddress.ts     # Value object
│       ├── ports/                  # Interfaces (inward & outward)
│       │   ├── EmailRepository.port.ts
│       │   └── MailProvider.port.ts
│       └── adapters/               # Implementations of ports
│           ├── ResendMailProvider.adapter.ts
│           └── PostgresEmailRepository.adapter.ts
│
├── shared/
│   ├── components/ui/              # shadcn/ui components (generated here)
│   ├── lib/
│   │   ├── utils.ts                # cn() and other shared utilities
│   │   └── di.ts                   # Dependency injection container
│   └── types/                      # Shared TypeScript types / DTOs
│
└── infrastructure/                 # Cross-cutting adapters (DB client, env, etc.)
    ├── db/
    └── env.ts                      # Typed env validation (Zod)
```

> `app/` owns routing. `features/` owns logic. Never put business logic in `app/`.

---

## Hexagonal Architecture (Ports & Adapters)

The dependency rule: **outer layers depend on inner layers, never the reverse.**

```
[Adapters / Infrastructure]
        ↓ implements
[Ports — interfaces]
        ↓ used by
[Application — commands & queries]
        ↓ operates on
[Domain — entities & value objects]
```

- **Domain**: no imports from Next.js, React, or any framework. Pure TypeScript classes/functions.
- **Ports**: TypeScript `interface` only. Define what the application *needs*, not how it is supplied.
- **Adapters**: concrete implementations (Resend, Postgres, HTTP clients). Live in `adapters/` or `infrastructure/`.
- **Application**: use cases invoke domain logic through ports. Injected with adapters at the composition root (`di.ts`).
- **Presentation**: Next.js Server Components call use cases directly — they *are* the outermost adapter.

---

## CQRS

Separate read and write paths. No mixed responsibility.

### Commands (write side)
```
features/emails/commands/
  SendEmailCommand.ts          # plain object: { to, subject, body }
  send-email.handler.ts        # takes command, calls domain + ports, returns void
```

A handler returns `void` or a result type — never a read model.

### Queries (read side)
```
features/emails/queries/
  ListEmailsQuery.ts           # plain object: { page, filter }
  list-emails.handler.ts       # returns flat DTO optimised for the UI
```

Queries **never** mutate state. Read models are flat DTOs, not domain entities.

### Wiring — Server Components call query handlers directly
```tsx
// app/(app)/emails/page.tsx
import { listEmailsHandler } from '@/features/emails/queries/list-emails.handler'

export default async function EmailsPage() {
  const emails = await listEmailsHandler({ page: 1 })
  return <EmailList emails={emails} />
}
```

### Server Actions call command handlers
Server Functions live in a dedicated `actions.ts` file — `'use server'` at the **top of the file**, never inline inside a component.

```ts
// features/emails/actions.ts
'use server'
import { sendEmailHandler } from '@/features/emails/commands/send-email.handler'
import { SendEmailCommand } from '@/features/emails/commands/SendEmailCommand'

export async function sendEmail(command: SendEmailCommand) {
  await sendEmailHandler(command)
}
```

Import and bind in the component:
```tsx
// features/emails/components/SendForm.tsx
'use client'
import { sendEmail } from '@/features/emails/actions'
```

---

## Caching (Next.js 16)

Next.js 16 replaces `unstable_cache`, `dynamic`, `revalidate`, and `fetchCache` exports with the `use cache` directive. Enable it in `next.config.ts`:

```ts
// next.config.ts
const nextConfig: NextConfig = {
  cacheComponents: true,
}
```

Mark a data-fetching function as cacheable:
```ts
import { cacheLife, cacheTag } from 'next/cache'

export async function getEmails() {
  'use cache'
  cacheLife('minutes')        // preset: seconds | minutes | hours | days | weeks | max
  cacheTag('emails')          // tag for targeted revalidation
  return db.emails.findMany()
}
```

Invalidate by tag after a mutation:
```ts
import { revalidateTag } from 'next/cache'

revalidateTag('emails')
```

> All pages are **dynamic by default** in Next.js 16. Do not add `export const dynamic = 'force-dynamic'` — it is a no-op and will be flagged as deprecated.

---

## SOLID Principles

| Principle | How it applies |
|---|---|
| **S** ingle Responsibility | One handler per command/query. One adapter per external service. Components render — they do not fetch. |
| **O** pen/Closed | Extend behaviour via new adapters or decorators (logging, caching), not by modifying handlers. |
| **L** iskov Substitution | Any adapter implementing a port must be swappable without changing the handler. |
| **I** nterface Segregation | Ports are narrow. `EmailRepository` has `findById` and `save`; `EmailSearch` is a separate port. |
| **D** ependency Inversion | Handlers depend on port interfaces, not adapter implementations. Inject via `di.ts`. |

---

## UI Components — shadcn/ui

Initialize once:
```bash
bunx shadcn@latest init
```

Install components:
```bash
bunx shadcn@latest add <component>
```

Components land in `shared/components/ui/`. Do not edit generated files; compose over them.

Feature-specific compound components live in `features/[feature]/components/`, importing from `@/shared/components/ui/`.

---

## Component Conventions

- **Server Components by default.** Add `'use client'` only when needed (event handlers, browser APIs, hooks).
- **Colocation**: keep a component's tests and types in the same feature folder.
- **Naming**: PascalCase files for components (`EmailList.tsx`), kebab-case for everything else (`list-emails.handler.ts`).
- **No barrel `index.ts` files** — import from the concrete file path.

---

## TypeScript Rules

- Strict mode is on — no `any`, no `ts-ignore`.
- Prefer `type` over `interface` for DTOs and read models. Use `interface` for ports (supports declaration merging).
- Value objects are `readonly` branded types or classes with validation in the constructor.
- Zod schemas live next to the port or route they validate.

---

## Environment Variables

- Validate all env vars at startup in `infrastructure/env.ts` using Zod.
- Never access `process.env` outside `env.ts`.
- Client-safe vars are prefixed `NEXT_PUBLIC_`.

---

## What NOT to do

- No business logic in `app/` route files or layout files.
- No direct DB calls inside React components.
- No `any` casts to silence type errors.
- No mixing commands and queries in a single handler.
- No adapter imports inside `domain/`.
- No `'use server'` inline inside a component function — always use a dedicated `actions.ts` file.
- No `export const dynamic`, `revalidate`, or `fetchCache` — use `use cache` + `cacheLife` instead.
- No `src/` directory — `@/*` resolves from the project root.
