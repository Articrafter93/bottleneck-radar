import {
  LeverageMapSchema,
  applyConfidenceGuard,
  type FormInput,
  type LeverageMap,
} from "./schema";
import { computeRunCost } from "./cost";
import { getSystemPrompt, PROMPT_VERSION } from "./prompt";

// Groq exposes an OpenAI-compatible chat-completions endpoint with strict
// structured outputs (constrained decoding) on the gpt-oss models. Strict mode
// guarantees the JSON *shape*, so the failure surface reduces to string-length
// budgets, which we clamp defensively before the Zod contract validates.
const GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = process.env.GROQ_MODEL?.trim() || "openai/gpt-oss-20b";
// gpt-oss models are reasoning models: they spend completion-token budget on an
// internal reasoning pass before emitting JSON. A ceiling too low truncates the
// document mid-generation and Groq returns 400 `json_validate_failed`. With
// `reasoning_effort: low` the full leverage map lands in ~500-700 completion
// tokens, so 2000 leaves a 3x margin. Going higher is counter-productive: Groq's
// free tier meters tokens-per-minute against `prompt + max_tokens`, so an inflated
// ceiling needlessly burns the TPM budget and triggers 429s on back-to-back runs.
const MAX_COMPLETION_TOKENS = 2000;
const TEMPERATURE = 0.2;
const REASONING_EFFORT = "low";
// Free-tier TPM windows refill every minute; honor Groq's Retry-After on 429 with
// a small bounded number of attempts so a transient rate-limit does not fail a run.
const MAX_RATE_LIMIT_RETRIES = 3;
const DEFAULT_RETRY_DELAY_MS = 2000;

export interface AIResult {
  leverageMap: LeverageMap;
  modelId: string;
  promptVersion: string;
  tokensInput: number;
  tokensOutput: number;
  tokensCacheRead: number;
  costUsd: number;
}

interface GroqChatResponse {
  id?: string;
  model?: string;
  choices?: Array<{
    message?: {
      content?: string | null;
    };
  }>;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
  };
}

export async function generateLeverageMap(input: FormInput): Promise<AIResult> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GROQ_API_KEY is not configured");
  }

  const body = JSON.stringify({
    model: MODEL,
    messages: [
      { role: "system", content: getSystemPrompt() },
      { role: "user", content: buildUserMessage(input) },
    ],
    max_tokens: MAX_COMPLETION_TOKENS,
    temperature: TEMPERATURE,
    reasoning_effort: REASONING_EFFORT,
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "leverage_map",
        strict: true,
        schema: leverageMapJsonSchema,
      },
    },
    stream: false,
  });

  const response = await postWithRateLimitRetry(apiKey, body);

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `Groq request failed: ${response.status}${detail ? ` ${detail}` : ""}`
    );
  }

  const payload = (await response.json()) as GroqChatResponse;
  const content = payload.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("Groq response did not include message content");
  }

  let modelOutput: unknown;
  try {
    modelOutput = JSON.parse(content);
  } catch {
    throw new Error("Groq response was not valid JSON");
  }

  const clamped = clampLeverageMapLengths(modelOutput);
  const parsed = LeverageMapSchema.safeParse(clamped);
  if (!parsed.success) {
    throw new Error(
      `Model output failed schema validation: ${parsed.error.message}`
    );
  }

  const tokensInput = payload.usage?.prompt_tokens ?? 0;
  const tokensOutput = payload.usage?.completion_tokens ?? 0;
  const modelId = payload.model ?? MODEL;
  const costUsd = computeRunCost(tokensInput, tokensOutput, 0, modelId);

  return {
    leverageMap: applyConfidenceGuard(parsed.data),
    modelId,
    promptVersion: PROMPT_VERSION,
    tokensInput,
    tokensOutput,
    tokensCacheRead: 0,
    costUsd,
  };
}

// POST the chat-completion request, retrying only on HTTP 429 (rate limit).
// Groq returns a `retry-after` header (seconds); we honor it, falling back to a
// fixed delay. Any other status passes straight through to the caller.
async function postWithRateLimitRetry(
  apiKey: string,
  body: string
): Promise<Response> {
  let lastResponse: Response | null = null;

  for (let attempt = 0; attempt <= MAX_RATE_LIMIT_RETRIES; attempt++) {
    const response = await fetch(GROQ_CHAT_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body,
    });

    if (response.status !== 429 || attempt === MAX_RATE_LIMIT_RETRIES) {
      return response;
    }

    lastResponse = response;
    const retryAfter = Number(response.headers.get("retry-after"));
    const delayMs = Number.isFinite(retryAfter) && retryAfter > 0
      ? Math.ceil(retryAfter * 1000)
      : DEFAULT_RETRY_DELAY_MS * (attempt + 1);
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }

  // Unreachable in practice (the loop returns on the final attempt), but keeps
  // the type checker satisfied and fails closed if the loop ever exits.
  return lastResponse as Response;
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

// The bundled PDF font (Source Serif 4) has no glyph for U+2011 NON-BREAKING
// HYPHEN, which gpt-oss emits often ("one‑time"). React-PDF silently drops
// characters the font cannot draw, so "PO‑Invoice" rendered as "POInvoice".
// Map them to an equivalent the font does have before anything is stored.
const PDF_SAFE_REPLACEMENTS: ReadonlyArray<[RegExp, string]> = [[/‑/g, "-"]];

export function normalizeForPdf(value: string): string {
  return PDF_SAFE_REPLACEMENTS.reduce(
    (text, [pattern, replacement]) => text.replace(pattern, replacement),
    value
  );
}

// Strict constrained decoding guarantees the object shape but does NOT enforce
// JSON Schema `maxLength`. Trim each known string field to its budget at a word
// boundary so a slightly verbose model never fails the run on length alone.
function clampString(value: unknown, max: number): unknown {
  if (typeof value !== "string") {
    return value;
  }
  const text = normalizeForPdf(value);
  if (text.length <= max) {
    return text;
  }
  const slice = text.slice(0, max);
  const lastSpace = slice.lastIndexOf(" ");
  return lastSpace > max * 0.6 ? slice.slice(0, lastSpace) : slice;
}

function clampLeverageMapLengths(raw: unknown): unknown {
  if (typeof raw !== "object" || raw === null) {
    return raw;
  }
  const map = raw as Record<string, unknown>;

  if (Array.isArray(map.topThree)) {
    map.topThree = map.topThree.map((item) => {
      if (typeof item !== "object" || item === null) {
        return item;
      }
      const it = item as Record<string, unknown>;
      it.title = clampString(it.title, 80);
      it.rationale = clampString(it.rationale, 400);
      it.timeSavedEstimate = clampString(it.timeSavedEstimate, 100);
      it.stickinessRationale = clampString(it.stickinessRationale, 200);
      return it;
    });
  }

  map.lowSignalMessage = clampString(map.lowSignalMessage, 300);

  if (typeof map.doNotAutomateYet === "object" && map.doNotAutomateYet !== null) {
    const d = map.doNotAutomateYet as Record<string, unknown>;
    d.item = clampString(d.item, 200);
    d.reason = clampString(d.reason, 400);
  }

  if (typeof map.fourteenDayPilot === "object" && map.fourteenDayPilot !== null) {
    const p = map.fourteenDayPilot as Record<string, unknown>;
    p.suggestion = clampString(p.suggestion, 300);
    p.howToKnowItWorked = clampString(p.howToKnowItWorked, 200);
    p.reversalPath = clampString(p.reversalPath, 200);
  }

  return map;
}

export const leverageMapJsonSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    lowSignalInput: {
      type: "boolean",
      description:
        "True if the input lacks enough signal to produce three high-confidence leverage points.",
    },
    lowSignalMessage: {
      type: "string",
      maxLength: 300,
      description:
        "If lowSignalInput is true, a single honest sentence explaining what is missing.",
    },
    topThree: {
      type: "array",
      maxItems: 3,
      items: {
        type: "object",
        additionalProperties: false,
        required: [
          "title",
          "rationale",
          "timeSavedEstimate",
          "stickinessRationale",
          "confidence",
        ],
        properties: {
          title: {
            type: "string",
            maxLength: 80,
            description:
              "Short name for one ranked leverage opportunity, grounded in the user's inputs.",
          },
          rationale: {
            type: "string",
            maxLength: 400,
            description:
              "One or two direct sentences explaining why this opportunity fits the user's specific context.",
          },
          timeSavedEstimate: {
            type: "string",
            maxLength: 100,
            description:
              "Concise estimate such as '3-5 hours per week' or 'one reconciliation day per month'.",
          },
          stickinessRationale: {
            type: "string",
            maxLength: 200,
            description:
              "Why this recommendation is likely to stick operationally, including people/process constraints.",
          },
          confidence: {
            type: "string",
            enum: ["high", "medium", "low"],
            description:
              "Confidence based only on the specificity of the user's input.",
          },
        },
      },
    },
    doNotAutomateYet: {
      type: "object",
      additionalProperties: false,
      required: ["item", "reason"],
      properties: {
        item: {
          type: "string",
          maxLength: 200,
          description:
            "The specific process or idea the user should not automate yet.",
        },
        reason: {
          type: "string",
          maxLength: 400,
          description:
            "Clear reason grounded in the user's context, not a generic warning.",
        },
      },
    },
    fourteenDayPilot: {
      type: "object",
      additionalProperties: false,
      required: ["suggestion", "howToKnowItWorked", "reversalPath"],
      properties: {
        suggestion: {
          type: "string",
          maxLength: 300,
          description:
            "A small, observable, reversible 14-day pilot the business can try.",
        },
        howToKnowItWorked: {
          type: "string",
          maxLength: 200,
          description: "A concrete signal that the pilot worked.",
        },
        reversalPath: {
          type: "string",
          maxLength: 200,
          description: "How the user can undo the pilot if it fails.",
        },
      },
    },
  },
  required: [
    "lowSignalInput",
    "lowSignalMessage",
    "topThree",
    "doNotAutomateYet",
    "fourteenDayPilot",
  ],
} as const;
