import { GoogleGenAI } from "@google/genai";
import type { Review } from "@prisma/client";

import { env } from "@/lib/env";
import { reviewResultSchema, type ReviewResult } from "@/types/review";
import {
  SYSTEM_PROMPT,
  IMAGE_USER_TEXT,
  buildMermaidUserText,
  buildRetryText,
} from "./prompts";

type Part =
  | { text: string }
  | { inlineData: { mimeType: string; data: string } };

const MIME_BY_SOURCE = {
  PNG: "image/png",
  JPG: "image/jpeg",
  PDF: "application/pdf",
} as const;

/** Download the uploaded file and convert it to an inline Gemini part. */
async function fileToPart(review: Review): Promise<Part> {
  if (!review.fileUrl) throw new Error("Review has no uploaded file");
  const res = await fetch(review.fileUrl);
  if (!res.ok) {
    throw new Error(`Could not fetch the uploaded file (${res.status})`);
  }
  const buffer = Buffer.from(await res.arrayBuffer());
  const mimeType =
    MIME_BY_SOURCE[review.sourceType as keyof typeof MIME_BY_SOURCE];
  if (!mimeType) throw new Error(`Unsupported source type ${review.sourceType}`);
  return { inlineData: { mimeType, data: buffer.toString("base64") } };
}

/** Models sometimes wrap JSON in fences despite instructions — strip them. */
function extractJson(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  return (fenced?.[1] ?? text).trim();
}

/**
 * Run the full AI analysis for a review.
 * Validates against reviewResultSchema; on validation failure, retries once
 * feeding the validation errors back to the model.
 */
export async function runAnalysis(review: Review): Promise<ReviewResult> {
  const ai = new GoogleGenAI({ apiKey: env().GEMINI_API_KEY });

  const baseParts: Part[] = [];
  if (review.sourceType === "MERMAID") {
    if (!review.mermaidSource) throw new Error("Review has no Mermaid source");
    baseParts.push({ text: buildMermaidUserText(review.mermaidSource) });
  } else {
    baseParts.push(await fileToPart(review));
    baseParts.push({ text: IMAGE_USER_TEXT });
  }

  let lastError = "empty response";

  for (let attempt = 0; attempt < 2; attempt++) {
    const parts =
      attempt === 0
        ? baseParts
        : [...baseParts, { text: buildRetryText(lastError) }];

    const response = await ai.models.generateContent({
      model: env().GEMINI_MODEL,
      contents: [{ role: "user", parts }],
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        temperature: 0.35,
        maxOutputTokens: 16384,
      },
    });

    const raw = response.text;
    if (!raw) {
      lastError = "the model returned an empty response";
      continue;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(extractJson(raw));
    } catch {
      lastError = "the response was not valid JSON";
      continue;
    }

    const valid = reviewResultSchema.safeParse(parsed);
    if (valid.success) return valid.data;

    lastError = valid.error.issues
      .slice(0, 5)
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ");
  }

  throw new Error(`The AI returned an invalid analysis (${lastError})`);
}
