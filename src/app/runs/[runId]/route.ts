import { NextRequest, NextResponse } from "next/server";
import { getRun } from "@/lib/db";

// Admin audit route — gated by ADMIN_SECRET env var
// Contract §1.2.5: every run must be inspectable without digging in code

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
  if (token !== adminSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const run = await getRun(runId);
  if (!run) {
    return NextResponse.json({ error: "Run not found" }, { status: 404 });
  }

  // Omit any potential PII from the response (email is not stored; input_jsonb is safe)
  return NextResponse.json(run);
}
