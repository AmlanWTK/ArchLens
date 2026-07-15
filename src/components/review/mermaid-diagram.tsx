"use client";

import * as React from "react";
import { TriangleAlert } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

let initialized = false;

async function getMermaid() {
  const mermaid = (await import("mermaid")).default;
  if (!initialized) {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      theme: "base",
      themeVariables: {
        darkMode: true,
        background: "transparent",
        fontFamily: "var(--font-geist-sans), system-ui, sans-serif",
        fontSize: "14px",
        primaryColor: "#15151f",
        primaryBorderColor: "#6366f1",
        primaryTextColor: "#f4f4f6",
        secondaryColor: "#131320",
        tertiaryColor: "#101018",
        lineColor: "#818cf8",
        edgeLabelBackground: "#15151f",
        clusterBkg: "#12121c",
        clusterBorder: "#2a2a3d",
        titleColor: "#f4f4f6",
        nodeTextColor: "#f4f4f6",
      },
      // htmlLabels:false keeps labels as native SVG text, which allows
      // canvas-based SVG→PNG conversion for PDF export in every browser
      flowchart: { curve: "basis", padding: 12, htmlLabels: false },
    });
    initialized = true;
  }
  return mermaid;
}

export { getMermaid };

let counter = 0;

/** Renders Mermaid source to themed SVG, client-side, lazily. */
export function MermaidDiagram({
  source,
  className,
}: {
  source: string;
  className?: string;
}) {
  const [svg, setSvg] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const idRef = React.useRef(`archlens-mmd-${++counter}`);

  React.useEffect(() => {
    let cancelled = false;
    setSvg(null);
    setError(null);

    (async () => {
      try {
        const mermaid = await getMermaid();
        const { svg: rendered } = await mermaid.render(idRef.current, source);
        if (!cancelled) setSvg(rendered);
      } catch (err) {
        // Mermaid can leave a dangling element behind on parse failure
        document.getElementById(idRef.current)?.remove();
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Could not render diagram"
          );
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [source]);

  if (error) {
    return (
      <div className={cn("rounded-lg border border-dashed p-4", className)}>
        <p className="mb-2 flex items-center gap-1.5 text-xs text-muted-foreground">
          <TriangleAlert className="size-3.5 text-warning" />
          The diagram could not be rendered — showing source instead.
        </p>
        <pre className="max-h-72 overflow-auto rounded-md bg-secondary p-3 font-mono text-xs leading-relaxed">
          {source}
        </pre>
      </div>
    );
  }

  if (!svg) {
    return <Skeleton className={cn("h-72 w-full rounded-lg", className)} />;
  }

  return (
    <div
      className={cn(
        // dot-grid backdrop, centered scrollable diagram
        "overflow-auto rounded-lg border bg-[radial-gradient(oklch(1_0_0/0.06)_1px,transparent_1px)] [background-size:18px_18px] p-4",
        "[&_svg]:mx-auto [&_svg]:h-auto [&_svg]:max-w-full",
        className
      )}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
