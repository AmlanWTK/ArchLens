import Link from "next/link";
import { Check } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";

const tiers = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    highlight: false,
    cta: "Start free",
    features: [
      "3 reviews per month",
      "PNG, JPG & Mermaid uploads",
      "Full analysis report",
      "Review history",
    ],
  },
  {
    name: "Pro",
    price: "$19",
    period: "per month",
    highlight: true,
    cta: "Start 14-day trial",
    features: [
      "Unlimited reviews",
      "PDF document analysis",
      "Improved architecture diagrams",
      "Before / after comparison",
      "PDF report export",
      "Priority processing",
    ],
  },
  {
    name: "Team",
    price: "$49",
    period: "per month",
    highlight: false,
    cta: "Contact sales",
    features: [
      "Everything in Pro",
      "5 team seats",
      "Shared review workspace",
      "SSO / SAML",
      "Dedicated support",
    ],
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="mx-auto max-w-5xl px-4 py-24">
      <Reveal className="mx-auto mb-12 max-w-2xl text-center">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Simple, honest pricing
        </h2>
        <p className="mt-3 text-muted-foreground">
          Start free. Upgrade when your architecture does.
        </p>
      </Reveal>
      <div className="grid gap-4 md:grid-cols-3">
        {tiers.map((t, i) => (
          <Reveal key={t.name} delay={i * 0.08}>
            <Card
              className={cn(
                "relative h-full",
                t.highlight &&
                  "border-primary/50 shadow-xl shadow-indigo-500/10"
              )}
            >
              {t.highlight && (
                <Badge className="absolute -top-2.5 left-1/2 -translate-x-1/2">
                  Most popular
                </Badge>
              )}
              <CardContent className="flex h-full flex-col p-6">
                <h3 className="font-medium">{t.name}</h3>
                <p className="mt-3">
                  <span className="text-4xl font-semibold tracking-tight">
                    {t.price}
                  </span>
                  <span className="ml-1.5 text-sm text-muted-foreground">
                    {t.period}
                  </span>
                </p>
                <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                  {t.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-success" />
                      <span className="text-muted-foreground">{f}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  className="mt-6 w-full"
                  variant={t.highlight ? "default" : "outline"}
                  asChild
                >
                  <Link href="/sign-up">{t.cta}</Link>
                </Button>
              </CardContent>
            </Card>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
