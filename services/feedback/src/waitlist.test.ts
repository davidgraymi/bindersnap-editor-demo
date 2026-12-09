import { generateKeyPairSync } from "node:crypto";
import { beforeEach, describe, expect, spyOn, test } from "bun:test";

import { handle, type Env } from "./index";
import { waitlistIssue } from "./waitlist";

const { privateKey } = generateKeyPairSync("rsa", {
  modulusLength: 2048,
  privateKeyEncoding: { type: "pkcs1", format: "pem" },
  publicKeyEncoding: { type: "spki", format: "pem" },
});

const ORIGIN = "https://app.bindersnap.com";
let underLimit: boolean;
let logged: string[];

function env(): Env {
  return {
    ALLOWED_ORIGINS: ORIGIN,
    FEEDBACK_REPOSITORY: "davidgraymi/bindersnap-feedback",
    GITHUB_APP_ID: "123456",
    GITHUB_APP_PRIVATE_KEY: privateKey,
    TURNSTILE_SECRET_KEY: "1x0000000000000000000000000000000AA",
    FEEDBACK_LIMITER: { limit: async () => ({ success: underLimit }) },
    ERRORS_REPOSITORY: "davidgraymi/bindersnap-errors",
    ERROR_IP_LIMITER: { limit: async () => ({ success: true }) },
    ERROR_FINGERPRINT_LIMITER: { limit: async () => ({ success: true }) },
    ERROR_OVERALL_LIMITER: { limit: async () => ({ success: true }) },
  };
}

function upstream(turnstile = true) {
  const calls: { url: string; init: RequestInit }[] = [];
  const fetcher = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const url = String(input);
    calls.push({ url, init });
    if (url.includes("turnstile")) {
      return Response.json({ success: turnstile, "error-codes": [] });
    }
    if (url.endsWith("/installation")) return Response.json({ id: 42 });
    if (url.endsWith("/access_tokens")) {
      return Response.json({ token: "ghs_installation" }, { status: 201 });
    }
    if (url.endsWith("/issues")) {
      return Response.json({ number: 9 }, { status: 201 });
    }
    return new Response("unexpected", { status: 500 });
  }) as typeof fetch;
  return { calls, fetcher };
}

function post(body: unknown, origin = ORIGIN): Request {
  return new Request("https://feedback.bindersnap.com/waitlist", {
    method: "POST",
    headers: {
      Origin: origin,
      "Content-Type": "application/json",
      "CF-Connecting-IP": "203.0.113.9",
    },
    body: JSON.stringify(body),
  });
}

const good = {
  email: "pat@clinic.example",
  note: "Our surveys are in **March**.",
  from: "/-/signup",
  turnstileToken: "XXXX.DUMMY.TOKEN.XXXX",
};

beforeEach(() => {
  underLimit = true;
  logged = [];
  spyOn(console, "log").mockImplementation((line: string) => {
    logged.push(line);
  });
});

describe("POST /waitlist", () => {
  test("an address opens a waitlist issue in the feedback repository", async () => {
    const { calls, fetcher } = upstream();
    const response = await handle(post(good), env(), fetcher);

    expect(response.status).toBe(201);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe(ORIGIN);
    const issue = calls.find((call) => call.url.endsWith("/issues"))!;
    expect(issue.url).toBe(
      "https://api.github.com/repos/davidgraymi/bindersnap-feedback/issues",
    );
    const sent = JSON.parse(String(issue.init.body));
    expect(sent.title).toBe("Waitlist: pat@clinic.example");
    expect(sent.labels).toEqual(["waitlist"]);
    expect(sent.body).not.toContain("DUMMY.TOKEN");
    // The log never carries the address.
    expect(logged.join("\n")).not.toContain("pat@clinic.example");
  });

  test("a preflight from the app is allowed", async () => {
    const response = await handle(
      new Request("https://feedback.bindersnap.com/waitlist", {
        method: "OPTIONS",
        headers: { Origin: ORIGIN },
      }),
      env(),
      upstream().fetcher,
    );
    expect(response.status).toBe(204);
  });

  test("another origin is refused before anything is checked", async () => {
    const { calls, fetcher } = upstream();
    const response = await handle(
      post(good, "https://evil.example"),
      env(),
      fetcher,
    );
    expect(response.status).toBe(403);
    expect(calls).toHaveLength(0);
  });

  test("a bad address is refused with a reason a person can act on", async () => {
    const { calls, fetcher } = upstream();
    const response = await handle(
      post({ ...good, email: "not an address" }),
      env(),
      fetcher,
    );
    expect(response.status).toBe(400);
    expect((await response.json()).error).toBe(
      "That email address doesn't look right.",
    );
    expect(calls).toHaveLength(0);
  });

  test("a failed Turnstile check files nothing", async () => {
    const { calls, fetcher } = upstream(false);
    const response = await handle(post(good), env(), fetcher);
    expect(response.status).toBe(403);
    expect(calls.some((call) => call.url.endsWith("/issues"))).toBe(false);
  });

  test("over the rate limit, nothing is checked", async () => {
    underLimit = false;
    const { calls, fetcher } = upstream();
    const response = await handle(post(good), env(), fetcher);
    expect(response.status).toBe(429);
    expect(calls).toHaveLength(0);
  });
});

describe("waitlistIssue", () => {
  test("the note is shown as text, never as Markdown", () => {
    const issue = waitlistIssue(
      { ...good, note: "<script>x</script> *bold*" },
      new Date("2026-12-09T12:00:00Z"),
    );
    expect(issue.body).not.toContain("<script>");
    expect(issue.body).not.toContain("*bold*");
    expect(issue.body).toContain("2026-12-09T12:00:00.000Z");
  });

  test("no note says so", () => {
    const issue = waitlistIssue(
      { email: "pat@clinic.example", turnstileToken: "t" },
      new Date(0),
    );
    expect(issue.body.startsWith("_No note._")).toBe(true);
    expect(issue.body).toContain("Came from: unknown");
  });
});
