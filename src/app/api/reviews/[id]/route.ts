import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { UTApi } from "uploadthing/server";

import { db } from "@/lib/db";

/** Lightweight status endpoint — polled by the client during analysis. */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const review = await db.review.findFirst({
    where: { id, userId },
    select: { status: true, error: true, overallScore: true },
  });
  if (!review) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(review);
}

/** Permanently delete a review and its uploaded file. */
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const review = await db.review.findFirst({
    where: { id, userId },
    select: { id: true, fileKey: true },
  });
  if (!review) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Remove the stored file first; a failure here shouldn't block deletion
  if (review.fileKey) {
    try {
      await new UTApi().deleteFiles(review.fileKey);
    } catch (err) {
      console.error(`Failed to delete file for review ${id}:`, err);
    }
  }

  await db.review.delete({ where: { id: review.id } });

  return NextResponse.json({ ok: true });
}
