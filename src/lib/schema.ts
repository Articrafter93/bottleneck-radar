import { z } from "zod";

// ---------------------------------------------------------------------------
// Form input — validated at the API boundary before anything reaches the model
// ---------------------------------------------------------------------------
export const FormInputSchema = z.object({
  teamSize: z
    .number()
    .int()
    .min(1, "Team size must be at least 1")
    .max(10000, "Team size seems too large"),
  toolsInUse: z
    .string()
    .min(1, "Please list at least one tool")
    .max(500, "Keep the tools list under 500 characters"),
  slowTasks: z
    .array(z.string().min(1).max(300))
    .min(1, "Please describe at least one slow task")
    .max(3, "Up to three slow tasks"),
  recentFriction: z.string().max(500).optional(),
  email: z.string().email().optional().or(z.literal("")),
  turnstileToken: z.string().min(1, "CAPTCHA token required"),
});

export type FormInput = z.infer<typeof FormInputSchema>;

// ---------------------------------------------------------------------------
// Model output — strict schema so the PDF renderer never parses free text
// ---------------------------------------------------------------------------
export const LeverageItemSchema = z.object({
  title: z.string().max(80),
  rationale: z.string().max(400),
  timeSavedEstimate: z.string().max(100),
  stickinessRationale: z.string().max(200),
  confidence: z.enum(["high", "medium", "low"]),
});

export const LeverageMapSchema = z.object({
  lowSignalInput: z.boolean(),
  lowSignalMessage: z.string().max(300).optional(),
  topThree: z
    .array(LeverageItemSchema)
    .min(0)
    .max(3),
  doNotAutomateYet: z.object({
    item: z.string().max(200),
    reason: z.string().max(400),
  }),
  fourteenDayPilot: z.object({
    suggestion: z.string().max(300),
    howToKnowItWorked: z.string().max(200),
    reversalPath: z.string().max(200),
  }),
});

export type LeverageMap = z.infer<typeof LeverageMapSchema>;

export function applyConfidenceGuard(map: LeverageMap): LeverageMap {
  const confidentItems = map.topThree.filter(
    (item) => item.confidence !== "low"
  );

  if (!map.lowSignalInput && confidentItems.length === map.topThree.length) {
    return map;
  }

  const guardedItems = map.lowSignalInput
    ? confidentItems.slice(0, 1)
    : confidentItems;

  return {
    ...map,
    lowSignalInput: true,
    lowSignalMessage:
      map.lowSignalMessage ??
      "The input did not contain enough signal to recommend three high-confidence leverage points.",
    topThree: guardedItems,
  };
}
