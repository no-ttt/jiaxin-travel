"use client";

import { useRef } from "react";
import { createPortal } from "react-dom";
import { useModalFocus } from "@/components/ui/useModalFocus";

/**
 * Design (Figma 2629:3928) 「需求已送出！」 dialog, shown after a form is sent. Focus moves to 確定,
 * Tab stays inside, Esc closes and focus returns to where it was; the page behind doesn't scroll
 * (data-scroll-lock, globals.css).
 */
export default function SubmittedDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  useModalFocus(panelRef, open, onClose, confirmRef);

  if (!open) return null;

  return createPortal(
    <div data-scroll-lock className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4" onClick={onClose}>
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="submitted-dialog-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="relative flex w-full max-w-[480px] flex-col items-center rounded-[20px] bg-white px-6 pb-10 pt-12 text-center outline-none shadow-[0px_12px_36px_4px_rgba(35,70,140,0.18)] sm:px-12"
      >
        <button
          type="button"
          aria-label="關閉"
          onClick={onClose}
          className="absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#ECF1FA] text-[#535F71] transition hover:bg-[#DCE6F7] max-md:right-2 max-md:top-2 max-md:h-11 max-md:w-11"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          </svg>
        </button>

        <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[#DCE8FB]">
          <svg viewBox="0 0 24 24" className="h-[30px] w-[30px]" fill="none" stroke="#0053E0" strokeWidth={2} aria-hidden="true">
            <rect x="5" y="4" width="14" height="17" rx="2" />
            <path d="M9 4V3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M9 13.5l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>

        <h2 id="submitted-dialog-title" className="mt-5 text-[22px] max-md:text-xl font-bold leading-[1.2] text-[#0A0A0C]">
          需求已送出！
        </h2>
        <p className="mt-4 max-w-[360px] text-[15px] max-md:text-sm leading-[1.2] text-[#535F71]">
          感謝您的填寫，我們的專屬顧問將於 1–2 個工作天內與您聯繫，請留意來電或 Email 通知。
        </p>

        <button
          ref={confirmRef}
          type="button"
          onClick={onClose}
          className="mt-6 flex h-12 max-md:h-11 w-40 cursor-pointer items-center justify-center rounded-xl bg-[#0053E0] text-base max-md:text-[15px] font-bold text-white transition hover:bg-[#0044b8]"
        >
          確定
        </button>
      </div>
    </div>,
    document.body
  );
}
