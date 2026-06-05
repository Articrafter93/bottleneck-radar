// Structured server logger — run ID present on every line
// Redacts known sensitive keys so they never appear in log output

const SENSITIVE_PATTERN =
  /api[_-]?key|secret|password|token|credential|bearer|authorization/i;

function redact(obj: unknown): unknown {
  if (typeof obj !== "object" || obj === null) return obj;
  const result: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    if (SENSITIVE_PATTERN.test(k)) {
      result[k] = "[REDACTED]";
    } else if (typeof v === "object") {
      result[k] = redact(v);
    } else {
      result[k] = v;
    }
  }
  return result;
}

function log(
  level: "info" | "warn" | "error",
  runId: string | null,
  message: string,
  data?: Record<string, unknown>
) {
  const entry: Record<string, unknown> = {
    ts: new Date().toISOString(),
    level,
    service: "bottleneck-radar",
    ...(runId ? { runId } : {}),
    msg: message,
    ...(data ? (redact(data) as Record<string, unknown>) : {}),
  };
  const line = JSON.stringify(entry);
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

export const logger = {
  info: (msg: string, runId?: string | null, data?: Record<string, unknown>) =>
    log("info", runId ?? null, msg, data),
  warn: (msg: string, runId?: string | null, data?: Record<string, unknown>) =>
    log("warn", runId ?? null, msg, data),
  error: (msg: string, runId?: string | null, data?: Record<string, unknown>) =>
    log("error", runId ?? null, msg, data),
};
