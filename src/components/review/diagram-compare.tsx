"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, GitCompareArrows } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

import { MermaidDiagram } from "./mermaid-diagram";

type View = "original" | "improved" | "compare";

function CopySourceButton({ source, label }: { source: string; label: string }) {
  const [copied, setCopied] = React.useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(source);
      setCopied(true);
      toast.success(`${label} Mermaid source copied`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy to clipboard");
    }
  }

  return (
    <Button variant="ghost" size="sm" onClick={copy} className="text-muted-foreground">
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      Copy source
    </Button>
  );
}

function DiagramPanel({
  label,
  badge,
  source,
}: {
  label: string;
  badge?: "before" | "after";
  source: string;
}) {
  return (
    <div className="min-w-0">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-sm font-medium">
          {label}
          {badge === "before" && (
            <Badge variant="secondary" className="font-normal">As uploaded</Badge>
          )}
          {badge === "after" && (
            <Badge variant="success" className="font-normal">Recommended</Badge>
          )}
        </p>
        <CopySourceButton source={source} label={label} />
      </div>
      <MermaidDiagram source={source} />
    </div>
  );
}

export function DiagramCompare({
  original,
  improved,
}: {
  original: string;
  improved: string;
}) {
  const [view, setView] = React.useState<View>("improved");

  const options: { id: View; label: string }[] = [
    { id: "original", label: "Original" },
    { id: "improved", label: "Improved" },
    { id: "compare", label: "Side by side" },
  ];

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2 text-base">
          <GitCompareArrows className="size-4 text-primary" />
          Architecture diagrams
        </CardTitle>
        <div className="flex rounded-lg bg-secondary p-1">
          {options.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => setView(o.id)}
              className={cn(
                "cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-all",
                view === o.id
                  ? "bg-background shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {o.label}
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            {view === "original" && (
              <DiagramPanel label="Original architecture" badge="before" source={original} />
            )}
            {view === "improved" && (
              <DiagramPanel label="Improved architecture" badge="after" source={improved} />
            )}
            {view === "compare" && (
              <div className="grid gap-6 xl:grid-cols-2">
                <DiagramPanel label="Original" badge="before" source={original} />
                <DiagramPanel label="Improved" badge="after" source={improved} />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
