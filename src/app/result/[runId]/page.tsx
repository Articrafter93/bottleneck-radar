import Link from "next/link";
import { notFound } from "next/navigation";
import { getRun, getSignedPdfUrl } from "@/lib/db";

interface Props {
  params: Promise<{ runId: string }>;
  searchParams: Promise<{ url?: string }>;
}

export default async function ResultPage({ params, searchParams }: Props) {
  const { runId } = await params;
  const { url: urlFromQuery } = await searchParams;

  // Use the signed URL from the query (fresh, passed at redirect time)
  // or fetch a new one from the run record
  let signedUrl = urlFromQuery ?? null;

  if (!signedUrl) {
    const run = await getRun(runId);
    if (!run || run.status !== "completed" || !run.pdf_storage_key) {
      notFound();
    }
    try {
      signedUrl = await getSignedPdfUrl(run.pdf_storage_key, 3600);
    } catch {
      notFound();
    }
  }

  const run = await getRun(runId);

  return (
    <main
      style={{
        maxWidth: "680px",
        margin: "0 auto",
        padding: "3rem 1.5rem 4rem",
      }}
    >
      {/* Header */}
      <div style={{ marginBottom: "2rem" }}>
        <h1
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: "1.5rem",
            fontWeight: 400,
            marginBottom: "0.375rem",
          }}
        >
          Your Leverage Map
        </h1>
        <p
          style={{
            color: "var(--color-muted)",
            fontSize: "0.9375rem",
            margin: 0,
          }}
        >
          One honest page on where your week gets stuck and what to fix first.
        </p>
      </div>

      {/* Horizontal rule */}
      <hr
        style={{
          border: "none",
          borderTop: "1px solid var(--color-rule)",
          marginBottom: "1.75rem",
        }}
      />

      {/* PDF preview */}
      <div
        style={{
          border: "1px solid var(--color-rule)",
          borderRadius: "3px",
          overflow: "hidden",
          marginBottom: "1.5rem",
          backgroundColor: "#fff",
        }}
      >
        <iframe
          src={signedUrl}
          title="Your Leverage Map PDF"
          style={{
            width: "100%",
            height: "600px",
            display: "block",
            border: "none",
          }}
          aria-label="PDF preview of your Leverage Map"
        />
      </div>

      {/* Download + email row */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "1.25rem",
        }}
      >
        <a
          href={signedUrl}
          download="leverage-map.pdf"
          style={{
            display: "inline-block",
            backgroundColor: "var(--color-text)",
            color: "var(--color-bg)",
            padding: "0.6875rem 1.5rem",
            borderRadius: "3px",
            fontFamily: "var(--font-sans)",
            fontSize: "0.9375rem",
            textDecoration: "none",
            textAlign: "center",
            maxWidth: "220px",
          }}
        >
          Download PDF
        </a>
      </div>

      {/* Run metadata */}
      <div
        style={{
          marginTop: "2.5rem",
          paddingTop: "1.25rem",
          borderTop: "1px solid var(--color-rule)",
          fontSize: "0.8125rem",
          color: "var(--color-muted)",
          display: "flex",
          gap: "1.5rem",
          flexWrap: "wrap",
        }}
      >
        <span>Run ID: {runId}</span>
        {run?.model_id && <span>Model: {run.model_id}</span>}
        {/* `cost_usd && …` printed a bare "0" on free-tier runs (cost 0). */}
        {run?.cost_usd != null && (
          <span>Cost: ${Number(run.cost_usd).toFixed(4)}</span>
        )}
        {/* Plain navigation back to the form, kept as quiet as the run line:
            the result screen carries no call to action. */}
        <Link
          href="/"
          style={{ color: "var(--color-muted)", textDecoration: "underline", marginLeft: "auto" }}
        >
          Start a new map
        </Link>
      </div>
    </main>
  );
}
