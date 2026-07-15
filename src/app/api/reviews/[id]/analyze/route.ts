import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import type { Prisma } from "@prisma/client";

import { runAnalysis } from "@/lib/ai/analyze";
import { db } from "@/lib/db";

// Vision analysis can take a while on large diagrams
export const maxDuration = 120;

const STUCK_AFTER_MS = 5 * 60_000;

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const review = await db.review.findFirst({ where: { id, userId } });
  if (!review) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (review.status === "COMPLETED") {
    return NextResponse.json({ status: "COMPLETED" });
  }

  // Atomically claim the job: PENDING/FAILED, or PROCESSING that looks stuck.
  // Prevents double-processing when two tabs hit this endpoint.
  const claimed = await db.review.updateMany({
    where: {
      id,
      userId,
      OR: [
        { status: { in: ["PENDING", "FAILED"] } },
        {
          status: "PROCESSING",
          updatedAt: { lt: new Date(Date.now() - STUCK_AFTER_MS) },
        },
      ],
    },
    data: { status: "PROCESSING", error: null },
  });

  if (claimed.count === 0) {
    // Another request is already working on it — client keeps polling
    return NextResponse.json({ status: "PROCESSING" });
  }

  try {
    const result = await runAnalysis(review);

    await db.review.update({
      where: { id },
      data: {
        status: "COMPLETED",
        result: result as unknown as Prisma.InputJsonValue,
        overallScore: result.overallScore,
        error: null,
      },
    });

    return NextResponse.json({ status: "COMPLETED" });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Analysis failed unexpectedly";
    console.error(`Analysis failed for review ${id}:`, err);

    await db.review.update({
      where: { id },
      data: { status: "FAILED", error: message },
    });

    return NextResponse.json({ status: "FAILED", error: message }, { status: 500 });
  }
}
