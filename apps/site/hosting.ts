import { publicEnv } from "../app/publicEnv";
import { appUrl, PRODUCTION_APP_URL } from "./appLink";

/**
 * Whether Bindersnap is running (`hosted`) or closed (`closed`), as the
 * build was told by `BUN_PUBLIC_HOSTING`, which `static-site.yml` sets from
 * the repository's `HOSTING` variable. Anything but `closed` is `hosted`, so
 * a build that was told nothing is the site as it has always been.
 *
 * Closed, app.bindersnap.com serves only the closed page (`apps/closed`), at
 * every address, and the public site stops offering a way in: no Sign in,
 * no free trial, no "Email it to me" (the API that sends it is off). See
 * docs/ops/hosting.md for the whole switch.
 */
export type Hosting = "hosted" | "closed";

export function parseHosting(value: string | undefined): Hosting {
  return value?.trim().toLowerCase() === "closed" ? "closed" : "hosted";
}

export function hosting(): Hosting {
  return parseHosting(publicEnv(() => process.env.BUN_PUBLIC_HOSTING));
}

/** What the bar and the landing page offer in place of a free trial. */
export const CLOSED_CTA_LABEL = "Get early access";

/** The line above the bar on every page of bindersnap.com while closed. */
export function closedBanner(): string {
  return `<div class="site-closed-banner" role="note"><p><strong>Bindersnap is coming soon.</strong> <a href="${appUrl("/")}">Join the early-access list</a> and be the first to know when it opens.</p></div>`;
}

/** `text` as a regular expression that matches it literally. */
function escapeRegExp(text: string): string {
  return text.replace(/[\\^$.*+?()[\]{}|/]/g, "\\$&");
}

/**
 * The landing page, closed. It is a static `index.html` with its own copy of
 * the bar and the footer (`chrome.ts` builds every other page's), so the
 * closed build rewrites that copy here: the same banner, no Sign in, and its
 * calls to action asking for an address instead of starting a trial. The
 * email boxes still send people to the app's address, where the closed page
 * takes the address they typed.
 *
 * Every rewrite has to find what it rewrites: a change to the landing page's
 * markup fails the closed build loudly instead of quietly leaving a Sign in
 * link behind.
 */
export function closeLanding(html: string): string {
  const app = escapeRegExp(PRODUCTION_APP_URL);
  const rewrites: [string, RegExp, string][] = [
    [
      "the banner above the bar",
      /(<header class="site-header">)/,
      `${closedBanner()}\n$1`,
    ],
    [
      "the bar's Sign in",
      new RegExp(
        `<a\\s+class="site-header-link"\\s+href="${app}/-/login"\\s*>\\s*Sign in\\s*</a\\s*>`,
      ),
      "",
    ],
    [
      "the bar's free trial",
      new RegExp(
        `(<a\\s+class="site-header-cta"\\s+href=")${app}/-/signup("[^>]*>)\\s*Start free trial\\s*(</a\\s*>)`,
      ),
      `$1${appUrl("/")}$2${CLOSED_CTA_LABEL}$3`,
    ],
    [
      "the footer's Sign in",
      new RegExp(`<li>\\s*<a href="${app}/-/login">Sign in</a>\\s*</li>`),
      "",
    ],
    [
      "the footer's Create an account",
      new RegExp(
        `(<a\\s+)href="${app}/-/signup"([^>]*>)\\s*Create an account\\s*(</a\\s*>)`,
      ),
      `$1href="${appUrl("/")}"$2${CLOSED_CTA_LABEL}$3`,
    ],
    [
      "the hero's button",
      /Start your 14-day free trial &rarr;/,
      "Get early access &rarr;",
    ],
    [
      "the closing section's button",
      /Start your 14-day free trial(\s*<\/button>)/,
      "Get early access$1",
    ],
  ];
  let out = html;
  for (const [what, pattern, replacement] of rewrites) {
    if (!pattern.test(out)) {
      throw new Error(
        `closeLanding: ${what} is not in apps/site/index.html any more. Update apps/site/hosting.ts.`,
      );
    }
    out = out.replace(pattern, replacement);
  }
  const hint = "No card required &middot; Reviewers and readers are free";
  if (!out.includes(hint)) {
    throw new Error(
      "closeLanding: the form hints are not in apps/site/index.html any more. Update apps/site/hosting.ts.",
    );
  }
  return out.replaceAll(
    hint,
    "Coming soon &middot; One email when it opens, nothing else",
  );
}
