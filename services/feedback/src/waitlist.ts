/**
 * `POST /waitlist`: while Bindersnap is closed, the closed page at
 * app.bindersnap.com takes an email address from anybody who wants it back,
 * and each one opens an issue, labelled `waitlist`, in the private feedback
 * repository. The count of those issues is how the founder knows there is
 * demand again, and the address is who to write to when it reopens.
 *
 * Within ADR 0006 as the feedback route is: the Worker keeps nothing, passes
 * the request through to GitHub, and never touches Gitea or the API.
 */

import {
  WAITLIST_LIMITS,
  WAITLIST_MAX_BYTES,
  type WaitlistRequest,
} from "../../../packages/utils/waitlist";
import { verifyTurnstile } from "../../../packages/utils/turnstile";
import { createIssue, GitHubError } from "./github";
import { log, readCapped, reply } from "./http";
import type { Env } from "./index";
import { code, plain, type FeedbackIssue } from "./issue";
import { z } from "zod";

export const waitlistRequestSchema = z.object({
  email: z.string().trim().max(WAITLIST_LIMITS.email).email(),
  note: z.string().trim().max(WAITLIST_LIMITS.note).optional(),
  from: z.string().max(WAITLIST_LIMITS.from).optional(),
  turnstileToken: z.string().min(1).max(2048),
}) satisfies z.ZodType<WaitlistRequest>;

/** The issue for one address: the address is the title, so a list reads as one. */
export function waitlistIssue(
  request: WaitlistRequest,
  receivedAt: Date,
): FeedbackIssue {
  const note = request.note?.trim();
  return {
    title: `Waitlist: ${request.email.trim()}`,
    labels: ["waitlist"],
    body: [
      note ? plain(note) : "_No note._",
      "",
      "---",
      "",
      `- Email: ${code(request.email.trim())}`,
      `- Came from: ${request.from ? code(request.from) : "unknown"}`,
      `- Received: ${receivedAt.toISOString()}`,
      "",
      "Write to them when Bindersnap reopens, then close this issue.",
    ].join("\n"),
  };
}

export async function handleWaitlist(
  request: Request,
  env: Env,
  cors: Headers,
  allowed: string | null,
  fetcher: typeof fetch,
  now: () => Date = () => new Date(),
): Promise<Response> {
  if (!allowed) {
    log("refused", { route: "waitlist", reason: "origin" });
    return reply(403, { error: "This origin may not send that." }, cors);
  }

  const ip = request.headers.get("CF-Connecting-IP");
  const { success: underLimit } = await env.FEEDBACK_LIMITER.limit({
    key: ip ?? "unknown",
  });
  if (!underLimit) {
    log("refused", { route: "waitlist", reason: "rate-limit" });
    return reply(
      429,
      { error: "Too many at once. Try again in a minute." },
      cors,
    );
  }

  const raw = await readCapped(request, WAITLIST_MAX_BYTES);
  if (raw === null) {
    log("refused", { route: "waitlist", reason: "size" });
    return reply(413, { error: "That's too long." }, cors);
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return reply(400, { error: "That's not JSON." }, cors);
  }
  const parsed = waitlistRequestSchema.safeParse(body);
  if (!parsed.success) {
    const fields = parsed.error.issues.map((issue) => issue.path.join("."));
    log("refused", { route: "waitlist", reason: "shape", fields });
    return reply(
      400,
      {
        error: fields.includes("email")
          ? "That email address doesn't look right."
          : "Something in the form is missing.",
        fields,
      },
      cors,
    );
  }

  const verdict = await verifyTurnstile(
    env.TURNSTILE_SECRET_KEY,
    parsed.data.turnstileToken,
    ip,
    fetcher,
  );
  if (!verdict.success) {
    log("refused", {
      route: "waitlist",
      reason: "turnstile",
      codes: verdict.errorCodes,
    });
    return reply(
      403,
      { error: "We couldn't confirm you're not a robot. Try again." },
      cors,
    );
  }

  try {
    await createIssue(
      {
        appId: env.GITHUB_APP_ID,
        privateKey: env.GITHUB_APP_PRIVATE_KEY,
        repository: env.FEEDBACK_REPOSITORY,
      },
      waitlistIssue(parsed.data, now()),
      fetcher,
    );
  } catch (error) {
    log("failed", {
      route: "waitlist",
      step: error instanceof GitHubError ? error.step : "sign",
      status: error instanceof GitHubError ? error.status : undefined,
    });
    return reply(
      502,
      { error: "We couldn't save that just now. Try again in a moment." },
      cors,
    );
  }

  // Never the address: the log says what happened, not who.
  log("filed", { route: "waitlist" });
  return reply(201, { received: true }, cors);
}
