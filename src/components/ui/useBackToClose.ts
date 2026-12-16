"use client";

import { useCallback, useEffect, useEffectEvent } from "react";

const KEY = "__overlayOpen";
const isOverlayEntry = () => Boolean((window.history.state as Record<string, unknown> | null)?.[KEY]);

/**
 * Phones: a full-screen overlay (album, drawer) reads as a new page, so the phone's Back gesture
 * should close it instead of leaving the page. While `open` on < 768px, one history entry is added
 * (same URL); Back returns to the page's own entry and closes the overlay.
 *
 * Route every in-page close (X, Esc via useModalFocus, backdrop) through the returned function:
 * it steps back over that entry when there is one, so no stray entry is left behind.
 * Desktop: no history entry; the returned function just calls `onClose`.
 */
export function useBackToClose(open: boolean, onClose: () => void): () => void {
  const close = useEffectEvent(onClose);

  useEffect(() => {
    if (!open || !window.matchMedia("(max-width: 767px)").matches) return;
    // Already on our entry (e.g. React's dev double-run of effects): don't add a second one.
    if (!isOverlayEntry()) window.history.pushState({ [KEY]: true }, "");
    const onPopState = () => {
      if (!isOverlayEntry()) close();
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [open]);

  return useCallback(() => {
    if (isOverlayEntry()) window.history.back();
    else onClose();
  }, [onClose]);
}
