import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { z } from "zod";

import { db } from "@/lib/db";
import { ReportPDF } from "@/lib/pdf/report-pdf";
import { reviewResultSchema } from "@/types/review";

export const maxDuration = 60;

// Client-rasterized diagram images, embedded into the PDF
const pngDataUrl = z
  .string()
  .startsWith("data:image/png;base64,")
  .max(8_000_000) // ~6MB of base64
  .nullable()
  .optional();

const exportBodySchema = z.object({
  originalPng: pngDataUrl,
  improvedPng: pngDataUrl,
});

function safeFilename(title: string) {
  return (
    title
      .replace(/[^a-z0-9-_ ]/gi, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 60) || "review"
  );
}

async function generatePdf(
  id: string,
  diagrams: { originalPng?: string | null; improvedPng?: string | null }
) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const review = await db.review.findFirst({ where: { id, userId } });
  if (!review) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (review.status !== "COMPLETED") {
    return NextResponse.json(
      { error: "Review is not completed yet" },
      { status: 409 }
    );
  }

  const parsed = reviewResultSchema.safeParse(review.result);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Stored result is invalid" },
      { status: 500 }
    );
  }

  const buffer = await renderToBuffer(
    ReportPDF({
      title: review.title,
      createdAt: review.createdAt,
      result: parsed.data,
      diagrams,
    })
  );

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="archlens-${safeFilename(review.title)}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}

/** Preferred: client sends rasterized diagrams for embedding. */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = exportBodySchema.safeParse(await req.json().catch(() => ({})));
  const diagrams = body.success ? body.data : {};
  return generatePdf(id, diagrams);
}

/** Fallback: direct link download without embedded diagram images. */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return generatePdf(id, {});
}
