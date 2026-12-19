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

/*
 * Phones (< 768px): 回到頂部 shows once the visitor scrolls down, past the first screen, and goes away
 * when they scroll back up. It sits over the page's bottom-right corner, so a container marked `data-floating-avoid`
 * (the homepage search card, the inquiry forms, 匯款資訊) that reaches into the strip of screen the
 * button occupies hides it, until it scrolls away.
 *
 * globals.css adds the rules that need no JavaScript: hidden while a text field has focus (the
 * keyboard is up) or a date picker / dropdown is open, and on pages with a bottom bar.
 */

/** Data attribute that keeps the floating button off a container (see above). */
const AVOID_SELECTOR = "[data-floating-avoid]";
/** Width of the right-hand column the button takes (21px inset + 44px, plus air). */
const BUTTON_COLUMN_PX = 84;
const PHONE_QUERY = "(max-width: 767px)";
/** 回到頂部 is offered past this many screens down the page. */
const TOP_MIN_SCREENS = 1;
/** Scroll steps smaller than this don't count as a change of direction (finger jitter). */
const DIRECTION_SLOP_PX = 3;

const listeners = new Set<() => void>();
let measured = false; // false until the first check after mounting: the button starts hidden
let avoid = false;
let scrollingDown = false;
let lastY = 0;
let band = 0; // height of the strip at the bottom of the screen taken by the floating button
let topShown = false;

let observer: IntersectionObserver | null = null;
let rootHeight = 0; // screen height the observer's strip was built for
let mutations: MutationObserver | null = null;
const observed = new Set<Element>();
let frame = 0;
let phone: MediaQueryList | null = null;
let running = false;

const emit = () => {
  const nextTop =
    measured && !avoid && scrollingDown && window.scrollY > window.innerHeight * TOP_MIN_SCREENS;
  if (nextTop === topShown) return;
  topShown = nextTop;
  listeners.forEach((listener) => listener());
};

/** Height of the strip the button takes, from its own CSS position (home indicator included). */
const measureBand = () => {
  let top = 0;
  document.querySelectorAll<HTMLElement>("[data-back-to-top]").forEach((el) => {
    const style = getComputedStyle(el);
    top = Math.max(top, (parseFloat(style.bottom) || 0) + (parseFloat(style.height) || 0));
  });
  // 12px of air above the button.
  band = (top || 70) + 12;
};

/** Whether any marked container reaches into the button's strip (bottom right of the screen). */
const checkAvoid = () => {
  const viewportHeight = window.innerHeight;
  const columnLeft = window.innerWidth - BUTTON_COLUMN_PX;
  let next = false;
  observed.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (
      rect.height > 0 &&
      rect.top < viewportHeight &&
      rect.bottom > viewportHeight - band &&
      rect.right > columnLeft
    ) {
      next = true;
    }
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

/** Scroll position without iOS's rubber-band overshoot: the bounce at the page's end isn't a scroll up. */
const clampedY = () =>
  Math.max(0, Math.min(window.scrollY, document.documentElement.scrollHeight - window.innerHeight));

const onScroll = () => {
  const y = clampedY();
  const delta = y - lastY;
  if (Math.abs(delta) >= DIRECTION_SLOP_PX) {
    lastY = y;
    scrollingDown = delta > 0;
  }
  emit();
};

const start = () => {
  if (running) return;
  running = true;
  lastY = clampedY();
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
  running = false;
  window.removeEventListener("scroll", onScroll);
  window.removeEventListener("resize", scheduleRefresh);
  observer?.disconnect();
  observer = null;
  mutations?.disconnect();
  mutations = null;
  observed.clear();
  cancelAnimationFrame(frame);
  frame = 0;
  // The next page starts hidden again and shows the button once it has checked its own layout.
  measured = avoid = scrollingDown = topShown = false;
};

/** The button only exists on phones: run the watchers only below md (a resize across it toggles it). */
const onPhoneChange = () => {
  if (phone?.matches) start();
  else {
    stop();
    listeners.forEach((listener) => listener());
  }
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  if (listeners.size === 1) {
    phone = window.matchMedia(PHONE_QUERY);
    phone.addEventListener("change", onPhoneChange);
    if (phone.matches) start();
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      phone?.removeEventListener("change", onPhoneChange);
      phone = null;
      stop();
    }
  };
};
const getTopShown = () => topShown;
const getServerShown = () => false;

/** Hidden: faded out, nudged down, not tappable and out of the accessibility tree. */
const HIDDEN = "pointer-events-none invisible translate-y-2 opacity-0";
const TRANSITION =
  "transition-[opacity,translate,visibility] duration-200 ease-out motion-reduce:transition-none";

/**
 * Phones only (< 768px): 回到頂部. <Header /> renders it; pages with a bottom bar
 * (`data-mobile-bottom-bar`, the trip page) don't show it (globals.css).
 */
export function FloatingBackToTop() {
  const shown = useSyncExternalStore(subscribe, getTopShown, getServerShown);
  return (
    <button
      type="button"
      aria-label="回到頂部"
      onClick={scrollToTop}
      data-back-to-top
      className={`fixed bottom-[calc(26px+env(safe-area-inset-bottom))] right-[calc(21px+env(safe-area-inset-right))] z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#E3E8F0] bg-white shadow-[0_6px_18px_rgba(35,70,140,0.18)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0053E0] md:hidden print:hidden ${TRANSITION} ${
        shown ? "" : HIDDEN
      }`}
    >
      <Image src="/images/arrow-up-icon.svg" alt="" width={20} height={20} />
    </button>
  );
}
