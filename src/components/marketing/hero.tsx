"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

// 3D scene is lazy-loaded client-side only — the hero text renders and is
// interactive immediately; the diagram fades in when its chunk arrives.
const HeroScene = dynamic(() => import("./three/hero-scene"), {
  ssr: false,
  loading: () => null,
});

export function Hero() {
  return (
    <section className="relative overflow-hidden px-4 pt-36 pb-4">
      {/* Ambient gradient */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_50%_at_50%_-10%,oklch(0.62_0.21_277/0.18),transparent)]"
      />
      {/* Subtle grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.13] [background-image:linear-gradient(oklch(1_0_0/0.08)_1px,transparent_1px),linear-gradient(90deg,oklch(1_0_0/0.08)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />

      <div className="mx-auto max-w-4xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Badge variant="secondary" className="mb-6 gap-1.5 px-3 py-1">
            <Sparkles className="size-3.5 text-indigo-400" />
            AI-powered architecture reviews
          </Badge>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08 }}
          className="text-balance text-4xl font-semibold tracking-tight sm:text-6xl"
        >
          Ship architectures that{" "}
          <span className="text-gradient">survive production</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.16 }}
          className="mx-auto mt-5 max-w-2xl text-pretty text-lg text-muted-foreground"
        >
          Upload a diagram — PNG, PDF, or Mermaid — and get a senior-level
          engineering review in seconds: bottlenecks, single points of failure,
          security gaps, and an improved architecture you can act on.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.24 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <Button size="lg" asChild>
            <Link href="/sign-up">
              Review my architecture <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="#preview">See it in action</Link>
          </Button>
        </motion.div>
      </div>

      {/* 3D architecture diagram — its own stage, never behind the text */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2, delay: 0.45 }}
        className="relative mx-auto h-[380px] w-full max-w-6xl sm:h-[460px] md:h-[520px] [mask-image:radial-gradient(120%_100%_at_50%_45%,black_58%,transparent_98%)]"
      >
        <HeroScene />
      </motion.div>
    </section>
  );
}
