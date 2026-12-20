"use client";

import { useRef } from "react";
import { useBackToClose } from "@/components/ui/useBackToClose";
import { useModalFocus } from "@/components/ui/useModalFocus";
import type { ServiceRow } from "./ServiceTable";
import ServiceDetailPanels, { QuickFact } from "./ServiceDetailPanels";

/**
 * Slides in from the right. On phones it is a sheet that rises from the bottom and is only as tall as
 * its content (at most 88% of the screen, then it scrolls with the title bar pinned), so a service
 * with little detail does not open onto an empty page. z-[60] keeps it above the floating
 * LINE/back-to-top button (z-40/50).
 */
export default function ServiceDetailDrawer({
  row,
  onClose,
}: {
  row: ServiceRow | null;
  onClose: () => void;
}) {
  const isOpen = row !== null;
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  // Phones: the Back gesture closes the sheet instead of leaving the page; every close goes through it.
  const requestClose = useBackToClose(isOpen, onClose);
  // Focus starts on 關閉, Tab stays inside, Esc closes, and focus goes back to the row that opened it.
  useModalFocus(panelRef, isOpen, requestClose, closeButtonRef);

  return (
    <div
      // Always mounted (for the slide-out), so the scroll lock follows isOpen (globals.css).
      data-scroll-lock={isOpen || undefined}
      className={`fixed inset-0 z-[60] overflow-hidden ${isOpen ? "" : "pointer-events-none"}`}
      aria-hidden={!isOpen}
    >
      <div
        onClick={requestClose}
        className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={row?.item}
        tabIndex={-1}
        className={`absolute right-0 top-0 flex h-full w-full max-w-[680px] flex-col overflow-y-auto overscroll-contain bg-white outline-none transition-transform duration-300 max-md:top-auto max-md:bottom-0 max-md:h-auto max-md:max-h-[88dvh] max-md:max-w-none max-md:rounded-t-[20px] ${
          isOpen
            ? "translate-x-0 shadow-[-12px_0px_36px_0px_rgba(5,20,41,0.18)] max-md:translate-y-0 max-md:shadow-[0_-12px_36px_rgba(5,20,41,0.18)]"
            : "translate-x-full shadow-none max-md:translate-x-0 max-md:translate-y-full"
        }`}
      >
        {row && (
          <div className="flex flex-col gap-5 px-6 pb-7 pt-8 md:px-10 md:pr-[max(40px,env(safe-area-inset-right))] md:pt-[100px] max-md:gap-4 max-md:px-5 max-md:pb-[calc(32px+env(safe-area-inset-bottom))] max-md:pr-[max(20px,env(safe-area-inset-right))] max-md:pt-0">
            <div className="flex items-start justify-between gap-4 max-md:sticky max-md:top-0 max-md:z-10 max-md:-mx-5 max-md:-mr-[max(20px,env(safe-area-inset-right))] max-md:items-center max-md:gap-3 max-md:border-b max-md:border-[#E6EBF2] max-md:bg-white max-md:px-5 max-md:py-3 max-md:pr-[max(20px,env(safe-area-inset-right))]">
              <div className="flex max-w-[500px] flex-col gap-1.5 max-md:min-w-0 max-md:gap-0.5">
                <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#0053E0] max-md:text-xs">
                  {row.kind === "passport" ? "PASSPORT SERVICE" : "VISA SERVICE"}
                </span>
                <h2 className="font-serif text-xl font-bold leading-[1.45] text-[#090909] md:text-[25px] max-md:text-lg max-md:leading-[1.4] max-md:text-[#0B1E3F]">
                  {row.item}
                </h2>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={requestClose}
                aria-label="關閉"
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E0E3E8] bg-[#FAFAFA] hover:bg-white max-md:h-11 max-md:w-11"
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path
                    d="M5 5L15 15M15 5L5 15"
                    stroke="#535F71"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            <div className="flex flex-wrap gap-3 max-md:grid max-md:grid-cols-3 max-md:gap-0 max-md:divide-x max-md:divide-[#E0E3E8] max-md:rounded-2xl max-md:border max-md:border-[#E0E3E8] max-md:py-3">
              <QuickFact label="辦理天數" value={row.duration} />
              <QuickFact label="代辦費用" value={row.fee} isAccent />
              <QuickFact label="證件效期" value={row.validity} />
            </div>

            <ServiceDetailPanels key={row.id} row={row} />
          </div>
        )}
      </div>
    </div>
  );
}
