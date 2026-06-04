import { describe, it, expect } from "vitest";
import { FormInputSchema, LeverageMapSchema } from "@/lib/schema";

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
