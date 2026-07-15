import { Card, CardContent } from "@/components/ui/card";
import { Reveal } from "./reveal";

const testimonials = [
  {
    quote:
      "Caught a single point of failure in our payment flow that three human reviews missed. The improved diagram went straight into our design doc.",
    name: "Sarah K.",
    role: "Staff Engineer, fintech startup",
  },
  {
    quote:
      "We run every new service design through ArchLens before architecture review. It cut our review meetings from two hours to thirty minutes.",
    name: "Miguel A.",
    role: "Engineering Manager, SaaS scale-up",
  },
  {
    quote:
      "As a solo founder I don't have a principal engineer to sanity-check my designs. This is the next best thing — probably better at 3am.",
    name: "Priya R.",
    role: "Founder & CTO",
  },
];

export function Testimonials() {
  return (
    <section className="border-y bg-card/40 py-24">
      <div className="mx-auto max-w-5xl px-4">
        <Reveal className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Trusted by engineers who ship
          </h2>
        </Reveal>
        <div className="grid gap-4 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <Reveal key={t.name} delay={i * 0.08}>
              <Card className="h-full">
                <CardContent className="flex h-full flex-col p-6">
                  <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
                    “{t.quote}”
                  </p>
                  <div className="mt-5 border-t pt-4">
                    <p className="text-sm font-medium">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </CardContent>
              </Card>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
