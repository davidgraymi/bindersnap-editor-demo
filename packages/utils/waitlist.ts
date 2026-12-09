/**
 * "Tell me when it reopens": what the closed page (`apps/closed`) sends the
 * feedback Worker (`services/feedback/src/waitlist.ts`) while Bindersnap is
 * closed. Shared, so the page and the Worker cannot disagree on a field or a
 * limit.
 */

/** The Worker's route, on the feedback Worker's origin. */
export const WAITLIST_PATH = "/waitlist";

export const WAITLIST_LIMITS = {
  email: 254,
  /** "What would you use it for?", which is optional. */
  note: 2000,
  /** The page the person came from, as the closed page saw it. */
  from: 500,
} as const;

/** Enough for the whole request with every field at its limit. */
export const WAITLIST_MAX_BYTES = 8 * 1024;

export interface WaitlistRequest {
  email: string;
  note?: string;
  /** The address the closed page was opened at: `/-/signup`, `/-/login`… */
  from?: string;
  turnstileToken: string;
}
