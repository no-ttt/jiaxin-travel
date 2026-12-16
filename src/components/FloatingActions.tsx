"use client";

import Image from "next/image";

/** 回到頂部 (tablet / desktop). On phones the floating button is LINE instead (see FloatingLineButton). */
export default function FloatingActions() {
  return (
    <div className="fixed bottom-6 right-4 z-40 sm:bottom-8 sm:right-8 print:hidden max-md:hidden">
      <button
        type="button"
        aria-label="回到頂部"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="flex h-16 w-16 cursor-pointer items-center justify-center rounded-full bg-white shadow-[0px_12px_36px_4px_rgba(35,70,140,0.18)] transition hover:-translate-y-0.5"
      >
        <Image src="/images/arrow-up-icon.svg" alt="" width={24} height={24} />
      </button>
    </div>
  );
}

/**
 * Phones only (< 768px): LINE button at the bottom right of every page. <Header /> renders it, since
 * not every page has <FloatingActions />. A page's bottom bar (`data-mobile-bottom-bar`, see
 * globals.css) sets --floating-offset to lift it above the bar.
 */
export function FloatingLineButton({ href }: { href?: string }) {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="LINE 線上諮詢"
      data-floating-line
      className="fixed bottom-[calc(var(--floating-offset,0px)+26px+env(safe-area-inset-bottom))] right-4 z-40 flex h-[54px] w-[54px] items-center justify-center rounded-full bg-[#06C755] text-xs font-extrabold text-white shadow-[0_6px_18px_rgba(6,120,60,0.35)] md:hidden print:hidden"
    >
      LINE
    </a>
  );
}
