import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Check,
  Cloud,
  Lightbulb,
  Scale,
  TriangleAlert,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  CATEGORY_KEYS,
  CATEGORY_LABELS,
  type Issue,
  type Recommendation,
  type ReviewResult,
} from "@/types/review";
import { cn } from "@/lib/utils";

import { DiagramCompare } from "./diagram-compare";
import { ScoreRing } from "./score-ring";
import { Stars } from "./stars";

/* ── severity / effort helpers ─────────────────────── */

const SEVERITY_ORDER = { critical: 0, high: 1, medium: 2, low: 3 } as const;

const SEVERITY_STYLES: Record<Issue["severity"], string> = {
  critical: "bg-destructive/15 text-destructive",
  high: "bg-orange-500/15 text-orange-400",
  medium: "bg-warning/15 text-warning",
  low: "bg-secondary text-muted-foreground",
};

function SeverityBadge({ severity }: { severity: Issue["severity"] }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize",
        SEVERITY_STYLES[severity]
      )}
    >
      {severity}
    </span>
  );
}

function EffortBadge({ effort }: { effort: Recommendation["effort"] }) {
  return (
    <Badge variant="outline" className="shrink-0 font-normal text-muted-foreground">
      {effort} effort
    </Badge>
  );
}

function SectionTitle({
  icon: Icon,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <CardTitle className="flex items-center gap-2 text-base">
      <Icon className="size-4 text-primary" />
      {children}
    </CardTitle>
  );
}

/* ── recommendation group ──────────────────────────── */

const PRIORITY_META = {
  high: { label: "High priority", icon: ArrowUp, color: "text-destructive" },
  medium: { label: "Medium priority", icon: ArrowRight, color: "text-warning" },
  low: { label: "Low priority", icon: ArrowDown, color: "text-muted-foreground" },
} as const;

function RecommendationGroup({
  priority,
  items,
}: {
  priority: keyof typeof PRIORITY_META;
  items: Recommendation[];
}) {
  if (items.length === 0) return null;
  const meta = PRIORITY_META[priority];

  return (
    <div>
      <p className={cn("mb-2 flex items-center gap-1.5 text-sm font-medium", meta.color)}>
        <meta.icon className="size-4" />
        {meta.label}
      </p>
      <div className="flex flex-col gap-2">
        {items.map((r, i) => (
          <div key={i} className="rounded-lg border bg-secondary/40 p-3.5">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-medium">{r.title}</p>
              <EffortBadge effort={r.effort} />
            </div>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {r.detail}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── the report ────────────────────────────────────── */

export function ReviewReport({ result }: { result: ReviewResult }) {
  const issues = [...result.detectedIssues].sort(
    (a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]
  );

  return (
    <div className="flex flex-col gap-4">
      {/* Score + summary */}
      <div className="grid gap-4 md:grid-cols-[auto_1fr]">
        <Card>
          <CardContent className="flex h-full flex-col items-center justify-center gap-2 p-6">
            <ScoreRing score={result.overallScore} />
            <p className="text-sm text-muted-foreground">Overall score</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <h2 className="font-medium">{result.detectedTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {result.architectureSummary}
            </p>
            {result.detectedComponents.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {result.detectedComponents.map((c) => (
                  <Badge key={c} variant="secondary" className="font-normal">
                    {c}
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Category scores */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {CATEGORY_KEYS.map((key) => {
          const cat = result.categoryScores[key];
          return (
            <Card key={key}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium">{CATEGORY_LABELS[key]}</p>
                  <Stars filled={cat.stars} />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {cat.summary}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Detected issues */}
      {issues.length > 0 && (
        <Card>
          <CardHeader>
            <SectionTitle icon={TriangleAlert}>
              Detected issues ({issues.length})
            </SectionTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {issues.map((issue, i) => (
              <div key={i} className="rounded-lg border bg-secondary/40 p-3.5">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-medium">{issue.title}</p>
                  <SeverityBadge severity={issue.severity} />
                </div>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {issue.detail}
                </p>
                <p className="mt-1.5 text-xs text-muted-foreground/70">
                  {issue.category}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <SectionTitle icon={Lightbulb}>Recommendations</SectionTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <RecommendationGroup priority="high" items={result.recommendations.high} />
          <RecommendationGroup priority="medium" items={result.recommendations.medium} />
          <RecommendationGroup priority="low" items={result.recommendations.low} />
        </CardContent>
      </Card>

      {/* Trade-offs */}
      <Card>
        <CardHeader>
          <SectionTitle icon={Scale}>Architecture trade-offs</SectionTitle>
        </CardHeader>
        <CardContent className="grid gap-6 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-sm font-medium text-success">Pros</p>
            <ul className="flex flex-col gap-2">
              {result.tradeoffs.pros.map((p, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <Check className="mt-0.5 size-4 shrink-0 text-success" />
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-destructive">Cons</p>
            <ul className="flex flex-col gap-2">
              {result.tradeoffs.cons.map((c, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <X className="mt-0.5 size-4 shrink-0 text-destructive" />
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Suggested improvements */}
      {result.suggestedImprovements.length > 0 && (
        <Card>
          <CardHeader>
            <SectionTitle icon={ArrowUp}>Suggested improvements</SectionTitle>
          </CardHeader>
          <CardContent>
            <ol className="flex flex-col gap-3">
              {result.suggestedImprovements.map((s, i) => (
                <li key={i} className="flex gap-3 text-sm leading-relaxed text-muted-foreground">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                    {i + 1}
                  </span>
                  {s}
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      )}

      {/* Suggested cloud architecture */}
      <Card>
        <CardHeader>
          <SectionTitle icon={Cloud}>Suggested cloud architecture</SectionTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {result.suggestedCloudArchitecture}
          </p>
        </CardContent>
      </Card>

      {/* Interactive diagrams: original vs improved */}
      <DiagramCompare
        original={result.originalMermaid}
        improved={result.improvedMermaid}
      />
    </div>
  );
}
