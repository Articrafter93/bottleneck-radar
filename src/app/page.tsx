import { isEmailDeliveryEnabled } from "@/lib/email";
import { BottleneckForm } from "./bottleneck-form";

// The page is prerendered, so the email check runs on the server at build time:
// configuring Resend later takes a redeploy to show the email field.
export default function Home() {
  return (
    <main className="page-shell">
      <header className="intro-band">
        <p className="section-kicker">Bottleneck Radar</p>
        <h1>Where AI would actually move the needle.</h1>
        <p className="intro-copy">
          Answer a few operational questions and get a one-page Leverage Map:
          the top three places to use AI, one thing to leave alone, and a
          reversible 14-day pilot.
        </p>
      </header>

      <BottleneckForm emailEnabled={isEmailDeliveryEnabled()} />
    </main>
  );
}
