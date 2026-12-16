"use client";

import { useRef, useState } from "react";
import CustomTripForm from "@/components/custom-trip/CustomTripForm";

export default function MeianInquirySection({
  defaultOpen,
  className = "",
}: {
  defaultOpen: boolean;
  className?: string;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const toggleRef = useRef<HTMLButtonElement>(null);

  return (
    <div className={`mx-auto flex w-full max-w-[1440px] flex-col items-stretch bg-[#FAFAFA] max-md:border-t max-md:border-[#E3E8F0] max-md:bg-[#F1F4F9] ${className}`}>
      <button
        ref={toggleRef}
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        className={`flex w-full cursor-pointer items-center gap-4 px-5 py-6 max-md:items-start max-md:gap-3 md:px-[160px] ${
          isOpen ? "" : "max-md:pb-4"
        }`}
      >
        <div className="flex flex-1 flex-col gap-2 text-left max-md:gap-1.5">
          <span className="text-xs font-semibold tracking-[0.1833em] text-[#0053E0] max-md:tracking-[0.16em]">
            EXCLUSIVE TRIP INQUIRY
          </span>
          <h2 className="font-serif text-2xl font-bold text-[#090909] max-md:text-[22px] max-md:leading-[1.35] max-md:text-[#0B1E3F] md:text-[34px]">
            美安客製包團需求單
          </h2>
          <p className="text-sm leading-[1.6] text-[#535F71] max-md:leading-[1.7] max-md:text-[#4A5568] md:text-[15px]">
            請留下您的聯絡方式，我們將盡快為您安排行程諮詢。
          </p>
        </div>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D1D5DB] bg-white shadow-[0px_2px_8px_0px_rgba(0,0,0,0.08)] max-md:h-9 max-md:w-9">
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            aria-hidden="true"
            className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
          >
            <path
              d="M4.5 7L9 11.5L13.5 7"
              stroke="#535F71"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </button>

      {/* Phones: folded, the heading alone doesn't read as a form, so a full-width button says so
          (same toggle as the heading). The floating LINE／回到頂部 step aside while it is at the bottom. */}
      {!isOpen && (
        <div className="px-5 pb-6 md:hidden">
          <button
            type="button"
            data-floating-avoid
            onClick={() => {
              setIsOpen(true);
              // This button goes away with the form open: keep focus on the heading toggle.
              toggleRef.current?.focus({ preventScroll: true });
            }}
            className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-[1.5px] border-[#0053E0] bg-white text-[15px] font-bold text-[#0053E0] transition active:bg-[#EEF4FF]"
          >
            展開填寫需求單
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
        </div>
      )}

      {isOpen && <CustomTripForm showHeading={false} kind="meian" />}
    </div>
  );
}
