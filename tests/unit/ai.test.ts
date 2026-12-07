import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { generateLeverageMap } from "@/lib/ai";
import type { FormInput } from "@/lib/schema";

const validInput: FormInput = {
  teamSize: 25,
  toolsInUse: "QuickBooks, HubSpot, Slack",
  slowTasks: ["monthly invoice reconciliation", "lead routing into HubSpot"],
  recentFriction: "sales-ops handoff is informal",
  email: "",
  turnstileToken: "test-token",
};

const validMap = {
  lowSignalInput: false,
  lowSignalMessage: "",
  topThree: [
    {
      title: "Invoice reconciliation",
      rationale: "Month-end reconciliation is recurring and already tied to QuickBooks.",
      timeSavedEstimate: "4 hours per month",
      stickinessRationale: "The source system is already in place.",
      confidence: "high",
    },
  ],
  doNotAutomateYet: {
    item: "Sales-ops handoff ownership",
    reason: "The handoff is informal, so automate the routing only after ownership is explicit.",
  },
  fourteenDayPilot: {
    suggestion: "Track invoice exceptions and route them through one checklist.",
    howToKnowItWorked: "Close takes less time with fewer rechecks.",
    reversalPath: "Return to the current manual review.",
  },
};

describe("generateLeverageMap", () => {
  beforeEach(() => {
    process.env.GROQ_API_KEY = "test-key";
    vi.restoreAllMocks();
  });

  afterEach(() => {
    delete process.env.GROQ_API_KEY;
    vi.restoreAllMocks();
  });

  it("requests strict JSON schema structured output from Groq", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      jsonResponse({
        id: "gen-1",
        model: "openai/gpt-oss-20b",
        choices: [{ message: { content: JSON.stringify(validMap) } }],
        usage: { prompt_tokens: 1000, completion_tokens: 200 },
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    const result = await generateLeverageMap(validInput);
    const [url, init] = fetchMock.mock.calls[0];
    const requestBody = JSON.parse(init.body as string);

    expect(url).toBe("https://api.groq.com/openai/v1/chat/completions");
    expect(requestBody.response_format.type).toBe("json_schema");
    expect(requestBody.response_format.json_schema.strict).toBe(true);
    expect(result.modelId).toBe("openai/gpt-oss-20b");
    expect(result.tokensInput).toBe(1000);
    expect(result.tokensOutput).toBe(200);
    expect(result.tokensCacheRead).toBe(0);
    expect(result.costUsd).toBe(0); // free-tier route
    expect(result.leverageMap.topThree[0]?.confidence).toBe("high");
  });

  it("clamps an over-long rationale instead of failing the run", async () => {
    const longMap = {
      ...validMap,
      topThree: [
        {
          ...validMap.topThree[0],
          rationale: "word ".repeat(120).trim(), // ~600 chars, over the 400 budget
        },
      ],
    };
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValueOnce(
        jsonResponse({
          model: "openai/gpt-oss-20b",
          choices: [{ message: { content: JSON.stringify(longMap) } }],
          usage: { prompt_tokens: 10, completion_tokens: 10 },
        })
      )
    );

    const result = await generateLeverageMap(validInput);
    expect(result.leverageMap.topThree[0]!.rationale.length).toBeLessThanOrEqual(400);
  });

  it("replaces non-breaking hyphens the PDF font cannot draw", async () => {
    const nbHyphenMap = {
      ...validMap,
      topThree: [{ ...validMap.topThree[0], title: "Automate PO‑Invoice Reconciliation" }],
      fourteenDayPilot: {
        ...validMap.fourteenDayPilot,
        suggestion: "Create a one‑time script that flags mismatches.",
      },
    };
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValueOnce(
        jsonResponse({
          model: "openai/gpt-oss-20b",
          choices: [{ message: { content: JSON.stringify(nbHyphenMap) } }],
          usage: { prompt_tokens: 10, completion_tokens: 10 },
        })
      )
    );

    const result = await generateLeverageMap(validInput);
    expect(result.leverageMap.topThree[0]!.title).toBe("Automate PO-Invoice Reconciliation");
    expect(result.leverageMap.fourteenDayPilot.suggestion).toBe(
      "Create a one-time script that flags mismatches."
    );
    expect(JSON.stringify(result.leverageMap)).not.toContain("‑");
  });

  it("throws when Groq returns invalid JSON", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValueOnce(
        jsonResponse({
          choices: [{ message: { content: "not-json" } }],
          usage: { prompt_tokens: 10, completion_tokens: 10 },
        })
      )
    );

    await expect(generateLeverageMap(validInput)).rejects.toThrow(/valid JSON/);
  });

  it("throws when Groq rejects the request", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValueOnce(jsonResponse({ error: "bad request" }, false, 400))
    );

    await expect(generateLeverageMap(validInput)).rejects.toThrow(/failed: 400/);
  });

  it("trims whitespace from the Groq API key before sending the authorization header", async () => {
    process.env.GROQ_API_KEY = " test-key \n";
    const fetchMock = vi.fn().mockResolvedValueOnce(
      jsonResponse({
        model: "openai/gpt-oss-20b",
        choices: [{ message: { content: JSON.stringify(validMap) } }],
        usage: { prompt_tokens: 10, completion_tokens: 10 },
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    await generateLeverageMap(validInput);

    const [, init] = fetchMock.mock.calls[0];
    expect(init.headers.Authorization).toBe("Bearer test-key");
  });

  it("throws when the API key is missing", async () => {
    delete process.env.GROQ_API_KEY;
    await expect(generateLeverageMap(validInput)).rejects.toThrow(/GROQ_API_KEY/);
  });
});

function jsonResponse(body: unknown, ok = true, status = 200) {
  return {
    ok,
    status,
    json: async () => body,
    text: async () => JSON.stringify(body),
  };
}
