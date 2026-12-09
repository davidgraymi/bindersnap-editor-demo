/**
 * The closed page's form: an address (and, if they like, a note) sent to the
 * feedback Worker's `/waitlist`, which files it in the private feedback
 * repository. No API: while Bindersnap is closed there is no host to call.
 *
 * The landing page's email box sends people to `/-/signup?email=…`; this page
 * is served at that address too, so the box's address is already filled in.
 */

import { publicEnv } from "../app/publicEnv";
import { mountTurnstile, type TurnstileHandle } from "../app/turnstileWidget";
import {
  WAITLIST_LIMITS,
  WAITLIST_PATH,
  type WaitlistRequest,
} from "../../packages/utils/waitlist";

/** `https://feedback.bindersnap.com/waitlist`, from the feedback URL. */
export function waitlistUrl(feedbackUrl: string): string {
  if (!feedbackUrl) return "";
  return new URL(WAITLIST_PATH, feedbackUrl).toString();
}

/** The address the landing page passed along, if it is one. */
export function emailFromUrl(href: string): string {
  const email = new URL(href).searchParams.get("email")?.trim() ?? "";
  return email.length <= WAITLIST_LIMITS.email ? email : "";
}

export function looksLikeEmail(value: string): boolean {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value.trim());
}

export type SendResult = { ok: true } | { ok: false; message: string };

export async function sendWaitlist(
  url: string,
  request: WaitlistRequest,
  fetcher: typeof fetch = fetch,
): Promise<SendResult> {
  if (!url) {
    return {
      ok: false,
      message: `This page can't take addresses right now. Write to david@bindersnap.com instead.`,
    };
  }
  let response: Response;
  try {
    response = await fetcher(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });
  } catch {
    return {
      ok: false,
      message: "That didn't go through. Check your connection and try again.",
    };
  }
  if (response.ok) return { ok: true };
  let message = "That didn't go through. Try again in a moment.";
  try {
    const body = (await response.json()) as { error?: unknown };
    if (typeof body.error === "string") message = body.error;
  } catch {
    // Not JSON: keep the general line.
  }
  return { ok: false, message };
}

export function installWaitlistForm(doc: Document = document): void {
  const form = doc.getElementById("waitlist") as HTMLFormElement | null;
  const email = doc.getElementById("waitlist-email") as HTMLInputElement | null;
  const note = doc.getElementById(
    "waitlist-note",
  ) as HTMLTextAreaElement | null;
  const error = doc.getElementById("waitlist-error");
  const done = doc.getElementById("waitlist-done");
  const doneEmail = doc.getElementById("waitlist-done-email");
  const box = doc.getElementById("waitlist-turnstile");
  const button = form?.querySelector("button");
  if (!form || !email || !note || !error || !done || !doneEmail || !button) {
    return;
  }

  const view = doc.defaultView;
  if (view) email.value = emailFromUrl(view.location.href);

  const url = waitlistUrl(publicEnv(() => process.env.BUN_PUBLIC_FEEDBACK_URL));
  const siteKey = publicEnv(() => process.env.BUN_PUBLIC_TURNSTILE_SITE_KEY);
  let token: string | null = null;
  let turnstile: TurnstileHandle | null = null;
  if (siteKey && box) {
    mountTurnstile(box, siteKey, (next) => {
      token = next;
    })
      .then((handle) => {
        turnstile = handle;
      })
      .catch(() => {
        showError("The spam check didn't load. Turn off a blocker and reload.");
      });
  }

  function showError(message: string): void {
    error!.textContent = message;
    error!.hidden = false;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    error.hidden = true;
    email.removeAttribute("aria-invalid");
    if (!looksLikeEmail(email.value)) {
      email.setAttribute("aria-invalid", "true");
      showError("That email address doesn't look right.");
      email.focus();
      return;
    }
    if (siteKey && !token) {
      showError("One moment: the spam check hasn't finished. Try again.");
      return;
    }

    button.disabled = true;
    const result = await sendWaitlist(url, {
      email: email.value.trim(),
      note: note.value.trim() || undefined,
      from: view
        ? view.location.pathname.slice(0, WAITLIST_LIMITS.from)
        : undefined,
      turnstileToken: token ?? "",
    });
    // A token is spent once checked, whatever the answer.
    turnstile?.reset();
    button.disabled = false;

    if (!result.ok) {
      showError(result.message);
      return;
    }
    doneEmail.textContent = email.value.trim();
    form.hidden = true;
    done.hidden = false;
  });
}

if (typeof document !== "undefined") installWaitlistForm();
