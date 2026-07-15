import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Reveal } from "./reveal";

export function Cta() {
  return (
    <section className="px-4 pb-24">
      <Reveal>
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-2xl border px-6 py-16 text-center">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,oklch(0.62_0.21_277/0.2),transparent_70%)]"
          />
          <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Your next design review is 60 seconds away
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            Upload a diagram and see what a systematic AI review finds in your
            architecture. Free to start — no credit card.
          </p>
          <Button size="lg" className="mt-8" asChild>
            <Link href="/sign-up">
              Get started free <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </Reveal>
    </section>
  );
}
