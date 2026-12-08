"use client";

import Script from "next/script";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: string | HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
        }
      ) => string;
      reset?: (widgetId?: string) => void;
    };
  }
}

const slowTaskLabels = [
  "What recurring work eats the most time each week?",
  "Where does work wait for a person to chase, copy, approve, or reconcile something?",
  "Which process has recently annoyed customers, staff, or leadership?",
];

interface SubmitResponse {
  runId?: string;
  signedUrl?: string;
  error?: string;
  details?: unknown;
}

export function BottleneckForm({ emailEnabled }: { emailEnabled: boolean }) {
  const router = useRouter();
  const [teamSize, setTeamSize] = useState("25");
  const [toolsInUse, setToolsInUse] = useState("");
  const [slowTasks, setSlowTasks] = useState(["", "", ""]);
  const [recentFriction, setRecentFriction] = useState("");
  const [email, setEmail] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [widgetId, setWidgetId] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle");
  const [error, setError] = useState("");

  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const canSubmit = useMemo(
    () =>
      status !== "submitting" &&
      Number(teamSize) > 0 &&
      toolsInUse.trim().length > 0 &&
      slowTasks.some((task) => task.trim().length > 0) &&
      (siteKey ? turnstileToken.length > 0 : true),
    [siteKey, slowTasks, status, teamSize, toolsInUse, turnstileToken]
  );

  function renderTurnstile() {
    if (!siteKey || !window.turnstile || widgetId) return;
    const id = window.turnstile.render("#turnstile-widget", {
      sitekey: siteKey,
      callback: setTurnstileToken,
      "expired-callback": () => setTurnstileToken(""),
      "error-callback": () => setTurnstileToken(""),
    });
    setWidgetId(id);
  }

  async function submit() {
    setStatus("submitting");
    setError("");

    const payload = {
      teamSize: Number(teamSize),
      toolsInUse: toolsInUse.trim(),
      slowTasks: slowTasks.map((task) => task.trim()).filter(Boolean),
      recentFriction: recentFriction.trim() || undefined,
      email: emailEnabled ? email.trim() : "",
      turnstileToken: turnstileToken || "test-local-token",
    };

    try {
      const response = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      // A platform-level failure (timeout, crash) can answer with an empty or
      // non-JSON body; never surface the raw parser error to the visitor.
      const data = (await response.json().catch(() => ({}))) as SubmitResponse;

      if (!response.ok || !data.runId || !data.signedUrl) {
        throw new Error(
          data.error ??
            (response.ok
              ? "The analysis could not be completed."
              : `The server could not finish the analysis (error ${response.status}). Please try again in a minute.`)
        );
      }

      router.push(
        `/result/${encodeURIComponent(data.runId)}?url=${encodeURIComponent(
          data.signedUrl
        )}`
      );
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong.");
      if (widgetId && window.turnstile?.reset) window.turnstile.reset(widgetId);
      setTurnstileToken("");
    }
  }

  return (
    <section className="form-shell" aria-labelledby="form-heading">
      {siteKey && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js"
          async
          defer
          onLoad={renderTurnstile}
        />
      )}

      <div className="section-kicker">Five minute diagnostic</div>
      <h2 id="form-heading">Tell us where the week gets stuck.</h2>

      <div className="field-grid">
        <label className="field-label">
          Team size
          <input
            className="text-input"
            inputMode="numeric"
            min="1"
            type="number"
            value={teamSize}
            onChange={(event) => setTeamSize(event.target.value)}
          />
        </label>

        <label className="field-label">
          Tools in use
          <input
            className="text-input"
            value={toolsInUse}
            onChange={(event) => setToolsInUse(event.target.value)}
            placeholder="QuickBooks, HubSpot, Slack, spreadsheets..."
          />
        </label>

        {slowTaskLabels.map((label, index) => (
          <label className="field-label" key={label}>
            {label}
            <input
              className="text-input"
              value={slowTasks[index]}
              onChange={(event) => {
                const next = [...slowTasks];
                next[index] = event.target.value;
                setSlowTasks(next);
              }}
            />
          </label>
        ))}

        <label className="field-label">
          Recent friction
          <input
            className="text-input"
            value={recentFriction}
            onChange={(event) => setRecentFriction(event.target.value)}
            placeholder="A missed handoff, a reporting fire drill, a customer complaint..."
          />
        </label>

        {emailEnabled && (
          <label className="field-label">
            Email for a copy
            <input
              className="text-input"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="optional"
            />
          </label>
        )}
      </div>

      <p className="privacy-note">
        No account is created. This is a public demo: your answers and the
        generated PDF are kept in a private store so each run can be audited, so
        please do not enter confidential details.
        {emailEnabled && " Email is used only to send the PDF copy."}
      </p>

      {siteKey && <div id="turnstile-widget" className="turnstile-box" />}

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <button
        className="primary-button"
        disabled={!canSubmit}
        type="button"
        onClick={submit}
      >
        {status === "submitting" ? "Building your map..." : "Create leverage map"}
      </button>
    </section>
  );
}
