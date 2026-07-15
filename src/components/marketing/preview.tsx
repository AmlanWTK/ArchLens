import { Upload, ScanSearch, FileCheck2 } from "lucide-react";

import { MockReview } from "./mock-review";
import { Reveal } from "./reveal";

const steps = [
  {
    icon: Upload,
    step: "01",
    title: "Upload your diagram",
    body: "Drag in a PNG, JPG, PDF, or paste Mermaid source. Uploads are stored securely and never used for training.",
  },
  {
    icon: ScanSearch,
    step: "02",
    title: "AI analyzes the system",
    body: "A vision model identifies every component and data flow, then evaluates the design across 20+ engineering dimensions.",
  },
  {
    icon: FileCheck2,
    step: "03",
    title: "Get an actionable review",
    body: "Scores, ranked issues, prioritized recommendations, trade-offs, and an improved architecture diagram — exportable as PDF.",
  },
];

export function Preview() {
  return (
    <section id="preview" className="border-y bg-card/40 py-24">
      <div className="mx-auto max-w-5xl px-4">
        <Reveal className="mx-auto mb-14 max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            From diagram to decision in under a minute
          </h2>
        </Reveal>
        <div className="grid gap-10 md:grid-cols-3">
          {steps.map((s, i) => (
            <Reveal key={s.step} delay={i * 0.1}>
              <div className="relative">
                <span className="font-mono text-sm text-primary">{s.step}</span>
                <span className="mt-3 mb-4 flex size-11 items-center justify-center rounded-xl border bg-background shadow-sm">
                  <s.icon className="size-5 text-primary" />
                </span>
                <h3 className="mb-1.5 font-medium">{s.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {s.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.15} className="mt-16">
          <MockReview />
        </Reveal>
      </div>
    </section>
  );
}
