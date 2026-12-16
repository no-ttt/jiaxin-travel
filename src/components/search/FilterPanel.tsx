"use client";

import { useEffect, useEffectEvent, useRef, useState, type TouchEvent } from "react";
import { FILTER_SECTIONS } from "./filters";

export const FILTER_PANEL_ID = "search-filter-panel";
const TITLE_ID = "search-filter-title";
/** Pulling the sheet down by its handle／header further than this closes it. */
const SWIPE_CLOSE_PX = 80;

function Checkbox({ checked }: { checked: boolean }) {
  if (checked) {
    return (
      <div className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border border-[#0053E0] bg-[#0053E0]">
        <span className="text-[11px] font-medium text-white">✓</span>
      </div>
    );
  }
  return <div className="h-[18px] w-[18px] shrink-0 rounded-[5px] border border-[#C3C6D6] bg-white" />;
}

/**
 * Desktop／tablet: the side panel. Phones (< md): hidden until 篩選 opens it as a bottom sheet
 * (mobile design 04) with 關閉／清除／顯示 N 筆結果. Same DOM for both, so no form controls are
 * duplicated; the sheet's wrappers turn into `display: contents` from md up.
 */
export default function FilterPanel({
  selected,
  onToggle,
  onClear,
  sheetOpen = false,
  onSheetClose,
  onSheetApply,
  previewCount,
  previewLoading = false,
}: {
  selected: Set<string>;
  onToggle: (option: string) => void;
  onClear: () => void;
  /** Phones: the sheet is open (only the phone-only 篩選 button opens it). */
  sheetOpen?: boolean;
  /** Close without applying (✕, backdrop, Esc, swipe down). */
  onSheetClose?: () => void;
  onSheetApply?: () => void;
  /** Result count for the sheet's current choices, shown on the apply button. */
  previewCount?: number | null;
  previewLoading?: boolean;
}) {
  const sheetRef = useRef<HTMLDivElement>(null);
  // Swipe-down drag: the ref drives the logic, the state only moves the sheet on screen.
  const drag = useRef<{ startY: number; dy: number } | null>(null);
  const [dragY, setDragY] = useState(0);
  const close = useEffectEvent(() => onSheetClose?.());

  useEffect(() => {
    if (!sheetOpen) return;
    const sheet = sheetRef.current;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    sheet?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        return;
      }
      // Keep Tab inside the sheet while it is open.
      if (event.key !== "Tab" || !sheet) return;
      const focusable = Array.from(
        sheet.querySelectorAll<HTMLElement>("button:not([disabled]), input:not([disabled]), a[href]"),
      ).filter((el) => el.getClientRects().length > 0);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === sheet)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);

    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Turning a phone to a width with the side panel (≥ md) drops the sheet.
    const wide = window.matchMedia("(min-width: 768px)");
    const onWide = () => {
      if (wide.matches) close();
    };
    wide.addEventListener("change", onWide);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = overflow;
      wide.removeEventListener("change", onWide);
      opener?.focus({ preventScroll: true });
    };
  }, [sheetOpen]);

  // Swipe down on the handle／header to close.
  const onTouchStart = (event: TouchEvent) => {
    if (!sheetOpen || !(event.target as Element).closest("[data-sheet-grab]")) return;
    drag.current = { startY: event.touches[0].clientY, dy: 0 };
  };
  const onTouchMove = (event: TouchEvent) => {
    if (!drag.current) return;
    drag.current.dy = Math.max(0, event.touches[0].clientY - drag.current.startY);
    setDragY(drag.current.dy);
  };
  const onTouchEnd = () => {
    if (!drag.current) return;
    const { dy } = drag.current;
    drag.current = null;
    setDragY(0);
    if (dy > SWIPE_CLOSE_PX) onSheetClose?.();
  };

  return (
    <>
      {sheetOpen && (
        <div
          aria-hidden="true"
          onClick={onSheetClose}
          className="fixed inset-0 z-[60] bg-[rgba(6,18,42,0.56)] transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none md:hidden"
        />
      )}
      <div
        ref={sheetRef}
        id={FILTER_PANEL_ID}
        role={sheetOpen ? "dialog" : undefined}
        aria-modal={sheetOpen ? true : undefined}
        aria-labelledby={sheetOpen ? TITLE_ID : undefined}
        tabIndex={sheetOpen ? -1 : undefined}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchEnd}
        style={dragY > 0 ? { translate: `0 ${dragY}px`, transition: "none" } : undefined}
        className={`flex w-full shrink-0 flex-col lg:w-[252px] gap-[22px] rounded-2xl border border-[#E0E3E8] bg-white px-[22px] pb-5 pt-[22px] shadow-[0px_8px_24px_0px_rgba(5,20,41,0.04)] ${
          sheetOpen
            ? "max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-[60] max-md:max-h-[85dvh] max-md:gap-0 max-md:rounded-b-none max-md:rounded-t-[20px] max-md:border-0 max-md:p-0 max-md:shadow-[0_-8px_30px_rgba(6,18,42,0.2)] max-md:outline-none max-md:transition-[translate] max-md:duration-200 max-md:starting:translate-y-full motion-reduce:transition-none"
            : "max-md:hidden"
        }`}
      >
        <div data-sheet-grab aria-hidden="true" className="flex shrink-0 justify-center pt-2.5 md:hidden">
          <span className="h-1 w-10 rounded-sm bg-[#D5DCE7]" />
        </div>
        <div
          data-sheet-grab
          className="flex items-center justify-between max-md:shrink-0 max-md:border-b max-md:border-[#EEF1F6] max-md:pb-2.5 max-md:pl-5 max-md:pr-2 max-md:pt-1.5"
        >
          <div className="flex items-baseline gap-2.5 md:contents">
            <h3 id={TITLE_ID} className="text-[15px] font-bold text-[#090909] max-md:text-[17px] max-md:text-[#1C2433]">
              篩選條件
            </h3>
            <span className="text-xs font-medium text-[#0053E0]">已選 {selected.size}</span>
          </div>
          <button
            type="button"
            aria-label="關閉篩選"
            onClick={onSheetClose}
            className="flex h-11 w-11 cursor-pointer items-center justify-center md:hidden"
          >
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1C2433" strokeWidth="1.8" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-[22px] overflow-y-auto overscroll-contain px-5 pb-6 pt-4 md:contents">
          {FILTER_SECTIONS.map((section, i) => (
            <div key={section.id} className="contents">
              {i > 0 && <div className="h-px w-full bg-[#E0E3E8] max-md:hidden" />}
              <div
                role="group"
                aria-labelledby={`search-filter-${section.id}`}
                className="flex flex-col gap-[9px] max-md:gap-2.5"
              >
                <span
                  id={`search-filter-${section.id}`}
                  className="text-[13px] font-bold text-[#090909] max-md:text-[15px] max-md:text-[#1C2433]"
                >
                  {section.title}
                </span>
                {/* Phones: options as a two-column grid of 44px tiles. */}
                <div className="grid grid-cols-2 gap-2 md:contents">
                  {section.options.map((option) => {
                    const checked = selected.has(option);
                    return (
                      <label
                        key={option}
                        className={`flex cursor-pointer items-center gap-2.5 max-md:relative max-md:min-h-11 max-md:min-w-0 max-md:gap-2 max-md:rounded-[10px] max-md:border max-md:py-1.5 max-md:pl-3 max-md:pr-2 max-md:has-[:focus-visible]:border-[#0053E0] ${
                          checked ? "max-md:border-[#0053E0] max-md:bg-[#EEF4FF]" : "max-md:border-[#DCE3EE]"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => onToggle(option)}
                          className="sr-only"
                        />
                        <Checkbox checked={checked} />
                        <span
                          className={`text-sm ${checked ? "text-[#090909]" : "text-[#535F71]"} max-md:min-w-0 max-md:leading-tight ${
                            checked ? "max-md:font-medium max-md:text-[#0B3FA8]" : "max-md:text-[#1C2433]"
                          }`}
                        >
                          {option}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-2.5 border-t border-[#EEF1F6] bg-white px-4 pb-[max(24px,env(safe-area-inset-bottom))] pt-3 md:contents">
          <button
            type="button"
            onClick={onClear}
            className="flex h-[38px] w-full cursor-pointer items-center justify-center rounded-[10px] border border-[#C3C6D6] text-sm font-medium text-[#0053E0] max-md:h-12 max-md:w-auto max-md:min-w-0 max-md:flex-1 max-md:rounded-xl max-md:border-[#DCE3EE] max-md:text-[15px] max-md:text-[#1C2433]"
          >
            清除全部條件
          </button>
          <button
            type="button"
            onClick={onSheetApply}
            aria-busy={previewLoading || undefined}
            className="flex h-12 min-w-0 flex-[2] cursor-pointer items-center justify-center rounded-xl bg-[#0053E0] px-2 text-[15px] font-bold text-white md:hidden"
          >
            {previewCount == null ? (
              "顯示結果"
            ) : (
              <span className={previewLoading ? "opacity-70" : undefined}>
                顯示<span className="mx-1">{previewCount.toLocaleString()}</span>筆結果
              </span>
            )}
          </button>
        </div>
      </div>
    </>
  );
}
