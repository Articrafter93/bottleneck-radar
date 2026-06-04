// Landing + form — B6 implementation placeholder
// Visual direction: contract §2.3 (editorial, near-monochrome, no hero illustration)
export default function Home() {
  return (
    <main
      style={{
        maxWidth: "640px",
        margin: "0 auto",
        padding: "4rem 1.5rem",
      }}
    >
      <h1
        style={{
          fontFamily: "var(--font-serif)",
          fontSize: "1.75rem",
          fontWeight: 400,
          marginBottom: "0.5rem",
        }}
      >
        Bottleneck Radar
      </h1>
      <p style={{ color: "var(--color-muted)", marginBottom: "3rem" }}>
        Where AI would actually move the needle in your business — one honest
        page, in about five minutes.
      </p>
      <p style={{ color: "var(--color-muted)", fontStyle: "italic" }}>
        Form coming in B6.
      </p>
    </main>
  );
}
