/**
 * Cloudflare Turnstile, the check that a person and not a script is filling in
 * a form. Two forms use it, each with its own widget and site key: Send
 * feedback (the feedback Worker checks the token) and signup (the API does).
 *
 * The widget appears only when Turnstile wants a click; most people never see
 * it. No pre-clearance cookie: the Privacy Policy promises the app sets one
 * cookie, the session's.
 */

import { useCallback, useEffect, useRef, useState } from "react";

import { mountTurnstile, type TurnstileHandle } from "./turnstileWidget";

export { mountTurnstile, type TurnstileHandle };

/**
 * A Turnstile check for a form: attach `box` to an empty element where the
 * widget may draw itself, send `token` with the form, and call `reset` after
 * every submission — a token is spent once the server has checked it, whether
 * or not the rest of the form went through.
 *
 * An empty `siteKey` mounts nothing: a build with no widget configured (the
 * local stack, CI) has no check to pass, and `token` stays `null`.
 */
export function useTurnstile(siteKey: string): {
  box: React.RefObject<HTMLDivElement | null>;
  token: string | null;
  /** The script would not load: a blocker, or no network to Cloudflare. */
  failed: boolean;
  reset: () => void;
} {
  const box = useRef<HTMLDivElement>(null);
  const handle = useRef<TurnstileHandle | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const container = box.current;
    if (!siteKey || !container) return;
    let cancelled = false;
    mountTurnstile(container, siteKey, (next) => {
      if (!cancelled) setToken(next);
    })
      .then((mounted) => {
        if (cancelled) mounted.remove();
        else handle.current = mounted;
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      handle.current?.remove();
      handle.current = null;
    };
  }, [siteKey]);

  const reset = useCallback(() => handle.current?.reset(), []);

  return { box, token, failed, reset };
}
