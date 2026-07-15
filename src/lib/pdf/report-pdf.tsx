import {
  Document,
  Image,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";

import {
  CATEGORY_KEYS,
  CATEGORY_LABELS,
  type Issue,
  type Recommendation,
  type ReviewResult,
} from "@/types/review";

/* Print-friendly light palette */
const C = {
  text: "#111827",
  muted: "#6b7280",
  faint: "#9ca3af",
  border: "#e5e7eb",
  bg: "#f9fafb",
  accent: "#4f46e5",
  green: "#059669",
  red: "#dc2626",
  orange: "#ea580c",
  amber: "#d97706",
};

const s = StyleSheet.create({
  page: {
    padding: 42,
    fontSize: 9.5,
    fontFamily: "Helvetica",
    color: C.text,
    lineHeight: 1.45,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    borderBottomWidth: 1.5,
    borderBottomColor: C.accent,
    paddingBottom: 10,
    marginBottom: 18,
  },
  brand: { fontSize: 13, fontFamily: "Helvetica-Bold", color: C.accent },
  headerMeta: { fontSize: 8, color: C.muted, textAlign: "right" },
  h1: { fontSize: 17, fontFamily: "Helvetica-Bold", marginBottom: 2 },
  section: { marginTop: 16 },
  h2: {
    fontSize: 11.5,
    fontFamily: "Helvetica-Bold",
    marginBottom: 6,
    color: C.accent,
  },
  p: { color: C.text },
  muted: { color: C.muted },
  scoreRow: { flexDirection: "row", gap: 12, marginTop: 14 },
  scoreBox: {
    width: 110,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 6,
    paddingVertical: 16,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  scoreValue: { fontSize: 26, fontFamily: "Helvetica-Bold", lineHeight: 1 },
  scoreCaption: { fontSize: 8, color: C.muted, lineHeight: 1 },
  summaryBox: {
    flex: 1,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 6,
    padding: 12,
    backgroundColor: C.bg,
  },
  catRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 0.5,
    borderBottomColor: C.border,
    paddingVertical: 5,
  },
  starRow: { flexDirection: "row", gap: 2 },
  starBox: { width: 8, height: 8, borderRadius: 2 },
  item: {
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 6,
    padding: 9,
    marginBottom: 6,
    backgroundColor: C.bg,
  },
  itemHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  itemTitle: { fontFamily: "Helvetica-Bold", flex: 1 },
  chip: { fontSize: 8, fontFamily: "Helvetica-Bold" },
  twoCol: { flexDirection: "row", gap: 16 },
  col: { flex: 1 },
  bullet: { flexDirection: "row", gap: 5, marginBottom: 3 },
  code: {
    fontFamily: "Courier",
    fontSize: 8,
    backgroundColor: C.bg,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 6,
    padding: 10,
  },
  footer: {
    position: "absolute",
    bottom: 22,
    left: 42,
    right: 42,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 7.5,
    color: C.faint,
  },
});

function Stars({ filled }: { filled: number }) {
  return (
    <View style={s.starRow}>
      {Array.from({ length: 5 }).map((_, i) => (
        <View
          key={i}
          style={[
            s.starBox,
            { backgroundColor: i < filled ? C.accent : C.border },
          ]}
        />
      ))}
    </View>
  );
}

const SEVERITY_COLOR: Record<Issue["severity"], string> = {
  critical: C.red,
  high: C.orange,
  medium: C.amber,
  low: C.muted,
};

function scoreColor(score: number) {
  if (score < 4) return C.red;
  if (score < 7) return C.amber;
  return C.green;
}

function RecommendationBlock({
  label,
  color,
  items,
}: {
  label: string;
  color: string;
  items: Recommendation[];
}) {
  if (items.length === 0) return null;
  return (
    <View style={{ marginBottom: 8 }}>
      <Text style={{ fontFamily: "Helvetica-Bold", color, marginBottom: 4 }}>
        {label}
      </Text>
      {items.map((r, i) => (
        <View key={i} style={s.item} wrap={false}>
          <View style={s.itemHead}>
            <Text style={s.itemTitle}>{r.title}</Text>
            <Text style={[s.chip, { color: C.muted }]}>{r.effort} effort</Text>
          </View>
          <Text style={s.muted}>{r.detail}</Text>
        </View>
      ))}
    </View>
  );
}

function DiagramSection({
  heading,
  png,
  source,
}: {
  heading: string;
  png?: string | null;
  source: string;
}) {
  return (
    <View style={s.section}>
      <Text style={s.h2}>{heading}</Text>
      {png ? (
        <Image
          src={png}
          style={{
            maxWidth: "100%",
            borderRadius: 6,
            borderWidth: 1,
            borderColor: C.border,
          }}
        />
      ) : (
        <>
          <Text style={s.code}>{source}</Text>
          <Text style={[s.muted, { fontSize: 7.5, marginTop: 4 }]}>
            Paste this block into mermaid.live to view the diagram.
          </Text>
        </>
      )}
    </View>
  );
}

export function ReportPDF({
  title,
  createdAt,
  result,
  diagrams,
}: {
  title: string;
  createdAt: Date;
  result: ReviewResult;
  diagrams?: { originalPng?: string | null; improvedPng?: string | null };
}) {
  const issues = [...result.detectedIssues].sort((a, b) => {
    const order = { critical: 0, high: 1, medium: 2, low: 3 };
    return order[a.severity] - order[b.severity];
  });

  return (
    <Document title={`${title} — Architecture Review`} author="ArchLens">
      <Page size="A4" style={s.page}>
        {/* Header */}
        <View style={s.header} fixed>
          <Text style={s.brand}>ArchLens</Text>
          <Text style={s.headerMeta}>
            AI System Design Review{"\n"}
            {createdAt.toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </Text>
        </View>

        <Text style={s.h1}>{title}</Text>
        <Text style={s.muted}>{result.detectedTitle}</Text>

        {/* Score + summary */}
        <View style={s.scoreRow}>
          <View style={s.scoreBox}>
            <Text
              style={[s.scoreValue, { color: scoreColor(result.overallScore) }]}
            >
              {result.overallScore.toFixed(1)}
            </Text>
            <Text style={s.scoreCaption}>overall / 10</Text>
          </View>
          <View style={s.summaryBox}>
            <Text style={s.p}>{result.architectureSummary}</Text>
            {result.detectedComponents.length > 0 && (
              <Text style={[s.muted, { marginTop: 6, fontSize: 8 }]}>
                Components: {result.detectedComponents.join(" · ")}
              </Text>
            )}
          </View>
        </View>

        {/* Category scores */}
        <View style={s.section}>
          <Text style={s.h2}>Category Scores</Text>
          {CATEGORY_KEYS.map((key) => {
            const cat = result.categoryScores[key];
            return (
              <View key={key} style={s.catRow} wrap={false}>
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text style={{ fontFamily: "Helvetica-Bold" }}>
                    {CATEGORY_LABELS[key]}
                  </Text>
                  <Text style={[s.muted, { fontSize: 8.5 }]}>{cat.summary}</Text>
                </View>
                <Stars filled={cat.stars} />
              </View>
            );
          })}
        </View>

        {/* Issues */}
        <View style={s.section}>
          <Text style={s.h2}>Detected Issues ({issues.length})</Text>
          {issues.map((issue, i) => (
            <View key={i} style={s.item} wrap={false}>
              <View style={s.itemHead}>
                <Text style={s.itemTitle}>{issue.title}</Text>
                <Text
                  style={[s.chip, { color: SEVERITY_COLOR[issue.severity] }]}
                >
                  {issue.severity.toUpperCase()}
                </Text>
              </View>
              <Text style={s.muted}>{issue.detail}</Text>
            </View>
          ))}
        </View>

        {/* Recommendations */}
        <View style={s.section}>
          <Text style={s.h2}>Recommendations</Text>
          <RecommendationBlock
            label="High priority"
            color={C.red}
            items={result.recommendations.high}
          />
          <RecommendationBlock
            label="Medium priority"
            color={C.amber}
            items={result.recommendations.medium}
          />
          <RecommendationBlock
            label="Low priority"
            color={C.muted}
            items={result.recommendations.low}
          />
        </View>

        {/* Trade-offs */}
        <View style={s.section}>
          <Text style={s.h2}>Architecture Trade-offs</Text>
          <View style={s.twoCol}>
            <View style={s.col}>
              <Text style={{ fontFamily: "Helvetica-Bold", color: C.green, marginBottom: 4 }}>
                Pros
              </Text>
              {result.tradeoffs.pros.map((p, i) => (
                <View key={i} style={s.bullet}>
                  <Text style={{ color: C.green }}>+</Text>
                  <Text style={[s.muted, { flex: 1 }]}>{p}</Text>
                </View>
              ))}
            </View>
            <View style={s.col}>
              <Text style={{ fontFamily: "Helvetica-Bold", color: C.red, marginBottom: 4 }}>
                Cons
              </Text>
              {result.tradeoffs.cons.map((c, i) => (
                <View key={i} style={s.bullet}>
                  <Text style={{ color: C.red }}>–</Text>
                  <Text style={[s.muted, { flex: 1 }]}>{c}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Improvements */}
        <View style={s.section}>
          <Text style={s.h2}>Suggested Improvements</Text>
          {result.suggestedImprovements.map((imp, i) => (
            <View key={i} style={s.bullet}>
              <Text style={{ color: C.accent, fontFamily: "Helvetica-Bold" }}>
                {i + 1}.
              </Text>
              <Text style={[s.p, { flex: 1 }]}>{imp}</Text>
            </View>
          ))}
        </View>

        {/* Cloud architecture */}
        <View style={s.section}>
          <Text style={s.h2}>Suggested Cloud Architecture</Text>
          <Text style={s.p}>{result.suggestedCloudArchitecture}</Text>
        </View>

        {/* Diagrams — embedded images when available, source otherwise */}
        <DiagramSection
          heading="Original Architecture"
          png={diagrams?.originalPng}
          source={result.originalMermaid}
        />
        <DiagramSection
          heading="Improved Architecture"
          png={diagrams?.improvedPng}
          source={result.improvedMermaid}
        />

        {/* Footer */}
        <View style={s.footer} fixed>
          <Text>Generated by ArchLens — AI System Design Reviewer</Text>
          <Text
            render={({ pageNumber, totalPages }) =>
              `${pageNumber} / ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
}
