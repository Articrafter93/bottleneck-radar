import { describe, it, expect } from "vitest";
import {
  FormInputSchema,
  LeverageMapSchema,
  applyConfidenceGuard,
} from "@/lib/schema";

describe("FormInputSchema", () => {
  it("accepts valid input", () => {
    const result = FormInputSchema.safeParse({
      teamSize: 25,
      toolsInUse: "QuickBooks, HubSpot, Slack",
      slowTasks: ["monthly invoice reconciliation", "lead routing into HubSpot"],
      recentFriction: "sales-ops handoff is informal",
      email: "",
      turnstileToken: "test-token",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty toolsInUse", () => {
    const result = FormInputSchema.safeParse({
      teamSize: 10,
      toolsInUse: "",
      slowTasks: ["something slow"],
      turnstileToken: "test-token",
    });
    expect(result.success).toBe(false);
  });

  it("rejects more than 3 slow tasks", () => {
    const result = FormInputSchema.safeParse({
      teamSize: 10,
      toolsInUse: "Slack",
      slowTasks: ["a", "b", "c", "d"],
      turnstileToken: "test-token",
    });
    expect(result.success).toBe(false);
  });
});

describe("LeverageMapSchema", () => {
  it("accepts a valid low-signal map", () => {
    const result = LeverageMapSchema.safeParse({
      lowSignalInput: true,
      lowSignalMessage: "Input lacks enough signal.",
      topThree: [],
      doNotAutomateYet: {
        item: "Customer support",
        reason: "Too early to automate without a knowledge base.",
      },
      fourteenDayPilot: {
        suggestion: "Log every repeating task this week.",
        howToKnowItWorked: "You have a list of 5+ candidates.",
        reversalPath: "Just stop logging.",
      },
    });
    expect(result.success).toBe(true);
  });
});

describe("applyConfidenceGuard", () => {
  it("marks mixed low-confidence output as low signal", () => {
    const guarded = applyConfidenceGuard({
      lowSignalInput: false,
      topThree: [
        {
          title: "Invoice reconciliation",
          rationale: "Manual checks are taking too long.",
          timeSavedEstimate: "4 hours per week",
          stickinessRationale: "Clear owner and source system.",
          confidence: "high",
        },
        {
          title: "Sales handoff",
          rationale: "Routing is informal.",
          timeSavedEstimate: "2 hours per week",
          stickinessRationale: "HubSpot already exists.",
          confidence: "medium",
        },
        {
          title: "Customer support automation",
          rationale: "There is not enough support context.",
          timeSavedEstimate: "Unknown",
          stickinessRationale: "No knowledge base mentioned.",
          confidence: "low",
        },
      ],
      doNotAutomateYet: {
        item: "Customer support",
        reason: "There is not enough evidence of repeatable support patterns.",
      },
      fourteenDayPilot: {
        suggestion: "Track the invoice reconciliation path for two cycles.",
        howToKnowItWorked: "One owner can explain every exception.",
        reversalPath: "Return to the old checklist.",
      },
    });

    expect(guarded.lowSignalInput).toBe(true);
    expect(guarded.topThree).toHaveLength(2);
    expect(guarded.lowSignalMessage).toMatch(/enough signal/i);
  });

  it("keeps all confident output unchanged", () => {
    const map = {
      lowSignalInput: false,
      topThree: [
        {
          title: "Invoice reconciliation",
          rationale: "Manual checks are taking too long.",
          timeSavedEstimate: "4 hours per week",
          stickinessRationale: "Clear owner and source system.",
          confidence: "high" as const,
        },
      ],
      doNotAutomateYet: {
        item: "Hiring decisions",
        reason: "The input did not mention a repeatable hiring workflow.",
      },
      fourteenDayPilot: {
        suggestion: "Test a small reconciliation checklist.",
        howToKnowItWorked: "Month-end closes one day sooner.",
        reversalPath: "Keep the existing manual review.",
      },
    };

    expect(applyConfidenceGuard(map)).toBe(map);
  });
});
