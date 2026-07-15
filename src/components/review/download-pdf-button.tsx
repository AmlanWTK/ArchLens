"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FileDown, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { getMermaid } from "@/components/review/mermaid-diagram";

/** Rasterize an SVG string to a PNG data URL via an offscreen canvas. */
function svgToPng(svg: string): Promise<string> {
  return new Promise((resolve, reject) => {
    // Mermaid SVGs size via viewBox; give them explicit dimensions
    const vb = svg.match(/viewBox="([\d.\-\s]+)"/);
    const [, , wRaw, hRaw] = (vb?.[1] ?? "0 0 800 600").split(/\s+/);
    const w = Math.max(1, Math.ceil(Number(wRaw) || 800));
    const h = Math.max(1, Math.ceil(Number(hRaw) || 600));
    const sized = svg.replace(
      /<svg /,
      `<svg width="${w}" height="${h}" `
    );

    const blob = new Blob([sized], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      try {
        const scale = 2; // 2x for crisp print
        const canvas = document.createElement("canvas");
        canvas.width = w * scale;
        canvas.height = h * scale;
        const ctx = canvas.getContext("2d")!;
        // dark backdrop matching the app's diagram theme
        ctx.fillStyle = "#101018";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.scale(scale, scale);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/png"));
      } catch (err) {
        reject(err);
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not load diagram SVG"));
    };
    img.src = url;
  });
}

async function renderMermaidPng(source: string): Promise<string | null> {
  try {
    const mermaid = await getMermaid();
    const id = `pdf-mmd-${Math.random().toString(36).slice(2)}`;
    const { svg } = await mermaid.render(id, source);
    return await svgToPng(svg);
  } catch {
    // Diagram conversion is best-effort; PDF falls back to source text
    return null;
  }
}

export function DownloadPdfButton({
  id,
  title,
  originalMermaid,
  improvedMermaid,
}: {
  id: string;
  title: string;
  originalMermaid: string;
  improvedMermaid: string;
}) {
  const [preparing, setPreparing] = React.useState(false);

  async function download() {
    if (preparing) return;
    setPreparing(true);
    try {
      // Rasterize both diagrams client-side so the PDF can embed them
      const [originalPng, improvedPng] = await Promise.all([
        renderMermaidPng(originalMermaid),
        renderMermaidPng(improvedMermaid),
      ]);

      const res = await fetch(`/api/export/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ originalPng, improvedPng }),
      });
      if (!res.ok) throw new Error("Export failed");

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `archlens-${title.replace(/[^a-z0-9-_ ]/gi, "").trim().replace(/\s+/g, "-").slice(0, 60) || "review"}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("PDF downloaded");
    } catch {
      toast.error("Could not generate the PDF — please try again");
    } finally {
      setPreparing(false);
    }
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={download} disabled={preparing}>
        {preparing ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <FileDown className="size-4" />
        )}
        Download PDF
      </Button>

      {/* Full-screen "preparing" overlay */}
      <AnimatePresence>
        {preparing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-background/80 backdrop-blur-sm"
          >
            <span className="relative flex size-14 items-center justify-center">
              <span className="absolute inset-0 animate-ping rounded-full bg-primary/20" />
              <span className="relative flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Loader2 className="size-6 animate-spin" />
              </span>
            </span>
            <div className="text-center">
              <p className="font-medium">Preparing your PDF</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Rendering diagrams and building the report — a few seconds…
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
