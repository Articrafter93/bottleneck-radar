import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/lib/turnstile", () => ({ verifyTurnstile: vi.fn() }));
vi.mock("@/lib/ratelimit", () => ({ checkRateLimit: vi.fn() }));
vi.mock("@/lib/ai", () => ({ generateLeverageMap: vi.fn() }));
vi.mock("@/lib/db", () => ({
  insertRun: vi.fn(),
  updateRun: vi.fn(),
  uploadPdf: vi.fn(),
  getSignedPdfUrl: vi.fn(),
}));
vi.mock("@/lib/email", () => ({ sendLeverageMapEmail: vi.fn() }));
vi.mock("@/lib/cost", () => ({ exceedsPerRunCeiling: vi.fn() }));
vi.mock("@/lib/pdf/LeverageMap", () => ({ LeverageMapDocument: () => null }));
vi.mock("@react-pdf/renderer", () => ({ renderToBuffer: vi.fn() }));

import { POST } from "@/app/api/submit/route";
import { verifyTurnstile } from "@/lib/turnstile";
import { checkRateLimit } from "@/lib/ratelimit";
import { generateLeverageMap } from "@/lib/ai";
import { insertRun, updateRun, uploadPdf, getSignedPdfUrl } from "@/lib/db";
import { exceedsPerRunCeiling } from "@/lib/cost";
import { renderToBuffer } from "@react-pdf/renderer";

const payload = {
  teamSize: 25,
  toolsInUse: "QuickBooks, HubSpot, Slack",
  slowTasks: ["monthly invoice reconciliation"],
  email: "",
  turnstileToken: "token",
};

function request(): NextRequest {
  return new NextRequest("http://localhost/api/submit", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": "203.0.113.7" },
    body: JSON.stringify(payload),
  });
}

const wrongPass = new Error(
  'UpstashError: WRONGPASS invalid username-password pair or user is disabled, command was: [["evalsha","br:window:203.0.113.7"]]'
);

describe("POST /api/submit resilience", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "log").mockImplementation(() => {});

    vi.mocked(verifyTurnstile).mockResolvedValue(true);
    vi.mocked(checkRateLimit).mockResolvedValue({ allowed: true });
    vi.mocked(insertRun).mockResolvedValue("run-1");
    vi.mocked(updateRun).mockResolvedValue(undefined);
    vi.mocked(generateLeverageMap).mockResolvedValue({
      leverageMap: {
        lowSignalInput: false,
        lowSignalMessage: "",
        topThree: [
          {
            title: "Invoice reconciliation",
            rationale: "Recurring work.",
            timeSavedEstimate: "4 hours per month",
            stickinessRationale: "Source system in place.",
            confidence: "high",
          },
        ],
        doNotAutomateYet: { item: "Handoff", reason: "Informal ownership." },
        fourteenDayPilot: {
          suggestion: "Track exceptions.",
          howToKnowItWorked: "Fewer rechecks.",
          reversalPath: "Return to manual review.",
        },
      },
      modelId: "openai/gpt-oss-20b",
      promptVersion: "v1",
      tokensInput: 100,
      tokensOutput: 200,
      tokensCacheRead: 0,
      costUsd: 0,
    });
    vi.mocked(exceedsPerRunCeiling).mockReturnValue(false);
    vi.mocked(renderToBuffer).mockResolvedValue(Buffer.from("%PDF-1.4"));
    vi.mocked(uploadPdf).mockResolvedValue("run-1.pdf");
    vi.mocked(getSignedPdfUrl).mockResolvedValue("https://example.test/run-1.pdf");
  });

  it("fails open when the rate limiter is down and still delivers the PDF", async () => {
    vi.mocked(checkRateLimit).mockRejectedValue(wrongPass);

    const res = await POST(request());

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      runId: "run-1",
      signedUrl: "https://example.test/run-1.pdf",
    });
  });

  it("never logs the client IP carried in the Upstash error", async () => {
    vi.mocked(checkRateLimit).mockRejectedValue(wrongPass);

    await POST(request());

    const logged = vi.mocked(console.error).mock.calls.flat().join("\n");
    expect(logged).toContain("WRONGPASS");
    expect(logged).not.toContain("203.0.113.7");
  });

  it("still returns the PDF when audit-row updates fail", async () => {
    vi.mocked(updateRun).mockRejectedValue(new Error("Failed to update run"));

    const res = await POST(request());

    expect(res.status).toBe(200);
    expect((await res.json()).runId).toBe("run-1");
  });

  it("answers JSON 503 when storage is unreachable", async () => {
    vi.mocked(insertRun).mockRejectedValue(new Error("fetch failed"));

    const res = await POST(request());

    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: "Storage unavailable" });
  });

  it("answers JSON 500 instead of an empty body on an unexpected throw", async () => {
    vi.mocked(exceedsPerRunCeiling).mockImplementation(() => {
      throw new Error("boom");
    });

    const res = await POST(request());

    expect(res.status).toBe(500);
    expect((await res.json()).error).toMatch(/try again/i);
  });
});
