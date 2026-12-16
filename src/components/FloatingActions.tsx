"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";

const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

/** 回到頂部 (tablet / desktop). On phones see FloatingBackToTop. */
export default function FloatingActions() {
  return (
    // Landscape iPhones (≥ 768px wide) use this layout too: keep clear of the notch (env() is 0 elsewhere).
    <div className="fixed bottom-6 right-[calc(1rem+env(safe-area-inset-right))] z-40 sm:bottom-8 sm:right-[calc(2rem+env(safe-area-inset-right))] print:hidden max-md:hidden">
      <button
        type="button"
        aria-label="回到頂部"
        onClick={scrollToTop}
        className="flex h-16 w-16 cursor-pointer items-center justify-center rounded-full bg-white shadow-[0px_12px_36px_4px_rgba(35,70,140,0.18)] transition hover:-translate-y-0.5"
      >
        <Image src="/images/arrow-up-icon.svg" alt="" width={24} height={24} />
      </button>
    </div>
  );
}

/**
 * Phones only (< 768px): LINE button at the bottom right of every page. <Header /> renders it, since
 * not every page has <FloatingActions />. Pages with a bottom bar (`data-mobile-bottom-bar`, the trip
 * page) carry LINE in the bar instead, so globals.css hides this one there.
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
      className="fixed bottom-[calc(var(--floating-offset,0px)+26px+env(safe-area-inset-bottom))] right-[calc(16px+env(safe-area-inset-right))] z-40 flex h-[54px] w-[54px] items-center justify-center rounded-full bg-[#06C755] text-xs font-extrabold text-white shadow-[0_6px_18px_rgba(6,120,60,0.35)] md:hidden print:hidden"
    >
      LINE
    </a>
  );
}

const subscribeToScroll = (onChange: () => void) => {
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", onChange);
  return () => {
    window.removeEventListener("scroll", onChange);
    window.removeEventListener("resize", onChange);
  };
};
const isPastFirstScreen = () => window.scrollY > window.innerHeight;

/**
 * Phones only (< 768px): 回到頂部, shown once the page has scrolled past the first screen. <Header />
 * renders it; it sits above the floating LINE button, or above the bottom bar on pages that have one
 * (--back-to-top-bottom, globals.css).
 */
export function FloatingBackToTop() {
  const shown = useSyncExternalStore(subscribeToScroll, isPastFirstScreen, () => false);
  return (
    <button
      type="button"
      aria-label="回到頂部"
      onClick={scrollToTop}
      data-back-to-top
      className={`fixed bottom-[calc(var(--back-to-top-bottom,92px)+env(safe-area-inset-bottom))] right-[calc(21px+env(safe-area-inset-right))] z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#E3E8F0] bg-white shadow-[0_6px_18px_rgba(35,70,140,0.18)] transition-[opacity,visibility] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0053E0] motion-reduce:transition-none md:hidden print:hidden ${
        shown ? "" : "invisible opacity-0"
      }`}
    >
      <Image src="/images/arrow-up-icon.svg" alt="" width={20} height={20} />
    </button>
  );
}
