import { afterEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("next/script", () => ({ default: () => null }));

import { BottleneckForm } from "@/app/bottleneck-form";
import { isEmailDeliveryEnabled } from "@/lib/email";

function renderForm(emailEnabled: boolean) {
  return renderToStaticMarkup(createElement(BottleneckForm, { emailEnabled }));
}

describe("email delivery switch", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("is off when no Resend key is configured", () => {
    vi.stubEnv("RESEND_API_KEY", "");
    expect(isEmailDeliveryEnabled()).toBe(false);
  });

  it("is off when the Resend key is only whitespace", () => {
    vi.stubEnv("RESEND_API_KEY", "   ");
    expect(isEmailDeliveryEnabled()).toBe(false);
  });

  it("is on when a Resend key is configured", () => {
    vi.stubEnv("RESEND_API_KEY", "re_test_value");
    expect(isEmailDeliveryEnabled()).toBe(true);
  });
});

describe("BottleneckForm email field", () => {
  it("does not offer an email copy when delivery is off", () => {
    const html = renderForm(false);
    expect(html).not.toContain("Email for a copy");
    expect(html).not.toContain('type="email"');
    expect(html).not.toContain("Email is used only to send the PDF copy");
    expect(html).toContain("No account is created.");
  });

  it("offers an optional email copy when delivery is on", () => {
    const html = renderForm(true);
    expect(html).toContain("Email for a copy");
    expect(html).toContain('type="email"');
    expect(html).toContain("Email is used only to send the PDF copy");
  });
});
