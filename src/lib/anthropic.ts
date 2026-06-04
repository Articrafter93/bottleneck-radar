import Anthropic from "@anthropic-ai/sdk";
import { LeverageMapSchema, type FormInput, type LeverageMap } from "./schema";
import { computeRunCost } from "./cost";
import { getSystemPrompt, PROMPT_VERSION } from "./prompt";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const MODEL = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-6";
const MAX_TOKENS = 1200; // Hard ceiling per contract §3.4 / cost control

export interface AnthropicResult {
  leverageMap: LeverageMap;
  modelId: string;
  promptVersion: string;
  tokensInput: number;
  tokensOutput: number;
  tokensCacheRead: number;
  costUsd: number;
}

export async function generateLeverageMap(
  input: FormInput
): Promise<AnthropicResult> {
  const systemPrompt = getSystemPrompt();

  const userMessage = buildUserMessage(input);

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    system: [
      {
        type: "text",
        text: systemPrompt,
        // Prompt caching on the stable system prompt + rubric prefix
        cache_control: { type: "ephemeral" },
      },
    ],
    tools: [
      {
        name: "submit_leverage_map",
        description:
          "Submit the structured leverage map result. Always call this tool — never respond with plain text.",
        input_schema: {
          type: "object" as const,
          properties: {
            lowSignalInput: {
              type: "boolean",
              description:
                "True if the input lacks enough signal to produce three high-confidence leverage points.",
            },
            lowSignalMessage: {
              type: "string",
              description:
                "If lowSignalInput is true, a single honest sentence explaining what is missing.",
            },
            topThree: {
              type: "array",
              maxItems: 3,
              items: {
                type: "object",
                required: [
                  "title",
                  "rationale",
                  "timeSavedEstimate",
                  "stickinessRationale",
                  "confidence",
                ],
                properties: {
                  title: { type: "string" },
                  rationale: { type: "string" },
                  timeSavedEstimate: { type: "string" },
                  stickinessRationale: { type: "string" },
                  confidence: { type: "string", enum: ["high", "medium", "low"] },
                },
              },
            },
            doNotAutomateYet: {
              type: "object",
              required: ["item", "reason"],
              properties: {
                item: { type: "string" },
                reason: { type: "string" },
              },
            },
            fourteenDayPilot: {
              type: "object",
              required: ["suggestion", "howToKnowItWorked", "reversalPath"],
              properties: {
                suggestion: { type: "string" },
                howToKnowItWorked: { type: "string" },
                reversalPath: { type: "string" },
              },
            },
          },
          required: [
            "lowSignalInput",
            "topThree",
            "doNotAutomateYet",
            "fourteenDayPilot",
          ],
        },
      },
    ],
    tool_choice: { type: "tool", name: "submit_leverage_map" },
    messages: [{ role: "user", content: userMessage }],
  });

  // Extract tool use result
  const toolUse = response.content.find((b) => b.type === "tool_use");
  if (!toolUse || toolUse.type !== "tool_use") {
    throw new Error("Model did not return a tool_use block");
  }

  // Validate output against schema
  const parsed = LeverageMapSchema.safeParse(toolUse.input);
  if (!parsed.success) {
    throw new Error(
      `Model output failed schema validation: ${parsed.error.message}`
    );
  }

  const tokensInput = response.usage.input_tokens;
  const tokensOutput = response.usage.output_tokens;
  const tokensCacheRead = response.usage.cache_read_input_tokens ?? 0;
  const costUsd = computeRunCost(tokensInput, tokensOutput, tokensCacheRead, MODEL);

  return {
    leverageMap: parsed.data,
    modelId: MODEL,
    promptVersion: PROMPT_VERSION,
    tokensInput,
    tokensOutput,
    tokensCacheRead,
    costUsd,
  };
}

function buildUserMessage(input: FormInput): string {
  const tasks = input.slowTasks.map((t, i) => `${i + 1}. ${t}`).join("\n");
  const friction = input.recentFriction
    ? `\nRecent friction: ${input.recentFriction}`
    : "";

  return `Team size: ${input.teamSize}
Tools in use: ${input.toolsInUse}
Weekly slow tasks:
${tasks}${friction}`;
}
