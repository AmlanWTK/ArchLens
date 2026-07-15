import { z } from "zod";

/**
 * Core domain contract — the structured review the AI must produce.
 * The Gemini response is validated against this schema before it
 * ever touches the DB or the UI, so the whole app can trust the shape.
 */

export const CATEGORY_KEYS = [
  "scalability",
  "reliability",
  "availability",
  "performance",
  "security",
  "maintainability",
  "costEfficiency",
  "faultTolerance",
] as const;

export type CategoryKey = (typeof CATEGORY_KEYS)[number];

export const categoryScoreSchema = z.object({
  /** 1–5 star rating */
  stars: z.number().int().min(1).max(5),
  summary: z.string(),
});

export const issueSchema = z.object({
  title: z.string(),
  detail: z.string(),
  severity: z.enum(["critical", "high", "medium", "low"]),
  /** Which analysis dimension this issue belongs to */
  category: z.string(),
});

export const recommendationSchema = z.object({
  title: z.string(),
  detail: z.string(),
  effort: z.enum(["low", "medium", "high"]),
});

export const reviewResultSchema = z.object({
  /** Short human title inferred from the diagram, e.g. "E-commerce microservices on AWS" */
  detectedTitle: z.string(),
  /** What the AI understood the system to be — shown as intro paragraph */
  architectureSummary: z.string(),
  /** Components the AI identified in the diagram */
  detectedComponents: z.array(z.string()),

  /** 0–10 with one decimal, e.g. 9.1 */
  overallScore: z.number().min(0).max(10),

  categoryScores: z.object({
    scalability: categoryScoreSchema,
    reliability: categoryScoreSchema,
    availability: categoryScoreSchema,
    performance: categoryScoreSchema,
    security: categoryScoreSchema,
    maintainability: categoryScoreSchema,
    costEfficiency: categoryScoreSchema,
    faultTolerance: categoryScoreSchema,
  }),

  detectedIssues: z.array(issueSchema),

  recommendations: z.object({
    high: z.array(recommendationSchema),
    medium: z.array(recommendationSchema),
    low: z.array(recommendationSchema),
  }),

  tradeoffs: z.object({
    pros: z.array(z.string()),
    cons: z.array(z.string()),
  }),

  /** Prose paragraphs of suggested improvements */
  suggestedImprovements: z.array(z.string()),
  /** Recommended target cloud architecture, prose */
  suggestedCloudArchitecture: z.string(),

  /** Mermaid source reconstructing the ORIGINAL uploaded architecture */
  originalMermaid: z.string(),
  /** Mermaid source of the IMPROVED architecture */
  improvedMermaid: z.string(),
});

export type CategoryScore = z.infer<typeof categoryScoreSchema>;
export type Issue = z.infer<typeof issueSchema>;
export type Recommendation = z.infer<typeof recommendationSchema>;
export type ReviewResult = z.infer<typeof reviewResultSchema>;

export const CATEGORY_LABELS: Record<CategoryKey, string> = {
  scalability: "Scalability",
  reliability: "Reliability",
  availability: "Availability",
  performance: "Performance",
  security: "Security",
  maintainability: "Maintainability",
  costEfficiency: "Cost Efficiency",
  faultTolerance: "Fault Tolerance",
};
