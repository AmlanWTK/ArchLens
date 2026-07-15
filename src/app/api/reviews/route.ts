import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";

import { db } from "@/lib/db";

const createReviewSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("file"),
    title: z.string().trim().min(1).max(120),
    sourceType: z.enum(["PNG", "JPG", "PDF"]),
    fileUrl: z.string().url(),
    fileKey: z.string().min(1),
    fileName: z.string().min(1).max(255),
  }),
  z.object({
    kind: z.literal("mermaid"),
    title: z.string().trim().min(1).max(120),
    source: z.string().trim().min(10).max(50_000),
  }),
]);

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = createReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const input = parsed.data;

  try {
    const review = await db.review.create({
      data:
        input.kind === "file"
          ? {
              userId,
              title: input.title,
              sourceType: input.sourceType,
              fileUrl: input.fileUrl,
              fileKey: input.fileKey,
              fileName: input.fileName,
              status: "PENDING",
            }
          : {
              userId,
              title: input.title,
              sourceType: "MERMAID",
              mermaidSource: input.source,
              status: "PENDING",
            },
      select: { id: true },
    });

    return NextResponse.json({ id: review.id }, { status: 201 });
  } catch (err) {
    console.error("Failed to create review:", err);
    return NextResponse.json(
      { error: "Failed to create review" },
      { status: 500 }
    );
  }
}
