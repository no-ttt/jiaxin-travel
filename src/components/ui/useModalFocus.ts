"use client";

import { useEffect, useEffectEvent, type RefObject } from "react";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * 彈窗（role="dialog" aria-modal）的鍵盤與焦點行為，給日期選擇器、相簿、簽證抽屜、送出成功視窗等共用：
 * - 開啟時把焦點移進彈窗（initialFocus，沒給就是容器本身，容器請加 tabIndex={-1}）
 * - Tab／Shift+Tab 只在彈窗內循環
 * - Esc 呼叫 onClose
 * - 關閉（open 變 false 或卸載）時把焦點還給開啟前的元素
 * 捲動鎖定不在這裡處理：彈窗元素加 data-scroll-lock，由 globals.css 的 html:has(...) 規則鎖住。
 */
export function useModalFocus(
  ref: RefObject<HTMLElement | null>,
  open: boolean,
  onClose?: () => void,
  initialFocus?: RefObject<HTMLElement | null>,
) {
  const close = useEffectEvent(() => onClose?.());

  useEffect(() => {
    if (!open) return;
    const container = ref.current;
    if (!container) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusInitial = () => (initialFocus?.current ?? container).focus({ preventScroll: true });
    focusInitial();
    // A panel positioned in a layout effect (e.g. DatePicker) can still be visibility:hidden on this
    // pass, so focus() did nothing: try again once it has been shown.
    const retry = container.contains(document.activeElement) ? 0 : requestAnimationFrame(focusInitial);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.getClientRects().length > 0,
      );
      if (focusable.length === 0) {
        event.preventDefault();
        container.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      const outside = !active || !container.contains(active);
      if (event.shiftKey && (outside || active === first || active === container)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (outside || active === last)) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      cancelAnimationFrame(retry);
      document.removeEventListener("keydown", onKeyDown);
      if (opener && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, [open, ref, initialFocus]);
}
