"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { createCampaign } from "@/features/campaigns/actions"
import { Button } from "@/shared/components/ui/button"
import { Input } from "@/shared/components/ui/input"
import { Label } from "@/shared/components/ui/label"
import { Textarea } from "@/shared/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/shared/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/shared/components/ui/radio-group"
import { Switch } from "@/shared/components/ui/switch"
import { Badge } from "@/shared/components/ui/badge"
import { Progress } from "@/shared/components/ui/progress"

const STEPS = ["Context", "Target", "Sequence", "Review"] as const
type Step = (typeof STEPS)[number]

const schema = z.object({
  name: z.string().min(1, "Campaign name is required"),
  mode: z.enum(["b2b", "b2c"]),
  sector: z.string().min(1, "Sector is required"),
  region: z.string().optional(),
  targetSize: z.string().optional(),
  sequenceSteps: z.number().min(1).max(4),
  productName: z.string().min(1, "Product name is required"),
  category: z.string().min(1),
  valueProposition: z.string().min(1),
  socialProof: z.string().optional(),
  offer: z.string().min(1),
  tone: z.string().min(1),
  senderName: z.string().min(1),
  fromEmail: z.string().email(),
})

type FormValues = z.infer<typeof schema>

const SECTORS = [
  "Restauration", "BTP", "Commerce de détail", "Santé", "Services aux entreprises",
  "Immobilier", "Transport", "Industrie", "Tech / SaaS", "Education", "Finance",
]

const TONES = ["Conversationnel", "Professionnel", "Direct", "Inspirant", "Amical"]

const SIZES = ["TPE (< 10)", "PME (10-250)", "ETI (250-5000)", "Grand compte (> 5000)"]

const STEP_DELAYS: Record<number, string> = { 1: "Day 0", 2: "Day +3", 3: "Day +7", 4: "Day +14" }

type Props = { userId: string }

export function CampaignWizard({ userId }: Props) {
  const [currentStep, setCurrentStep] = useState(0)
  const [loading, setLoading] = useState(false)

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      mode: "b2b",
      sequenceSteps: 1,
      tone: "Conversationnel",
      sector: "",
    },
  })

  const stepProgress = ((currentStep + 1) / STEPS.length) * 100

  function nextStep() {
    setCurrentStep((s) => Math.min(s + 1, STEPS.length - 1))
  }

  function prevStep() {
    setCurrentStep((s) => Math.max(s - 1, 0))
  }

  async function onSubmit(values: FormValues) {
    setLoading(true)
    try {
      await createCampaign({
        userId,
        name: values.name,
        mode: values.mode,
        sector: values.sector,
        region: values.region,
        targetSize: values.targetSize,
        sequenceSteps: values.sequenceSteps,
        saasContext: {
          productName: values.productName,
          category: values.category,
          valueProposition: values.valueProposition,
          socialProof: values.socialProof ?? "",
          offer: values.offer,
          tone: values.tone,
          senderName: values.senderName,
          fromEmail: values.fromEmail,
        },
      })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "An error occurred")
      setLoading(false)
    }
  }

  const values = form.watch()

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">Step {currentStep + 1} of {STEPS.length}: {STEPS[currentStep]}</span>
          <span className="text-muted-foreground">{Math.round(stepProgress)}%</span>
        </div>
        <Progress value={stepProgress} className="h-1.5" />
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)}>
        {currentStep === 0 && (
          <Card>
            <CardHeader>
              <CardTitle>SaaS context</CardTitle>
              <CardDescription>Tell us about your product so the AI can write relevant emails</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Field label="Campaign name" error={form.formState.errors.name?.message}>
                <Input placeholder="Q3 Restauration Paris" {...form.register("name")} />
              </Field>

              <Field label="Mode">
                <RadioGroup
                  value={values.mode}
                  onValueChange={(v) => form.setValue("mode", v as "b2b" | "b2c")}
                  className="flex gap-4"
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="b2b" id="b2b" />
                    <Label htmlFor="b2b">B2B</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="b2c" id="b2c" />
                    <Label htmlFor="b2c">B2C</Label>
                  </div>
                </RadioGroup>
              </Field>

              <Field label="Product name" error={form.formState.errors.productName?.message}>
                <Input placeholder="Facturo" {...form.register("productName")} />
              </Field>

              <Field label="Category" error={form.formState.errors.category?.message}>
                <Input placeholder="SaaS invoicing" {...form.register("category")} />
              </Field>

              <Field label="Value proposition" error={form.formState.errors.valueProposition?.message}>
                <Textarea
                  placeholder="Helps SMBs invoice in 2 clicks and get paid 3x faster"
                  rows={2}
                  {...form.register("valueProposition")}
                />
              </Field>

              <Field label="Social proof" error={form.formState.errors.socialProof?.message}>
                <Input placeholder="500+ companies, 4.8/5 on Capterra" {...form.register("socialProof")} />
              </Field>

              <Field label="Entry offer" error={form.formState.errors.offer?.message}>
                <Input placeholder="30-day free trial, no credit card" {...form.register("offer")} />
              </Field>

              <div className="grid grid-cols-2 gap-4">
                <Field label="Sender name" error={form.formState.errors.senderName?.message}>
                  <Input placeholder="Jean" {...form.register("senderName")} />
                </Field>
                <Field label="From email" error={form.formState.errors.fromEmail?.message}>
                  <Input placeholder="jean@facturo.io" type="email" {...form.register("fromEmail")} />
                </Field>
              </div>

              <Field label="Tone">
                <Select value={values.tone ?? ""} onValueChange={(v) => form.setValue("tone", v ?? "")}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TONES.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </CardContent>
          </Card>
        )}

        {currentStep === 1 && (
          <Card>
            <CardHeader>
              <CardTitle>Target</CardTitle>
              <CardDescription>Define the companies you want to reach</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Field label="Sector" error={form.formState.errors.sector?.message}>
                <Select value={values.sector ?? ""} onValueChange={(v) => form.setValue("sector", v ?? "")}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a sector" />
                  </SelectTrigger>
                  <SelectContent>
                    {SECTORS.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field label="Region (optional)">
                <Input placeholder="Paris (75), Lyon (69)…" {...form.register("region")} />
              </Field>

              <Field label="Company size (optional)">
                <Select value={values.targetSize ?? ""} onValueChange={(v) => form.setValue("targetSize", v || undefined)}>
                  <SelectTrigger>
                    <SelectValue placeholder="All sizes" />
                  </SelectTrigger>
                  <SelectContent>
                    {SIZES.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </CardContent>
          </Card>
        )}

        {currentStep === 2 && (
          <Card>
            <CardHeader>
              <CardTitle>Sequence</CardTitle>
              <CardDescription>Configure the number of emails and their delays</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                {[1, 2, 3, 4].map((step) => (
                  <div key={step} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div>
                      <p className="font-medium text-sm">Email {step}</p>
                      <p className="text-xs text-muted-foreground">{STEP_DELAYS[step]}</p>
                    </div>
                    <Switch
                      checked={values.sequenceSteps >= step}
                      onCheckedChange={(checked) => {
                        if (checked) form.setValue("sequenceSteps", step)
                        else if (step > 1) form.setValue("sequenceSteps", step - 1)
                      }}
                      disabled={step === 1}
                    />
                  </div>
                ))}
              </div>
              <p className="text-sm text-muted-foreground">
                {values.sequenceSteps} email{values.sequenceSteps > 1 ? "s" : ""} per prospect
              </p>
            </CardContent>
          </Card>
        )}

        {currentStep === 3 && (
          <Card>
            <CardHeader>
              <CardTitle>Ready to launch</CardTitle>
              <CardDescription>Review your campaign before saving</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <ReviewRow label="Campaign" value={values.name} />
              <ReviewRow label="Mode" value={values.mode.toUpperCase()} />
              <ReviewRow label="Product" value={values.productName} />
              <ReviewRow label="Target" value={`${values.sector}${values.region ? ` · ${values.region}` : ""}${values.targetSize ? ` · ${values.targetSize}` : ""}`} />
              <ReviewRow label="Sequence" value={`${values.sequenceSteps} email${values.sequenceSteps > 1 ? "s" : ""}`} />
              <ReviewRow label="Tone" value={values.tone} />
              <ReviewRow label="Sender" value={`${values.senderName} <${values.fromEmail}>`} />
            </CardContent>
          </Card>
        )}

        <div className="flex justify-between mt-4">
          <Button type="button" variant="outline" onClick={prevStep} disabled={currentStep === 0}>
            ← Back
          </Button>
          {currentStep < STEPS.length - 1 ? (
            <Button type="button" onClick={nextStep}>
              Next →
            </Button>
          ) : (
            <Button type="submit" disabled={loading}>
              {loading ? "Saving…" : "Save campaign"}
            </Button>
          )}
        </div>
      </form>
    </div>
  )
}

function Field({ label, children, error }: { label: string; children: React.ReactNode; error?: string }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

function ReviewRow({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-muted-foreground shrink-0">{label}</span>
      <span className="font-medium text-right">{value ?? "—"}</span>
    </div>
  )
}
