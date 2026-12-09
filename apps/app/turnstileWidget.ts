/**
 * Cloudflare Turnstile's widget, without React: loading its script once and
 * drawing a check in a container. The app's forms use it through
 * `useTurnstile` (`turnstile.ts`); the closed page (`apps/closed`), which has
 * no React, uses it directly.
 *
 * No pre-clearance cookie: the Privacy Policy promises the app sets one
 * cookie, the session's.
 */

/** The part of Turnstile's browser API used here. */
interface Turnstile {
  render(
    container: HTMLElement,
    options: {
      sitekey: string;
      appearance: "always" | "execute" | "interaction-only";
      theme: "auto" | "light" | "dark";
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
    },
  ): string;
  reset(widgetId: string): void;
  remove(widgetId: string): void;
}

const TURNSTILE_SCRIPT =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

let loading: Promise<Turnstile> | null = null;

/**
 * The widget each container holds. Turnstile allows one per container and
 * answers a second render with the first widget's id, so an effect that runs
 * again on the same element (React may clean up and re-run one at any time)
 * would get a widget the earlier run then removes, leaving no check at all.
 */
const widgets = new WeakMap<HTMLElement, string>();

/** Turnstile's script, loaded the first time a form needs it and kept. */
function loadTurnstile(): Promise<Turnstile> {
  const ready = (window as { turnstile?: Turnstile }).turnstile;
  if (ready) return Promise.resolve(ready);
  loading ??= new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = TURNSTILE_SCRIPT;
    script.async = true;
    script.onload = () => {
      const turnstile = (window as { turnstile?: Turnstile }).turnstile;
      if (turnstile) resolve(turnstile);
      else reject(new Error("Turnstile did not load."));
    };
    script.onerror = () => {
      loading = null;
      reject(new Error("Turnstile did not load."));
    };
    document.head.appendChild(script);
  });
  return loading;
}

export interface TurnstileHandle {
  /** Ask for a new token: each one works once. */
  reset(): void;
  remove(): void;
}

/**
 * Put a Turnstile check in `container`, and tell `onToken` each token it
 * issues, or `null` when the last one expired or the check failed.
 */
export async function mountTurnstile(
  container: HTMLElement,
  siteKey: string,
  onToken: (token: string | null) => void,
): Promise<TurnstileHandle> {
  const turnstile = await loadTurnstile();
  const earlier = widgets.get(container);
  if (earlier !== undefined) turnstile.remove(earlier);
  const id = turnstile.render(container, {
    sitekey: siteKey,
    appearance: "interaction-only",
    theme: "auto",
    callback: (token) => onToken(token),
    "expired-callback": () => onToken(null),
    "error-callback": () => onToken(null),
  });
  widgets.set(container, id);
  return {
    reset: () => {
      onToken(null);
      turnstile.reset(id);
    },
    // A later mount in the same container has already replaced this one.
    remove: () => {
      if (widgets.get(container) !== id) return;
      widgets.delete(container);
      turnstile.remove(id);
    },
  };
}
