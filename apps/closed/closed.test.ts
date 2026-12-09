import { describe, expect, test } from "bun:test";

import {
  emailFromUrl,
  looksLikeEmail,
  sendWaitlist,
  waitlistUrl,
} from "./closed";

const request = {
  email: "pat@clinic.example",
  turnstileToken: "token",
};

describe("the closed page", () => {
  test("posts to the feedback Worker's /waitlist", () => {
    expect(waitlistUrl("https://feedback.bindersnap.com/")).toBe(
      "https://feedback.bindersnap.com/waitlist",
    );
    expect(waitlistUrl("")).toBe("");
  });

  test("takes the address the landing page passed along", () => {
    expect(
      emailFromUrl(
        "https://app.bindersnap.com/-/signup?email=pat%40clinic.example&utm_source=x",
      ),
    ).toBe("pat@clinic.example");
    expect(emailFromUrl("https://app.bindersnap.com/-/login")).toBe("");
  });

  test("checks the address looks like one", () => {
    expect(looksLikeEmail("pat@clinic.example")).toBe(true);
    expect(looksLikeEmail("pat")).toBe(false);
    expect(looksLikeEmail("pat@clinic")).toBe(false);
  });

  test("a 201 is done", async () => {
    let sent: RequestInit | undefined;
    const result = await sendWaitlist(
      "https://feedback.bindersnap.com/waitlist",
      request,
      (async (_url: string, init: RequestInit) => {
        sent = init;
        return Response.json({ received: true }, { status: 201 });
      }) as unknown as typeof fetch,
    );
    expect(result).toEqual({ ok: true });
    expect(JSON.parse(String(sent!.body))).toEqual(request);
  });

  test("a refusal shows the Worker's own words", async () => {
    const result = await sendWaitlist(
      "https://feedback.bindersnap.com/waitlist",
      request,
      (async () =>
        Response.json(
          { error: "That email address doesn't look right." },
          { status: 400 },
        )) as unknown as typeof fetch,
    );
    expect(result).toEqual({
      ok: false,
      message: "That email address doesn't look right.",
    });
  });

  test("no network says so", async () => {
    const result = await sendWaitlist(
      "https://feedback.bindersnap.com/waitlist",
      request,
      (async () => {
        throw new TypeError("offline");
      }) as unknown as typeof fetch,
    );
    expect(result.ok).toBe(false);
  });

  test("a build with no feedback URL points people to email", async () => {
    const result = await sendWaitlist("", request);
    expect(result).toEqual({
      ok: false,
      message:
        "This page can't take addresses right now. Write to david@bindersnap.com instead.",
    });
  });
});
