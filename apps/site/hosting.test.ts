import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "bun:test";

import { siteFooter, siteHeader } from "./chrome";
import { closeLanding, parseHosting } from "./hosting";
import { sendForm } from "./sendForm";

const landing = readFileSync(join(import.meta.dir, "index.html"), "utf8");

describe("parseHosting", () => {
  test("only closed is closed; anything else, unset included, is hosted", () => {
    expect(parseHosting("closed")).toBe("closed");
    expect(parseHosting(" Closed ")).toBe("closed");
    expect(parseHosting("hosted")).toBe("hosted");
    expect(parseHosting("")).toBe("hosted");
    expect(parseHosting(undefined)).toBe("hosted");
    expect(parseHosting("close")).toBe("hosted");
  });
});

describe("the landing page, closed", () => {
  const closed = closeLanding(landing);

  test("offers no way to sign in or start a trial", () => {
    expect(closed).not.toContain("/-/login");
    expect(closed).not.toContain("/-/signup");
    expect(closed).not.toContain("Start your 14-day free trial");
    expect(closed).not.toMatch(/>\s*Start free trial\s*</);
    expect(closed).not.toContain("Create an account");
  });

  test("says it is closed, once, above the bar", () => {
    expect(closed.match(/site-closed-banner/g)).toHaveLength(1);
    expect(closed.indexOf("site-closed-banner")).toBeLessThan(
      closed.indexOf('<header class="site-header">'),
    );
    expect(closed).toContain("Get early access");
  });

  test("a landing page whose markup moved fails the closed build", () => {
    expect(() =>
      closeLanding(landing.replace("Start free trial", "Try it")),
    ).toThrow(/the bar's free trial/);
  });
});

describe("every other page, closed", () => {
  test("the bar has no Sign in and asks for an address", () => {
    const header = siteHeader("/pricing", "closed");
    expect(header).toContain("site-closed-banner");
    expect(header).not.toContain("/-/login");
    expect(header).not.toContain("/-/signup");
    expect(header).toContain("Get early access");
  });

  test("the footer has no Sign in and no Create an account", () => {
    const footer = siteFooter("closed");
    expect(footer).not.toContain("/-/login");
    expect(footer).not.toContain("Create an account");
    expect(footer).toContain("Get early access");
  });

  test("hosted, the bar and footer are as they were", () => {
    expect(siteHeader("/pricing", "hosted")).not.toContain(
      "site-closed-banner",
    );
    expect(siteHeader("/pricing", "hosted")).toContain("/-/login");
    expect(siteFooter("hosted")).toContain("Create an account");
  });

  test("no Email it to me: the API that sends it is off", () => {
    expect(sendForm("/tools/required-policies-checklist", "it", "closed")).toBe(
      "",
    );
    expect(
      sendForm("/tools/required-policies-checklist", "it", "hosted"),
    ).toContain("Email it to me");
  });
});
