import {
  FileSearch,
  GitCompareArrows,
  Gauge,
  FileDown,
  ShieldCheck,
  Workflow,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Reveal } from "./reveal";

const features = [
  {
    icon: FileSearch,
    title: "Any diagram format",
    body: "PNG, JPG, PDF exports, draw.io images, or raw Mermaid text. If you can draw it, we can review it.",
  },
  {
    icon: Gauge,
    title: "20+ analysis dimensions",
    body: "Scalability, reliability, security, cost, fault tolerance, caching, bottlenecks, SPOFs, monitoring, CI/CD readiness and more.",
  },
  {
    icon: ShieldCheck,
    title: "Severity-ranked issues",
    body: "Every finding is classified critical to low with concrete detail, so you know exactly what to fix first.",
  },
  {
    icon: Workflow,
    title: "Improved architecture",
    body: "Get a redesigned Mermaid diagram implementing the recommendations — not just a list of complaints.",
  },
  {
    icon: GitCompareArrows,
    title: "Before / after comparison",
    body: "View your original and the improved architecture side by side to see exactly what changed and why.",
  },
  {
    icon: FileDown,
    title: "Exportable reports",
    body: "Download any review as a polished PDF to share with your team or attach to a design doc.",
  },
];

export function Features() {
  return (
    <section id="features" className="mx-auto max-w-5xl px-4 py-24">
      <Reveal className="mx-auto mb-12 max-w-2xl text-center">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          A senior architect on demand
        </h2>
        <p className="mt-3 text-muted-foreground">
          Every review evaluates your system the way a principal engineer would
          — systematically, across every dimension that matters in production.
        </p>
      </Reveal>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f, i) => (
          <Reveal key={f.title} delay={i * 0.06}>
            <Card className="group h-full transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-indigo-500/5">
              <CardContent className="p-6">
                <span className="mb-4 flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <f.icon className="size-5" />
                </span>
                <h3 className="mb-1.5 font-medium">{f.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {f.body}
                </p>
              </CardContent>
            </Card>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
