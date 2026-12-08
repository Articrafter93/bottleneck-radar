import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page-shell">
      <header className="intro-band">
        <p className="section-kicker">Bottleneck Radar</p>
        <h1>This page does not exist.</h1>
        <p className="intro-copy">
          The link may be mistyped, or the result you are looking for is no
          longer available. The diagnostic itself is one page away.
        </p>
        <p className="intro-copy">
          <Link href="/" style={{ color: "var(--color-text)", textDecoration: "underline" }}>
            Back to the diagnostic
          </Link>
        </p>
      </header>
    </main>
  );
}
