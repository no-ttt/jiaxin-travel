"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

export type Testimonial = {
  id: string;
  quote: string;
  name: string;
  meta: string;
  rating: number;
  photo: string | null;
};

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-1 max-md:gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          viewBox="0 0 16 16"
          className={`h-4 w-4 max-md:h-3.5 max-md:w-3.5 ${i < rating ? "fill-[#FFB732] max-md:fill-[#E0A100]" : "fill-[#E0E3E8]"}`}
        >
          <path d="M8 0.5l2.163 4.382 4.837.703-3.5 3.412.826 4.815L8 11.5l-4.326 2.312.826-4.815-3.5-3.412 4.837-.703z" />
        </svg>
      ))}
    </div>
  );
}

/**
 * Design (Figma 1003:4744): a fixed 180px card with the review cut to two lines; hovering opens it
 * to the full text (the carousel pauses meanwhile), leaving restores the height.
 */
function TestimonialCard({
  testimonial,
  onHoverChange,
}: {
  testimonial: Testimonial;
  onHoverChange: (hovered: boolean) => void;
}) {
  // The slot keeps the 180px footprint; on wider screens the card sits on top of it, so opening it
  // overlaps what lies below instead of pushing the footer down.
  // Phones (mobile design): a 296px card, no big photo, the review cut to five lines, no hover-open.
  return (
    <div className="relative w-[calc(100vw-48px)] max-w-[560px] shrink-0 max-md:flex max-md:w-[296px] max-md:max-w-[calc(100vw-60px)] md:h-[180px] md:w-[560px]">
      <div
        onMouseEnter={() => onHoverChange(true)}
        onMouseLeave={() => onHoverChange(false)}
        className="group pointer-events-auto flex w-full flex-col items-start gap-4 overflow-hidden rounded-[20px] border border-[#E0E3E8] bg-white px-5 py-5 shadow-[0px_8px_24px_0px_rgba(0,35,102,0.08)] max-md:items-stretch max-md:rounded-[14px] max-md:border-[#E3E8F0] max-md:p-[18px] max-md:shadow-none md:absolute md:inset-x-0 md:top-0 md:h-[180px] md:min-h-[180px] md:flex-row md:items-center md:gap-6 md:px-8 md:py-[29px] md:hover:h-auto md:hover:items-start"
      >
        {testimonial.photo ? (
          <div className="relative h-[120px] w-[120px] shrink-0 overflow-hidden rounded-2xl max-md:hidden">
            <Image src={testimonial.photo} alt="" fill className="object-cover" />
          </div>
        ) : (
          <div className="flex h-[120px] w-[120px] shrink-0 items-center justify-center rounded-2xl bg-[#F3F3F6] text-xs text-[#94969C] max-md:hidden">
            無照片
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col gap-3 max-md:gap-2.5">
          <StarRating rating={testimonial.rating} />
          <p className="line-clamp-2 text-base leading-[1.4] text-[#090909] max-md:line-clamp-5 max-md:text-sm max-md:leading-[1.75] max-md:text-[#3A4557] md:group-hover:line-clamp-none">
            {testimonial.quote}
          </p>
          <div className="h-px w-full bg-[#E0E3E8] max-md:mt-auto max-md:bg-[#EEF1F6]" />
          {/* Phones show the reviewer's photo as a small avatar beside the name; from md up the
              wrapper is `contents`, so the name block lays out as before. */}
          <div className="flex items-center gap-2.5 md:contents">
            {testimonial.photo && (
              <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full md:hidden">
                <Image src={testimonial.photo} alt="" fill sizes="40px" className="object-cover" />
              </div>
            )}
            <div className="flex min-w-0 flex-col max-md:gap-0.5">
              <span className="text-[15px] font-medium text-[#090909] max-md:text-sm max-md:font-bold max-md:text-[#1C2433]">
                {testimonial.name}
              </span>
              <span className="text-[13px] leading-[1.5] text-[#535F71] max-md:text-xs max-md:text-[#5B6577]">
                {testimonial.meta}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** After a swipe, how long (ms) the auto-scroll waits before moving again. */
const TOUCH_RESUME_DELAY = 3000;

export default function TestimonialCarousel({ testimonials }: { testimonials: Testimonial[] }) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  // Hovering a card pauses the auto-scroll (read every frame, so it's a ref, not state).
  const pausedRef = useRef(false);
  // How many copies of the list are rendered: enough to cover the scroller plus spare sets,
  // so the auto-scroll can always wrap seamlessly however wide the screen is.
  const [copies, setCopies] = useState(2);
  const loop = testimonials.length > 0 ? Array.from({ length: copies }, () => testimonials).flat() : [];

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || testimonials.length === 0) return;

    // Phones can swipe the row: a touch pauses the auto-scroll, which picks up again from wherever
    // the swipe (and its momentum) left it a moment after the finger lifts.
    let touching = false;
    let resumeTimer: ReturnType<typeof setTimeout> | undefined;
    const onTouchStart = () => {
      touching = true;
      clearTimeout(resumeTimer);
    };
    const onTouchEnd = () => {
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => {
        touching = false;
      }, TOUCH_RESUME_DELAY);
    };
    scroller.addEventListener("touchstart", onTouchStart, { passive: true });
    scroller.addEventListener("touchend", onTouchEnd);
    scroller.addEventListener("touchcancel", onTouchEnd);

    // Distance from the first card to the first card of the second copy (includes the gap).
    const setWidth = () => {
      const first = scroller.children[0] as HTMLElement | undefined;
      const nextSet = scroller.children[testimonials.length] as HTMLElement | undefined;
      return first && nextSet ? nextSet.offsetLeft - first.offsetLeft : 0;
    };
    // The left padding lines the first card up with the heading; once scrolled past it the cards
    // run to the window's left edge.
    const leadingSpace = () => parseFloat(getComputedStyle(scroller).paddingLeft) || 0;

    const fit = () => {
      const width = setWidth();
      if (width <= 0) return;
      setCopies(Math.max(2, Math.ceil((scroller.clientWidth + leadingSpace()) / width) + 1));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(scroller);

    let frame: number;
    const speed = 0.5;
    // Tracked here because the browser may round scrollLeft, swallowing sub-pixel steps.
    let position = scroller.scrollLeft;
    // Phones with 「減少動態效果」: no auto-scroll; the row is swiped by hand instead. Wider screens keep
    // auto-scrolling as before: their row takes no pointer input, so it is the only way to see every card.
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce) and (max-width: 767px)");

    const step = () => {
      if (!pausedRef.current && !touching && !reducedMotion.matches) {
        const width = setWidth();
        // Someone else moved the row (a swipe): carry on from there.
        if (Math.abs(scroller.scrollLeft - position) > 2) position = scroller.scrollLeft;
        position += speed;
        // Wrap by one set only past the leading space, so the jump lands on an identical frame.
        if (width > 0 && position >= leadingSpace() + width) position -= width;
        scroller.scrollLeft = position;
      }
      frame = requestAnimationFrame(step);
    };

    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      clearTimeout(resumeTimer);
      scroller.removeEventListener("touchstart", onTouchStart);
      scroller.removeEventListener("touchend", onTouchEnd);
      scroller.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [testimonials.length]);

  return (
    // Phones: transparent, so the page's own band shows (white on the home page, light blue on 關於我們).
    <section className="relative z-10 flex flex-col gap-8 bg-white py-12 max-md:gap-4 max-md:bg-transparent max-md:py-8 lg:py-24">
      <div className="flex flex-col gap-2 px-4 max-md:gap-1 max-md:px-5 md:px-8 lg:px-[120px]">
        <span className="text-[13px] font-bold uppercase tracking-[0.1692em] text-[#0053E0] max-md:text-[11px] max-md:font-semibold max-md:tracking-[0.16em]">
          Client Testimonials
        </span>
        <h2 className="font-serif text-3xl font-bold text-[#121926] max-md:text-[22px] max-md:leading-[1.35] max-md:text-[#0B1E3F] md:text-[34px]">
          客戶肯定
        </h2>
      </div>

      {loop.length > 0 ? (
        // Full width so cards scroll out at the window's left edge. Cards keep their own height
        // (items-start); an opened card spills into the 300px bottom padding, which the matching negative
        // margin keeps out of the layout (clicks pass through it to the footer).
        // Phones: no hover-open, so no spill room; cards share one height and the row can be swiped.
        <div
          ref={scrollerRef}
          className="pointer-events-none -mb-[300px] -mt-8 flex items-start gap-8 overflow-x-hidden pb-[300px] pt-8 pl-4 [scrollbar-width:none] max-md:pointer-events-auto max-md:m-0 max-md:items-stretch max-md:gap-3 max-md:overflow-x-auto max-md:py-0 max-md:pl-5 md:pl-8 lg:pl-[120px] [&::-webkit-scrollbar]:hidden"
        >
          {loop.map((testimonial, i) => (
            <TestimonialCard
              key={`${testimonial.id}-${i}`}
              testimonial={testimonial}
              onHoverChange={(hovered) => {
                pausedRef.current = hovered;
              }}
            />
          ))}
        </div>
      ) : (
        <p className="px-4 text-sm text-[#B45309] max-md:px-5 md:px-8 lg:px-[120px]">尚無客戶好評資料</p>
      )}
    </section>
  );
}
