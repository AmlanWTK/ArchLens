"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, RotateCcw, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const STEPS = [
  "Reading the diagram…",
  "Identifying components and data flows…",
  "Evaluating scalability and reliability…",
  "Hunting for single points of failure…",
  "Checking the security posture…",
  "Weighing trade-offs and costs…",
  "Drafting the improved architecture…",
  "Finalizing your report…",
];

type Status = "PENDING" | "PROCESSING" | "FAILED";

export function AnalysisRunner({
  id,
  status,
  error: initialError,
}: {
  id: string;
  status: Status;
  error?: string | null;
}) {
  const router = useRouter();
  const [failed, setFailed] = React.useState(status === "FAILED");
  const [error, setError] = React.useState(initialError ?? null);
  const [stepIdx, setStepIdx] = React.useState(0);
  const startedRef = React.useRef(false);

  const start = React.useCallback(async () => {
    setFailed(false);
    setError(null);
    setStepIdx(0);
    try {
      const res = await fetch(`/api/reviews/${id}/analyze`, { method: "POST" });
      const data = (await res.json()) as { status: string; error?: string };
      if (data.status === "COMPLETED") {
        router.refresh();
      } else if (data.status === "FAILED") {
        setFailed(true);
        setError(data.error ?? "Analysis failed");
      }
      // "PROCESSING" → polling below handles it
    } catch {
      setFailed(true);
      setError("Network error — check your connection and retry.");
    }
  }, [id, router]);

  // Kick off analysis exactly once for fresh reviews
  React.useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    if (status === "PENDING" || status === "PROCESSING") void start();
  }, [status, start]);

  // Poll status — covers reloads mid-analysis and concurrent tabs
  React.useEffect(() => {
    if (failed) return;
    const timer = setInterval(async () => {
      try {
        const res = await fetch(`/api/reviews/${id}`);
        if (!res.ok) return;
        const d = (await res.json()) as { status: string; error?: string | null };
        if (d.status === "COMPLETED") {
          clearInterval(timer);
          router.refresh();
        } else if (d.status === "FAILED") {
          clearInterval(timer);
          setFailed(true);
          setError(d.error ?? "Analysis failed");
        }
      } catch {
        // transient network hiccup — keep polling
      }
    }, 3000);
    return () => clearInterval(timer);
  }, [id, failed, router]);

  // Rotate the status message
  React.useEffect(() => {
    if (failed) return;
    const timer = setInterval(
      () => setStepIdx((i) => Math.min(i + 1, STEPS.length - 1)),
      5000
    );
    return () => clearInterval(timer);
  }, [failed]);

  if (failed) {
    return (
      <Card className="mt-4 border-destructive/40">
        <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
          <span className="flex size-11 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
            <TriangleAlert className="size-5" />
          </span>
          <div>
            <p className="font-medium">Analysis failed</p>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              {error ?? "Something went wrong while analyzing your diagram."}
            </p>
          </div>
          <Button onClick={start} className="mt-2">
            <RotateCcw className="size-4" /> Retry analysis
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mt-4">
      <CardContent className="flex flex-col items-center gap-4 p-10 text-center">
        <span className="relative flex size-12 items-center justify-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-primary/20" />
          <span className="relative flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Loader2 className="size-5 animate-spin" />
          </span>
        </span>
        <div>
          <p className="font-medium">Analyzing your architecture</p>
          <div className="mt-1 h-5">
            <AnimatePresence mode="wait">
              <motion.p
                key={stepIdx}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="text-sm text-muted-foreground"
              >
                {STEPS[stepIdx]}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          This usually takes 20–60 seconds.
        </p>
      </CardContent>
    </Card>
  );
}
