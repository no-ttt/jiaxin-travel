"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import LineIcon from "@/components/ui/LineIcon";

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

/*
 * Phones (< 768px): when the floating LINE and 回到頂部 buttons show. They sit over the page's
 * bottom-right corner, so they step aside instead of covering what the visitor is working with:
 *
 * - A container marked `data-floating-avoid` (the homepage search card, the inquiry forms, 匯款資訊)
 *   that reaches into the strip of screen the buttons occupy hides both, until it scrolls away.
 * - While the page scrolls down both fade out; LINE comes back once scrolling stops.
 * - 回到頂部 only shows while scrolling back up, well down the page, and fades out shortly after.
 *
 * globals.css adds the rules that need no JavaScript: hidden while a text field has focus (the
 * keyboard is up) or a date picker / dropdown is open, and no 回到頂部 on pages with a bottom bar.
 */

/** Data attribute that keeps the floating buttons off a container (see above). */
const AVOID_SELECTOR = "[data-floating-avoid]";
/** LINE returns this long after the last downward scroll. */
const LINE_RETURN_MS = 800;
/** 回到頂部 stays this long after the last upward scroll (time to reach it with a thumb). */
const TOP_LINGER_MS = 2500;
/** 回到頂部 is offered past this many screens down the page. */
const TOP_MIN_SCREENS = 1.5;
/** Scroll steps smaller than this don't count as a change of direction (finger jitter). */
const DIRECTION_SLOP_PX = 3;

const listeners = new Set<() => void>();
let measured = false; // false until the first check after mounting: the buttons start hidden
let avoid = false;
let scrollingDown = false;
let scrollingUp = false;
let lastY = 0;
let band = 0; // height of the strip at the bottom of the screen taken by the floating buttons
let lineShown = false;
let topShown = false;

let observer: IntersectionObserver | null = null;
let rootHeight = 0; // screen height the observer's strip was built for
let mutations: MutationObserver | null = null;
const observed = new Set<Element>();
let downTimer: ReturnType<typeof setTimeout> | undefined;
let upTimer: ReturnType<typeof setTimeout> | undefined;
let frame = 0;

const emit = () => {
  const nextLine = measured && !avoid && !scrollingDown;
  const nextTop =
    measured && !avoid && scrollingUp && window.scrollY > window.innerHeight * TOP_MIN_SCREENS;
  if (nextLine === lineShown && nextTop === topShown) return;
  lineShown = nextLine;
  topShown = nextTop;
  listeners.forEach((listener) => listener());
};

/** Height of the strip the buttons take, from their own CSS position (home indicator included). */
const measureBand = () => {
  let top = 0;
  document.querySelectorAll<HTMLElement>("[data-floating-line], [data-back-to-top]").forEach((el) => {
    const style = getComputedStyle(el);
    top = Math.max(top, (parseFloat(style.bottom) || 0) + (parseFloat(style.height) || 0));
  });
  // 12px of air above the top button.
  band = (top || 136) + 12;
};

/** Whether any marked container reaches into the buttons' strip. */
const checkAvoid = () => {
  const viewportHeight = window.innerHeight;
  let next = false;
  observed.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.height > 0 && rect.top < viewportHeight && rect.bottom > viewportHeight - band) next = true;
  });
  avoid = next;
  measured = true;
  emit();
};

/**
 * Re-reads the strip and the marked containers (content that loads or opens later, a resized
 * screen), then checks them. The observer watches the containers against the strip between
 * checks, layout shifts included; its root is rebuilt when the strip or the screen height changes.
 */
const refresh = () => {
  const previousBand = band;
  measureBand();
  if (!observer || band !== previousBand || window.innerHeight !== rootHeight) {
    observer?.disconnect();
    rootHeight = window.innerHeight;
    observer = new IntersectionObserver(checkAvoid, {
      rootMargin: `${Math.min(0, band - rootHeight)}px 0px 0px 0px`,
    });
    observed.forEach((el) => observer?.observe(el));
  }
  const current = new Set(document.querySelectorAll(AVOID_SELECTOR));
  observed.forEach((el) => {
    if (!current.has(el)) {
      observer?.unobserve(el);
      observed.delete(el);
    }
  });
  current.forEach((el) => {
    if (!observed.has(el)) {
      observer?.observe(el);
      observed.add(el);
    }
  });
  checkAvoid();
};

/** At most one refresh per frame, however many DOM changes or resize events come in. */
const scheduleRefresh = () => {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    refresh();
  });
};

const onScroll = () => {
  const y = window.scrollY;
  const delta = y - lastY;
  if (Math.abs(delta) < DIRECTION_SLOP_PX) return;
  lastY = y;
  clearTimeout(downTimer);
  clearTimeout(upTimer);
  if (delta > 0) {
    scrollingDown = true;
    scrollingUp = false;
    downTimer = setTimeout(() => {
      scrollingDown = false;
      emit();
    }, LINE_RETURN_MS);
  } else {
    scrollingDown = false;
    scrollingUp = true;
    upTimer = setTimeout(() => {
      scrollingUp = false;
      emit();
    }, TOP_LINGER_MS);
  }
  emit();
};

const start = () => {
  lastY = window.scrollY;
  mutations = new MutationObserver(scheduleRefresh);
  mutations.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["data-floating-avoid"],
  });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", scheduleRefresh);
  refresh();
};

const stop = () => {
  window.removeEventListener("scroll", onScroll);
  window.removeEventListener("resize", scheduleRefresh);
  observer?.disconnect();
  observer = null;
  mutations?.disconnect();
  mutations = null;
  observed.clear();
  clearTimeout(downTimer);
  clearTimeout(upTimer);
  cancelAnimationFrame(frame);
  frame = 0;
  // The next page starts hidden again and shows the buttons once it has checked its own layout.
  measured = avoid = scrollingDown = scrollingUp = lineShown = topShown = false;
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  if (listeners.size === 1) start();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) stop();
  };
};
const getLineShown = () => lineShown;
const getTopShown = () => topShown;
const getServerShown = () => false;

/** Hidden: faded out, nudged down, not tappable and out of the accessibility tree. */
const HIDDEN = "pointer-events-none invisible translate-y-2 opacity-0";
const TRANSITION =
  "transition-[opacity,translate,visibility] duration-200 ease-out motion-reduce:transition-none";

/**
 * Phones only (< 768px): LINE button at the bottom right of every page. <Header /> renders it, since
 * not every page has <FloatingActions />. Pages with a bottom bar (`data-mobile-bottom-bar`, the trip
 * page) carry LINE in the bar instead, so globals.css hides this one there.
 */
export function FloatingLineButton({ href }: { href?: string }) {
  const shown = useSyncExternalStore(subscribe, getLineShown, getServerShown);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="LINE 線上諮詢"
      data-floating-line
      className={`fixed bottom-[calc(var(--floating-offset,0px)+26px+env(safe-area-inset-bottom))] right-[calc(16px+env(safe-area-inset-right))] z-40 flex h-[54px] w-[54px] items-center justify-center rounded-full bg-[#06C755] text-white shadow-[0_6px_18px_rgba(6,120,60,0.35)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06C755] md:hidden print:hidden ${TRANSITION} ${
        shown ? "" : HIDDEN
      }`}
    >
      <LineIcon size={34} className="text-white" />
    </a>
  );
}

/**
 * Phones only (< 768px): 回到頂部. <Header /> renders it; it sits above the floating LINE button, or in
 * LINE's place when there is none (--back-to-top-bottom, globals.css).
 */
export function FloatingBackToTop() {
  const shown = useSyncExternalStore(subscribe, getTopShown, getServerShown);
  return (
    <button
      type="button"
      aria-label="回到頂部"
      onClick={scrollToTop}
      data-back-to-top
      className={`fixed bottom-[calc(var(--back-to-top-bottom,92px)+env(safe-area-inset-bottom))] right-[calc(21px+env(safe-area-inset-right))] z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#E3E8F0] bg-white shadow-[0_6px_18px_rgba(35,70,140,0.18)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0053E0] md:hidden print:hidden ${TRANSITION} ${
        shown ? "" : HIDDEN
      }`}
    >
      <Image src="/images/arrow-up-icon.svg" alt="" width={20} height={20} />
    </button>
  );
}
