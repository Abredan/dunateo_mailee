import { defineConfig } from "vitest/config"
import { resolve } from "path"

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      exclude: ["node_modules", ".next", "drizzle", "tests"],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 75,
        statements: 80,
      },
    },
    env: {
      DATABASE_URL: "postgresql://test:test@localhost:5432/prospectai_test",
      DATABASE_URL_UNPOOLED: "postgresql://test:test@localhost:5432/prospectai_test",
      BETTER_AUTH_SECRET: "test-secret-32-chars-minimum-here-ok",
      BETTER_AUTH_URL: "http://localhost:3000",
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
      ANTHROPIC_API_KEY: "sk-ant-test",
      RESEND_API_KEY: "re_test",
      RESEND_FROM_EMAIL: "test@resend.dev",
      RESEND_WEBHOOK_SECRET: "whsec_test",
      STRIPE_SECRET_KEY: "sk_test",
      NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: "pk_test",
      STRIPE_WEBHOOK_SECRET: "whsec_test",
      STRIPE_STARTER_MONTHLY_PRICE_ID: "price_test_starter_monthly",
      STRIPE_STARTER_YEARLY_PRICE_ID: "price_test_starter_yearly",
      STRIPE_GROWTH_MONTHLY_PRICE_ID: "price_test_growth_monthly",
      STRIPE_GROWTH_YEARLY_PRICE_ID: "price_test_growth_yearly",
      STRIPE_SCALE_MONTHLY_PRICE_ID: "price_test_scale_monthly",
      STRIPE_SCALE_YEARLY_PRICE_ID: "price_test_scale_yearly",
      INNGEST_EVENT_KEY: "test",
      INNGEST_SIGNING_KEY: "signkey-test",
    },
  },
  resolve: {
    alias: { "@": resolve(__dirname, "./") },
  },
})
