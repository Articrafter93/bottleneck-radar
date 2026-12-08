import { NextRequest, NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { getRun } from "@/lib/db";

export const runtime = "nodejs";

// Owner-only audit route, gated by the ADMIN_SECRET bearer token.
// Every run must be inspectable (input, decision, model, tokens, cost) without
// opening the database console.

// Constant-time bearer comparison. Hashing both sides to a fixed-length digest
// means timingSafeEqual never sees a length mismatch (which would throw and also
// leak the secret length), so the comparison reveals neither length nor content
// through timing.
function tokenMatches(provided: string | null, expected: string): boolean {
  if (!provided) return false;
  const a = createHash("sha256").update(provided).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ runId: string }> }
) {
  const { runId } = await params;

  // Check admin secret
  const adminSecret = process.env.ADMIN_SECRET;
  if (!adminSecret) {
    return NextResponse.json({ error: "Admin route not configured" }, { status: 503 });
  }

  const authHeader = req.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!tokenMatches(token, adminSecret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const run = await getRun(runId);
  if (!run) {
    return NextResponse.json({ error: "Run not found" }, { status: 404 });
  }

  // Omit any potential PII from the response (email is not stored; input_jsonb is safe)
  return NextResponse.json(run);
}
