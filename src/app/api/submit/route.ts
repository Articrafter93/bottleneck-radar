import { NextRequest, NextResponse } from "next/server";
import { renderToBuffer, type DocumentProps } from "@react-pdf/renderer";
import { createElement } from "react";
import type { ReactElement } from "react";
import { FormInputSchema } from "@/lib/schema";
import { verifyTurnstile } from "@/lib/turnstile";
import { checkRateLimit } from "@/lib/ratelimit";
import { generateLeverageMap } from "@/lib/ai";
import { insertRun, updateRun, uploadPdf, getSignedPdfUrl } from "@/lib/db";
import { sendLeverageMapEmail } from "@/lib/email";
import { exceedsPerRunCeiling } from "@/lib/cost";
import { logger } from "@/lib/logger";
import { LeverageMapDocument } from "@/lib/pdf/LeverageMap";

// Node runtime required — React-PDF needs canvas/fontkit
export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  // --- 1. Parse body ---
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // --- 2. Validate Turnstile CAPTCHA ---
  const body = rawBody as Record<string, unknown>;
  const turnstileToken = typeof body.turnstileToken === "string" ? body.turnstileToken : "";
  if (!turnstileToken) {
    return NextResponse.json({ error: "CAPTCHA token missing" }, { status: 400 });
  }
  try {
    const ok = await verifyTurnstile(turnstileToken);
    if (!ok) {
      return NextResponse.json({ error: "CAPTCHA verification failed" }, { status: 400 });
    }
  } catch (err) {
    logger.error("Turnstile verification error", null, { err: String(err) });
    return NextResponse.json({ error: "CAPTCHA service unavailable" }, { status: 503 });
  }

  // --- 3. Rate limit check ---
  const rateResult = await checkRateLimit(ip);
  if (!rateResult.allowed) {
    const retryAfter = rateResult.retryAfterSeconds;
    return NextResponse.json(
      {
        error:
          rateResult.reason === "daily"
            ? "Daily limit reached. Please try again tomorrow."
            : "Too many requests. Please wait a few minutes before trying again.",
      },
      {
        status: 429,
        headers: retryAfter ? { "Retry-After": String(retryAfter) } : {},
      }
    );
  }

  // --- 4. Validate input schema ---
  const parsed = FormInputSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid form data", details: parsed.error.flatten() },
      { status: 422 }
    );
  }
  const input = parsed.data;

  // --- 5. Create pending run row ---
  let runId: string;
  try {
    runId = await insertRun({
      teamSize: input.teamSize,
      toolsInUse: input.toolsInUse,
      slowTasks: input.slowTasks,
      recentFriction: input.recentFriction ?? null,
      // Note: email is NOT stored in the audit log (privacy policy)
    });
  } catch (err) {
    logger.error("Failed to insert run row", null, { err: String(err) });
    return NextResponse.json({ error: "Storage unavailable" }, { status: 503 });
  }

  logger.info("Run started", runId, { ip: ip.substring(0, 8) + "..." });
  await updateRun(runId, { status: "processing" });

  // --- 6. Generate leverage map via OpenRouter ---
  let aiResult;
  try {
    aiResult = await generateLeverageMap(input);
  } catch (err) {
    const msg = String(err);
    logger.error("AI generation failed", runId, { err: msg });
    await updateRun(runId, { status: "failed", error_message: msg });
    return NextResponse.json(
      { error: "Analysis failed. Please try again." },
      { status: 502 }
    );
  }

  // Check per-run cost ceiling
  if (exceedsPerRunCeiling(aiResult.costUsd)) {
    logger.warn("Run cost exceeds ceiling", runId, { cost: aiResult.costUsd });
    await updateRun(runId, {
      status: "failed",
      error_message: `Cost ceiling exceeded: $${aiResult.costUsd}`,
    });
    return NextResponse.json(
      { error: "This request exceeded our per-run cost limit. Please try a more concise input." },
      { status: 402 }
    );
  }

  // --- 7. Render PDF ---
  let pdfBuffer: Buffer;
  try {
    const date = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    const element = createElement(LeverageMapDocument, {
      map: aiResult.leverageMap,
      runId,
      modelId: aiResult.modelId,
      date,
    }) as ReactElement<DocumentProps>;
    const uint8 = await renderToBuffer(element);
    pdfBuffer = Buffer.from(uint8);
  } catch (err) {
    const msg = String(err);
    logger.error("PDF render failed", runId, { err: msg });
    await updateRun(runId, { status: "failed", error_message: msg });
    return NextResponse.json(
      { error: "PDF generation failed. Please try again." },
      { status: 502 }
    );
  }

  // --- 8. Upload PDF to Supabase Storage ---
  let pdfStorageKey: string;
  try {
    pdfStorageKey = await uploadPdf(runId, pdfBuffer);
  } catch (err) {
    const msg = String(err);
    logger.error("PDF upload failed", runId, { err: msg });
    await updateRun(runId, { status: "failed", error_message: msg });
    return NextResponse.json(
      { error: "Storage upload failed. Please try again." },
      { status: 502 }
    );
  }

  // --- 9. Write completed audit row ---
  await updateRun(runId, {
    decision_jsonb: aiResult.leverageMap,
    pdf_storage_key: pdfStorageKey,
    model_id: aiResult.modelId,
    prompt_version: aiResult.promptVersion,
    tokens_input: aiResult.tokensInput,
    tokens_output: aiResult.tokensOutput,
    tokens_cache_read: aiResult.tokensCacheRead,
    cost_usd: aiResult.costUsd,
    confidence: aiResult.leverageMap.topThree[0]?.confidence ?? "low",
    status: "completed",
  });

  // --- 10. Get signed URL for immediate display ---
  let signedUrl: string;
  try {
    signedUrl = await getSignedPdfUrl(pdfStorageKey, 3600);
  } catch (err) {
    logger.error("Signed URL generation failed", runId, { err: String(err) });
    return NextResponse.json({ error: "Could not generate download link." }, { status: 502 });
  }

  logger.info("Run completed", runId, {
    tokens: aiResult.tokensInput + aiResult.tokensOutput,
    cost: aiResult.costUsd,
    lowSignal: aiResult.leverageMap.lowSignalInput,
  });

  // --- 11. Optional email delivery ---
  if (input.email) {
    sendLeverageMapEmail(input.email, signedUrl, runId).catch((err) => {
      logger.warn("Email delivery failed", runId, { err: String(err) });
    });
  }

  return NextResponse.json({ runId, signedUrl });
}
